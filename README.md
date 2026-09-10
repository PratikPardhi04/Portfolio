# Pratik Pardhi — Portfolio

Developer portfolio of **Pratik Pardhi** (AI Engineer & Full Stack Developer, Pune, India) with a GitHub work archive, an animated walking pet companion, and **Byte** — a Groq-powered AI assistant with short-term and long-term memory.

## Quick start

```bash
npm install        # no runtime dependencies, but installs the scripts
cp .env.example .env   # then add your GROQ_API_KEY
npm run dev        # http://localhost:3000
```

| Script        | Description                              |
| ------------- | ---------------------------------------- |
| `npm run dev` | Start the local static + API server      |
| `npm run build`| Build the production site into `dist/`   |
| `npm test`    | Run the portfolio & API test suite       |

## Structure

```
index.html            Home: hero, about, skills, selected work, contact
projects.html         All projects as a single card grid
case-study.html       Featured case studies (NutriAI, CogniCheck, Traffic)
server.js             Zero-dependency Node server (static files + /api/chat)
api/chat.js           Groq chat endpoint (also deployed as a Vercel function)
lib/portfolio-context.js  Verified portfolio knowledge base + system prompt
lib/memory.js         Short-term session store + long-term fact memory
scripts/build.js      Copies the site into dist/
scripts/test.js       Assertions for markup, JS syntax and the chat API
```

## Byte — the AI companion

- **Short-term memory:** the last 12 turns live in `sessionStorage` (survives reloads) and in a 30-minute server-side session store keyed by `sessionId`.
- **Long-term memory:** up to 20 durable facts about the visitor are kept in `localStorage`, sent with every request, and injected into the system prompt. Facts are learned two ways — rule extraction from the conversation, and `[[MEM: …]]` markers the model appends to its reply (stripped before the reply is shown).
- **Privacy:** everything is stored in the visitor's own browser. Saying *"forget everything"* (or using the chip in the chat) clears both stores.
- **Offline mode:** without a `GROQ_API_KEY` Byte answers from the verified knowledge base in `lib/portfolio-context.js` and still greets returning visitors by name.

## Deployment

Static files are served as-is; `api/chat.js` runs as a Vercel serverless function (see `vercel.json`). The frontend never sees the Groq key.

## License

MIT © Pratik Pardhi
