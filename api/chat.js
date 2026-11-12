const { buildSystemPrompt, buildFallbackReply } = require('../lib/portfolio-context');

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';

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
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1200)
    }));
}

function cleanModelText(text) {
  return String(text || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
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
  const messages = sanitizeMessages(body.messages);
  const singleMessage =
    typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';

  if (messages.length === 0 && singleMessage) {
    messages.push({ role: 'user', content: singleMessage });
  }

  if (messages.length === 0) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Please provide a message.' }));
  }

  const lastUserMsg =
    [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();

  if (!apiKey) {
    res.statusCode = 200;
    return res.end(
      JSON.stringify({
        reply: buildFallbackReply(lastUserMsg),
        source: 'fallback',
        reason: 'missing_api_key'
      })
    );
  }

  const payload = {
    model,
    messages: [{ role: 'system', content: buildSystemPrompt() }, ...messages],
    temperature: 0.4,
    max_completion_tokens: 1500
  };

  if (/gpt-oss/i.test(model)) {
    payload.reasoning_effort = 'low';
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    const groqRes = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!groqRes.ok) {
      const errText = await groqRes.text().catch(() => '');
      console.error('Groq API error:', groqRes.status, errText.slice(0, 240));
      res.statusCode = 200;
      return res.end(
        JSON.stringify({
          reply: buildFallbackReply(lastUserMsg),
          source: 'fallback',
          reason: `upstream_${groqRes.status}`
        })
      );
    }

    const data = await groqRes.json();
    const rawReply = data?.choices?.[0]?.message?.content;
    const reply = cleanModelText(rawReply);

    if (!reply) {
      res.statusCode = 200;
      return res.end(
        JSON.stringify({
          reply: buildFallbackReply(lastUserMsg),
          source: 'fallback',
          reason: 'empty_completion'
        })
      );
    }

    res.statusCode = 200;
    return res.end(
      JSON.stringify({
        reply,
        source: 'groq',
        model
      })
    );
  } catch (err) {
    clearTimeout(timer);
    console.error('Groq request failed:', err?.name || err?.message || err);
    res.statusCode = 200;
    return res.end(
      JSON.stringify({
        reply: buildFallbackReply(lastUserMsg),
        source: 'fallback',
        reason: 'network_error'
      })
    );
  }
};
