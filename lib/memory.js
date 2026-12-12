// Memory layer for Byte, the portfolio chatbot.
//
// SHORT-TERM MEMORY — the live conversation of the current session.
//   Kept in a small in-process store (30 min TTL) so Byte keeps context even if
//   the browser trims its history, and mirrored to sessionStorage by the client
//   so a reload inside the same tab resumes the conversation.
//
// LONG-TERM MEMORY — durable facts about the visitor (name, role, city,
//   interests, what they are building, ...). Stored by the client in
//   localStorage so it survives reloads and later visits, sent with every
//   request, and injected into the system prompt. New facts come from two
//   sources: lightweight rule extraction on each user message, and [[MEM: ...]]
//   markers the model appends to its reply.

const SHORT_WINDOW = 12; // turns handed to the model per request
const SESSION_MAX = 40; // turns kept server-side per session
const SESSION_TTL_MS = 30 * 60 * 1000; // short-term memory lifetime
const LONG_LIMIT = 20; // durable facts kept per visitor
const FACT_MAX = 160; // characters per fact
const MEM_RE = /\[\[\s*MEM\s*:\s*([\s\S]{3,220}?)\s*\]\]/gi;

function messageKey(m) {
  return (m.role || '') + '::' + (m.content || '');
}

function sanitizeMessages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1200)
    }))
    .slice(-SHORT_WINDOW);
}

function normalizeFact(item) {
  const text = typeof item === 'string' ? item : item && item.text;
  if (typeof text !== 'string') return null;
  const clean = text
    .replace(/\s+/g, ' ')
    .replace(/^[-•*\s]+/, '')
    .trim()
    .slice(0, FACT_MAX);
  if (clean.length < 3) return null;
  const at =
    item && typeof item.at === 'number' && item.at > 0 ? item.at : Date.now();
  return { text: clean, at };
}

function sanitizeFacts(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    const fact = normalizeFact(item);
    if (!fact) continue;
    const key = fact.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(fact);
  }
  return out.slice(0, LONG_LIMIT);
}

// Merge newly learned facts into the existing long-term memory.
// Returns { facts, added } where `added` are the genuinely new entries.
function mergeFacts(existing, incoming) {
  const facts = sanitizeFacts(existing);
  const seen = new Set(facts.map((f) => f.text.toLowerCase()));
  const added = [];
  for (const item of Array.isArray(incoming) ? incoming : [incoming]) {
    const fact = normalizeFact(item);
    if (!fact) continue;
    const key = fact.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    facts.push(fact);
    added.push(fact);
  }
  const kept = facts.slice(0, LONG_LIMIT);
  const keptKeys = new Set(kept.map((f) => f.text));
  return { facts: kept, added: added.filter((f) => keptKeys.has(f.text)) };
}

function buildMemorySection(facts) {
  const list = sanitizeFacts(facts);
  if (!list.length) return '';
  return (
    `\n\n=== LONG-TERM MEMORY (facts saved about this visitor on earlier visits) ===\n` +
    list.map((f) => `- ${f.text}`).join('\n') +
    `\nUse these naturally: greet them by name if you know it, do not ask again for anything already answered, and tailor recommendations to their stated interests. Never claim to know a detail that is not listed here.\n`
  );
}

// --- rule-based fact extraction (works with or without an LLM) -------------

const STOPWORDS = new Set([
  'a', 'an', 'the', 'it', 'this', 'that', 'them', 'thing', 'things',
  'stuff', 'something', 'anything', 'to', 'what', 'whatever', 'yes', 'no'
]);

