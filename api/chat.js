const { buildSystemPrompt, buildFallbackReply, isOffTopic, buildScopeReply } = require('../lib/portfolio-context');
const {
  sanitizeMessages,
  sanitizeFacts,
  mergeFacts,
  extractRuleFacts,
  parseMemoryMarkers,
  createSessionStore
} = require('../lib/memory');

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';

// Short-term memory for the current session (in-process, 30 min TTL).
const sessions = createSessionStore();

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function sanitizeSessionId(raw) {
  if (typeof raw !== 'string') return '';
  const id = raw.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  return id;
}

function factList(facts) {
  return facts.map((f) => f.text);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// One Groq request with its own timeout; returns status + parsed body.
async function callGroq(payload, apiKey, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { status: res.status, ok: res.ok, json, text };
  } finally {
    clearTimeout(timer);
  }
}

function cleanModelText(text) {
  return String(text || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<\/?think>/gi, '')
    .trim();
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
  }

  const body = parseBody(req);
  const clientMessages = sanitizeMessages(body.messages);
  const singleMessage =
    typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';

  if (clientMessages.length === 0 && singleMessage) {
    clientMessages.push({ role: 'user', content: singleMessage });
  }

  if (clientMessages.length === 0) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Please provide a message.' }));
  }

  const lastUserMsg =
    [...clientMessages].reverse().find((m) => m.role === 'user')?.content || '';

  // --- LONG-TERM MEMORY -----------------------------------------------------
  // Facts arrive from the visitor's localStorage; we also mine every user turn
  // in the window for durable facts so memory keeps working offline and even
  // if the model forgot to emit a marker on an earlier turn.
  const storedFacts = sanitizeFacts(body.memory);
  const minedFromTurns = clientMessages
    .filter((m) => m.role === 'user')
    .flatMap((m) => extractRuleFacts(m.content));
  const { facts: knownFacts, added: mined } = mergeFacts(storedFacts, minedFromTurns);

  // --- SHORT-TERM MEMORY ----------------------------------------------------
  // Merge this turn into the server-side session so Byte keeps context even if
  // the browser trimmed its history; reset when the visitor asks to forget.
  const sessionId = sanitizeSessionId(body.sessionId);
  if (sessionId && body.resetSession) sessions.reset(sessionId);
  const turns =
    sessionId && !body.resetSession
      ? sessions.remember(sessionId, clientMessages)
      : clientMessages;

  const firstUser =
    clientMessages.find((m) => m.role === 'user')?.content || lastUserMsg;

  const payloadMemory = {
    memory: knownFacts,
    turnCount: turns.length
  };

  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();

  const fallback = (reason) => ({
    reply: buildFallbackReply(lastUserMsg, knownFacts),
    source: 'fallback',
    reason,
    memories: factList(mined),
    memoryCount: knownFacts.length
  });

  // --- SCOPE ----------------------------------------------------------------
  // Byte only talks about Pratik. Obviously off-topic asks are refused here,
  // before any model call (and before the offline fallback), so the refusal is
  // identical whether or not the Groq key is available.
  if (isOffTopic(lastUserMsg)) {
    res.statusCode = 200;
    return res.end(
      JSON.stringify({
        reply: buildScopeReply(lastUserMsg),
        source: 'scope',
        memories: factList(mined),
        memoryCount: knownFacts.length
      })
    );
  }

  if (!apiKey) {
    res.statusCode = 200;
    return res.end(JSON.stringify(fallback('missing_api_key')));
  }

  // Older off-topic turns are dropped from context so the model never sees a
  // question it is not allowed to answer.
  const visibleTurns = turns.filter((m) => m.role !== 'user' || !isOffTopic(m.content));

  const payload = {
    model,
    messages: [
      { role: 'system', content: buildSystemPrompt(payloadMemory) },
      ...visibleTurns
    ],
    temperature: 0.4,
    max_completion_tokens: 1500
  };

  if (/gpt-oss/i.test(model)) {
    payload.reasoning_effort = 'low';
  }

  try {
    // Groq free tier is TPM-limited: retry once on a rate-limit blip.
    let result = await callGroq(payload, apiKey, 14000);
    if (result.status === 429) {
      await sleep(1800);
      result = await callGroq(payload, apiKey, 12000);
    }

    if (!result.ok) {
      console.error('Groq API error:', result.status, String(result.text || '').slice(0, 240));
      res.statusCode = 200;
      return res.end(JSON.stringify(fallback(`upstream_${result.status}`)));
    }

    const data = result.json || {};
    const rawReply = data?.choices?.[0]?.message?.content;
    const cleaned = cleanModelText(rawReply);

    if (!cleaned) {
      res.statusCode = 200;
      return res.end(JSON.stringify(fallback('empty_completion')));
    }

    // Pull [[MEM: ...]] markers out of the reply: they are stored, not shown.
    const { reply, facts: modelFacts } = parseMemoryMarkers(cleaned);
    const { facts: updated, added } = mergeFacts(knownFacts, modelFacts);
    // Everything Byte learned this turn (rule-mined + model markers).
    const newFacts = mergeFacts(mined, added).facts;

    res.statusCode = 200;
    return res.end(
      JSON.stringify({
        reply: reply || buildFallbackReply(lastUserMsg),
        source: 'groq',
        model,
        memories: factList(newFacts),
        memoryCount: updated.length
      })
    );
  } catch (err) {
    console.error('Groq request failed:', err?.name || err?.message || err);
    res.statusCode = 200;
    return res.end(JSON.stringify(fallback('network_error')));
  }
};
