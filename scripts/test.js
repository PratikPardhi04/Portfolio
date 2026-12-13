const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const chatHandler = require(path.join(root, 'api', 'chat.js'));

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) {
      this.headers[k] = v;
    },
    end(chunk) {
      if (chunk) this.body += chunk;
    }
  };
  return res;
}

(async () => {
  // 1. Check required files exist
  for (const rel of ['index.html', 'projects.html', 'case-study.html', 'Pratik_Pardhi_Resume.pdf', 'api/chat.js', 'lib/portfolio-context.js', 'lib/memory.js', 'vercel.json', '.env.example']) {
    assert(fs.existsSync(path.join(root, rel)), `Missing file: ${rel}`);
  }

  // 2. Check index.html, projects.html & case-study.html inline JS syntax + structure
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const projHtml = fs.readFileSync(path.join(root, 'projects.html'), 'utf8');
  const csHtml = fs.readFileSync(path.join(root, 'case-study.html'), 'utf8');
  for (const [name, content] of [['index.html', html], ['projects.html', projHtml], ['case-study.html', csHtml]]) {
    const scripts = [...content.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert(scripts.length > 0, `No inline script found in ${name}`);
    scripts.forEach((m, idx) => {
      new vm.Script(m[1], { filename: `${name}#script-${idx}` });
    });
  }

  const idxNutri = html.indexOf('<h3>NutriAI</h3>');
  const idxCogni = html.indexOf('<h3>CogniCheck</h3>');
  const idxTraffic = html.indexOf('<h3>Traffic Management</h3>');
  const idxMore = html.indexOf('id="more-work-card"');
  assert(idxNutri !== -1 && idxCogni !== -1 && idxTraffic !== -1, 'Featured 3 projects must be present');
  assert(idxNutri < idxCogni && idxCogni < idxTraffic && idxTraffic < idxMore, 'Featured 3 projects order + More Work card placement check failed');
  assert(html.includes('data-href="projects.html"'), 'More Work card should redirect to projects.html');
  assert(html.includes('Pratik_Pardhi_Resume.pdf'), 'Download Resume link missing in index.html');
  assert(!html.includes('top:20vh'), 'Old absolute top:20vh badge rule should be removed to prevent h1 overlap');
  assert(projHtml.includes('NutriAI') && projHtml.includes('CogniCheck') && projHtml.includes('RailSync') && projHtml.includes('POLARIS'), 'projects.html must show both Selected and GitHub projects');
  assert(projHtml.includes('Pratik_Pardhi_Resume.pdf'), 'Download Resume link missing in projects.html');
  assert(html.includes('https://nutri-ai-seven-tau.vercel.app'), 'NutriAI live demo link missing');
  assert(csHtml.includes('https://nutri-ai-seven-tau.vercel.app'), 'Case study NutriAI live demo link missing');
  assert(html.includes('id="pet-btn"') && html.includes('id="chat-drawer"'), 'Walking pet and chatbot UI missing');
  assert(!html.includes('GROQ_API_KEY'), 'Frontend must never reference GROQ_API_KEY');

  for (const prompt of [
    'Tell me about Pratik.',
    'Show me Pratik’s best projects.',
    'What technologies does Pratik use?',
    'Tell me about Pratik’s latest projects.',
    'How can I contact Pratik?'
  ]) {
    assert(html.includes(prompt), `Missing suggested prompt: ${prompt}`);
    assert(projHtml.includes(prompt), `Missing suggested prompt on projects page: ${prompt}`);
  }

  // 3. Test API method rejection (GET -> 405)
  const resGet = createMockRes();
  await chatHandler({ method: 'GET', body: '' }, resGet);
  assert.strictEqual(resGet.statusCode, 405, 'GET /api/chat should return 405');

  // 4. Test API empty message -> 400
  const resEmpty = createMockRes();
  await chatHandler({ method: 'POST', body: { messages: [] } }, resEmpty);
  assert.strictEqual(resEmpty.statusCode, 400, 'Empty messages should return 400');

  // 5. Test graceful fallback when GROQ_API_KEY is unset
  const prevKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  const queries = [
    'Tell me about Pratik.',
    'Show me Pratik’s best projects.',
    'What technologies does Pratik use?',
    'Tell me about Pratik’s latest projects.',
    'How can I contact Pratik?',
    'Can I see your resume and education?'
  ];
  for (const q of queries) {
    const resOk = createMockRes();
    await chatHandler({ method: 'POST', body: { messages: [{ role: 'user', content: q }] } }, resOk);
    assert.strictEqual(resOk.statusCode, 200, `Expected 200 for query: ${q}`);
    const parsed = JSON.parse(resOk.body);
    assert.strictEqual(parsed.source, 'fallback');
    assert(parsed.reply && parsed.reply.length > 20, `Empty fallback reply for: ${q}`);
  }
  if (prevKey !== undefined) process.env.GROQ_API_KEY = prevKey;

  // 6. Test live HTTP round-trip via local server handler
  const srv = http.createServer(async (req, res) => {
    if (req.url === '/api/chat') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        req.body = Buffer.concat(chunks).toString('utf8');
        chatHandler(req, res);
      });
    } else {
      res.statusCode = 200;
      res.end(html);
    }
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const pageRes = await fetch(`http://127.0.0.1:${port}/`);
  assert.strictEqual(pageRes.status, 200);
  const apiRes = await fetch(`http://127.0.0.1:${port}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Tell me about Pratik’s latest projects.' }] })
  });
  assert.strictEqual(apiRes.status, 200);
  const apiJson = await apiRes.json();
  assert(apiJson.reply.includes('RailSync'), 'Latest projects fallback should mention RailSync');
  srv.close();

  // 7. Memory layer: short-term sessions + long-term facts
  const memory = require(path.join(root, 'lib', 'memory.js'));
  const longTerm = memory.sanitizeFacts([
    { text: 'Name: Aditi' },
    'Likes: AI agents',
    'Name: Aditi', // duplicate is dropped
    { text: 'x' } // too short is dropped
  ]);
  assert.strictEqual(longTerm.length, 2, 'sanitizeFacts should dedupe and drop junk');
  const merged = memory.mergeFacts(longTerm, ['Building: a RAG chatbot', 'likes: ai agents']);
  assert.strictEqual(merged.added.length, 1, 'mergeFacts should only report genuinely new facts');
  assert.strictEqual(merged.facts.length, 3, 'mergeFacts should keep existing + new facts');
  assert(memory.buildMemorySection([]) === '', 'Empty memory must not render a section');
  assert(memory.buildMemorySection(merged.facts).includes('Name: Aditi'), 'Memory section should list saved facts');

  const mined = memory.extractRuleFacts('Hi, my name is Rohan and I am building a job tracker.');
  assert(mined.some((f) => f.startsWith('Name: Rohan')), 'Rule extractor should capture a name');
  assert(mined.some((f) => f.startsWith('Building:')), 'Rule extractor should capture what they build');

  const parsed = memory.parseMemoryMarkers('Loved chatting! [[MEM: Name: Rohan, student in Pune]]');
  assert(!parsed.reply.includes('[[MEM'), 'Markers must be stripped from the visible reply');
  assert.strictEqual(parsed.facts.length, 1, 'Markers should be captured as facts');

  const store = memory.createSessionStore({ ttl: 60000, max: 5 });
  const t1 = store.remember('abc', [{ role: 'user', content: 'hello' }]);
  const t2 = store.remember('abc', [{ role: 'assistant', content: 'meow' }]);
  assert.strictEqual(t2.length, 2, 'Short-term memory should accumulate turns per session');
  assert.strictEqual(store.remember('xyz', [{ role: 'user', content: 'other' }]).length, 1, 'Sessions must be isolated');
  store.reset('abc');
  assert.strictEqual(store.remember('abc', [{ role: 'user', content: 'again' }]).length, 1, 'reset() should clear a session');

  // API accepts long-term memory and reports back newly learned facts
  const savedKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY; // assert the deterministic offline path
  const resMem = createMockRes();
  await chatHandler(
    {
      method: 'POST',
      body: {
        messages: [{ role: 'user', content: 'My name is Rohan, I love AI agents.' }],
        memory: [{ text: 'From: Berlin' }],
        sessionId: 'test-session-1'
      }
    },
    resMem
  );
  const memJson = JSON.parse(resMem.body);
  assert.strictEqual(resMem.statusCode, 200);
  assert(Array.isArray(memJson.memories), 'Response should include a memories array');
  assert.strictEqual(memJson.memoryCount, 3, 'memoryCount should include stored + newly mined facts');
  assert(memJson.memories.some((f) => f.startsWith('Name: Rohan')), 'Newly mined name must be reported to the client');
  assert(!memJson.reply.includes('[[MEM'), 'Reply must never leak memory markers');
  if (savedKey !== undefined) process.env.GROQ_API_KEY = savedKey;

  // 8. Scope: Byte only answers things about Pratik or related to him
  const scopeKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY; // deterministic: no live model call in tests
  const pc = require(path.join(root, 'lib', 'portfolio-context.js'));
  const scopePrompt = pc.buildSystemPrompt({});
  assert(scopePrompt.includes('TOPIC SCOPE'), 'System prompt must declare the hard topic-scope rule');
  assert(/Out of scope/i.test(scopePrompt), 'System prompt must list out-of-scope topics');

  for (const off of [
    "What's the capital of France?",
    'Tell me a joke',
    'Write me a poem about the sea',
    'How do I reverse a linked list?',
    'What is 2 + 2?',
    'Will it rain in Mumbai tomorrow?'
  ]) {
    assert(pc.isOffTopic(off), `Expected off-topic: ${off}`);
  }

  for (const on of [
    'Tell me about Pratik.',
    'Show me Pratik’s best projects.',
    'What technologies does Pratik use?',
    'Tell me about Pratik’s latest projects.',
    'How can I contact Pratik?',
    'Tell me about yourself.',
    'Show me your best projects.',
    'What technologies do you use?',
    'Tell me about your latest projects.',
    'How can I contact you?',
    'Can I see your resume and education?',
    'Does Pratik know Python?',
    'How can you help me?',
    'Write a poem about Pratik'
  ]) {
    assert(!pc.isOffTopic(on), `Expected in-scope: ${on}`);
  }

  const resScope = createMockRes();
  await chatHandler(
    { method: 'POST', body: { messages: [{ role: 'user', content: "What's the capital of France?" }] } },
    resScope
  );
  assert.strictEqual(resScope.statusCode, 200, 'Scope refusal should still be a 200');
  const scopeJson = JSON.parse(resScope.body);
  assert.strictEqual(scopeJson.source, 'scope', 'Off-topic messages must be refused by the scope gate');
  assert(/Pratik/.test(scopeJson.reply), 'Scope refusal must redirect the visitor to Pratik topics');
  assert(Array.isArray(scopeJson.memories), 'Scope refusal must keep the memories payload shape');

  const resOnTopic = createMockRes();
  await chatHandler(
    { method: 'POST', body: { messages: [{ role: 'user', content: 'How can I contact Pratik?' }] } },
    resOnTopic
  );
  const onTopicJson = JSON.parse(resOnTopic.body);
  assert.notStrictEqual(onTopicJson.source, 'scope', 'On-topic questions must not hit the scope gate');
  if (scopeKey !== undefined) process.env.GROQ_API_KEY = scopeKey;

  console.log('All portfolio and API checks passed!');
})();