const RULES = [
  {
    // "My name is Rohan" / "call me Sam" / "i am called Ada"
    re: /\b(?:[Mm]y\s+[Nn]ame\s+[Ii]s|[Cc]all\s+[Mm]e|[Ii]\s+[Aa]m\s+[Cc]alled)\s+([A-Za-z][\w'-]{1,20}(?:\s+[A-Z][\w'-]{1,20})?)/,
    label: 'Name',
    max: 24
  },
  {
    // "I'm Pratik" / "I am Pratik Pardhi"
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/,
    label: 'Name',
    max: 24
  },
  {
    // "I am a frontend developer from Pune"
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+[Aa]\s+((?:freelance|junior|senior|aspiring|final-year)\s+)?([a-z][a-z+#. -]{2,42}?)(?=\s+(?:from|based|located|working|studying|building|looking|seeking)\b|[.,!?]|$)/i,
    label: 'Role',
    group: 2,
    max: 44
  },
  {
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+(?:based|from|located)\s+in\s+([a-z][a-z ,.-]{2,30})/i,
    label: 'Based in',
    max: 34
  },
  {
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+from\s+([a-z][a-z ,.-]{2,30})/i,
    label: 'From',
    max: 34
  },
  {
    re: /\b[Ii]\s+(?:live|reside)\s+in\s+([a-z][a-z ,.-]{2,30})/i,
    label: 'Based in',
    max: 34
  },
  {
    re: /\b[Ii]\s+(?:work|study|go\s+to\s+school)\s+at\s+([^.,!?\n]{3,50})/i,
    label: 'Works/studies at',
    max: 54
  },
  {
    re: /\b[Ii]\s+(?:really\s+)?(?:love|like|enjoy|prefer)\s+([^.,!?\n]{3,52})/i,
    label: 'Likes',
    max: 56
  },
  {
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+(?:currently\s+)?(?:working\s+on|building|making|creating)\s+([^.,!?\n]{3,60})/i,
    label: 'Building',
    max: 64
  },
  {
    re: /\b[Ii](?:'m|\s+[Aa][Mm])\s+(?:looking\s+for|seeking|applying\s+for|interested\s+in)\s+([^.,!?\n]{3,50})/i,
    label: 'Looking for',
    max: 54
  }
];

function extractRuleFacts(text) {
  const src = String(text || '').slice(0, 1200);
  if (!src) return [];
  const facts = [];
  const seen = new Set();
  for (const rule of RULES) {
    const m = src.match(rule.re);
    if (!m) continue;
    const value = (m[rule.group || 1] || '').replace(/\s+/g, ' ').trim();
    if (!value || value.length < 2) continue;
    if (STOPWORDS.has(value.toLowerCase())) continue;
    const fact = `${rule.label}: ${value.slice(0, rule.max)}`;
    const key = fact.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    facts.push(fact);
    if (facts.length >= 3) break;
  }
  return facts;
}

// Pull [[MEM: ...]] markers out of a model reply.
function parseMemoryMarkers(reply) {
  const text = String(reply || '');
  const facts = [];
  const cleaned = text.replace(MEM_RE, (_, fact) => {
    const f = String(fact).replace(/\s+/g, ' ').trim();
    if (f.length >= 3 && f.length <= FACT_MAX) facts.push(f);
    return '';
  });
  return {
    reply: cleaned.replace(/\n{3,}/g, '\n\n').trim(),
    facts
  };
}

// --- short-term session store ---------------------------------------------

function createSessionStore(options) {
  const ttl = (options && options.ttl) || SESSION_TTL_MS;
  const max = (options && options.max) || SESSION_MAX;
  const sessions = new Map();

  function sweep(now) {
    for (const [id, session] of sessions) {
      if (now - session.at > ttl) sessions.delete(id);
    }
  }

  return {
    // Store this turn's messages (deduped against what we already remember)
    // and return the short-term window Byte should reason over.
    remember(id, clientMessages) {
      if (!id) return clientMessages;
      const now = Date.now();
      sweep(now);
      const session = sessions.get(id) || { msgs: [], at: now };
      const seen = new Set(session.msgs.map(messageKey));
      for (const m of clientMessages) {
        const key = messageKey(m);
        if (seen.has(key)) continue;
        seen.add(key);
        session.msgs.push(m);
      }
      session.msgs = session.msgs.slice(-max);
      session.at = now;
      sessions.set(id, session);
      return session.msgs.slice(-SHORT_WINDOW);
    },
    reset(id) {
      if (id) sessions.delete(id);
    },
    get size() {
      return sessions.size;
    }
  };
}

module.exports = {
  SHORT_WINDOW,
  SESSION_MAX,
  SESSION_TTL_MS,
  LONG_LIMIT,
  FACT_MAX,
  sanitizeMessages,
  sanitizeFacts,
  mergeFacts,
  buildMemorySection,
  extractRuleFacts,
  parseMemoryMarkers,
  createSessionStore
};
