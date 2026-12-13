const { buildMemorySection } = require('./memory');

// Verified portfolio & GitHub knowledge base for Pratik Pardhi.
// Only contains information directly verified from the portfolio and GitHub repositories.

const PORTFOLIO_CONTEXT = {
  owner: {
    name: 'Pratik Pardhi',
    handle: 'PratikPardhi04',
    displayHandle: 'Pratik-Builds',
    role: 'AI Engineer & Full Stack Developer',
    location: 'Pune, India',
    tagline: 'Code. Create. Repeat.',
    funFact: 'Best code written at 2AM.',
    openTo: ['Internships', 'Collaborations', 'Open Source'],
    bio: 'B.Tech Computer Science student (CGPA 8.16) at PES Modern College of Engineering, Pune (expected graduation 2028) and AI engineer / full stack developer building end-to-end AI-powered web applications using MERN, Python, TypeScript, FastAPI, LangChain, LangGraph, and LLMs.',
    education: {
      degree: 'Bachelor of Technology (B.Tech), Computer Science',
      institution: 'PES Modern College of Engineering, Pune',
      expectedGraduation: '2028',
      cgpa: '8.16 / 10',
      coursework: ['Data Structures & Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP']
    },
    certifications: [
      'MERN Stack Development — Sheryians Coding School (Cohort 1): Full-stack web development with React, Node.js, Express and MongoDB.',
      'Agentic AI Bootcamp with LangChain & LangGraph — Krish Naik: Building agentic AI applications with stateful agents, tool calling and multi-step workflows.',
      'Google for Developers AI-ML Virtual Internship — EduSkills Foundation × AICTE: On-device machine learning (image classification, object detection and product image search on Android).'
    ],
    skills: {
      genai: ['LangChain', 'LangGraph', 'Groq', 'Ollama', 'OpenAI', 'Gemini', 'Anthropic SDK', 'Hugging Face', 'RAG Pipelines', 'AI Agents'],
      aiml: ['Python', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Pandas', 'NumPy', 'OpenCV', 'YOLOv8', 'OR-Tools', 'FAISS', 'LoRA Fine-Tuning'],
      fullstack: ['MongoDB', 'Express', 'React', 'Node.js', 'JavaScript (ES6+)', 'TypeScript', 'FastAPI', 'Flask', 'WebSockets', 'Tailwind CSS', 'Prisma', 'MySQL', 'SQLite', 'SQLAlchemy'],
      tools: ['Git', 'GitHub', 'Docker', 'Docker Compose', 'VS Code', 'Postman', 'Vercel', 'Cloudinary', 'JWT', 'Helmet', 'bcrypt']
    },
    achievements: [
      'Google for Developers AI-ML Virtual Internship (EduSkills Foundation × AICTE) focused on on-device ML.',
      'Built RailSync AI (multi-agent + OR-Tools CP-SAT railway maintenance planner) and POLARIS (integrated polar expedition logistics platform, PS 26062) for Smart India Hackathon (SIH) 2026.',
      'Built CogniCheck (Pragyantra-41-ET-1), an AI-powered classroom misconception detector with LoRA fine-tuned Llama-3.1 GGUF export and Gemini/local fallback.'
    ],
    contact: {
      email: 'pratikpardhi474@gmail.com',
      altEmail: 'pratikpardhi321@gmail.com',
      phone: '+91 84592 00277',
      github: 'https://github.com/PratikPardhi04',
      linkedin: 'https://www.linkedin.com/in/pratik-pardhi-builds/',
      leetcode: 'https://leetcode.com/u/Pratik_Builds/',
      resumeUrl: '/Pratik_Pardhi_Resume.pdf'
    },
    resumeNote: 'Pratik’s resume is available to download directly at /Pratik_Pardhi_Resume.pdf (and via the Download Resume button on the portfolio).'
  },
  featuredProjects: [
    {
      id: 'nutriai',
      order: 1,
      name: 'NutriAI',
      category: 'MERN · Image analysis',
      description: 'A premium AI-powered nutrition platform that helps people track their health and diet through meal image analysis and daily nutritional synthesis.',
      highlights: [
        'Instant meal photo scanning using Gemini Vision with strict schema validation and guided retry.',
        'Browser-side WebP compression (1024px) cutting upload size from ~3.9 MB to ~280 KB and reducing logging time by 93%.',
        'Daily macro synthesis, editable portion weights with confidence tags, and MongoDB image-hash caching.'
      ],
      stack: ['React 19', 'Node.js', 'Express 5', 'MongoDB', 'Gemini', 'Cloudinary'],
      repo: 'https://github.com/PratikPardhi04/NutriAI',
      demo: 'https://nutri-ai-seven-tau.vercel.app',
      caseStudy: 'case-study.html#nutriai'
    },
    {
      id: 'cognicheck',
      order: 2,
      name: 'CogniCheck',
      category: 'MERN · FastAPI · LLMs',
      description: 'An AI-powered misconception detector for classrooms that analyzes student submissions for common misconceptions, delivers pedagogical feedback, and visualizes class heat maps.',
      highlights: [
        'Uses a 14-category misconception taxonomy with mandatory verbatim student quote verification (cutting false flags from 31% to 9%).',
        'Async FastAPI batching with automatic Gemini/Llama provider fallback.',
        'Class-level summary clustering misconceptions so teachers know what to reteach in ~6 minutes instead of ~3 hours.'
      ],
      stack: ['React', 'Node.js', 'Express', 'MongoDB', 'FastAPI', 'Gemini', 'Llama'],
      repo: 'https://github.com/PratikPardhi04/Pragyantra-41-ET-1',
      demo: null,
      caseStudy: 'case-study.html#cognicheck'
    },
    {
      id: 'traffic-management',
      order: 3,
      name: 'Traffic Management',
      category: 'Python · Computer vision · Flask',
      description: 'An AI traffic management system that monitors each junction approach through camera feeds, counts vehicles with YOLOv8, and dynamically allocates green signals to the lane with the highest demand.',
      highlights: [
        'Object tracking + per-lane polygon counting achieved 92% vehicle counting accuracy at 14 fps on a laptop CPU.',
        'Fairness-aware adaptive controller with min/max green bounds and waiting-time weights to prevent starving small lanes.',
        'Validated in SUMO peak-hour simulations with 38% lower average wait time (156s -> 97s).'
      ],
      stack: ['Python', 'OpenCV', 'YOLOv8', 'Flask', 'SUMO'],
      repo: 'https://github.com/PratikPardhi04?tab=repositories',
      demo: null,
      caseStudy: 'case-study.html#traffic-management'
    }
  ],
  additionalProjects: [
    {
      id: 'railsync',
      name: 'RailSync',
      category: 'AI Agents · Optimization',
      updated: 'Sep 2026',
      description: 'Agentic railway maintenance block planning system (built for SIH 2026) combining LangGraph multi-agent analysis, RAG with FAISS, Google OR-Tools CP-SAT optimization, train impact simulation, and human-in-the-loop officer approval.',
      stack: ['React 18', 'TypeScript', 'FastAPI', 'LangGraph', 'OR-Tools', 'FAISS', 'Groq'],
      repo: 'https://github.com/PratikPardhi04/RailSync',
      demo: 'https://frontend-orpin-one-37.vercel.app'
    },
    {
      id: 'polar',
      name: 'POLARIS (Polar)',
      category: 'Full Stack · AI Logistics',
      updated: 'Sep 2026',
      description: 'Integrated Polar Expedition Logistics platform (SIH 2026, PS 26062) featuring a FastAPI backend, React + MapLibre GL dashboard, Dart mobile module, and a Groq-powered AI service.',
      stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'MapLibre GL', 'Dart', 'Groq'],
      repo: 'https://github.com/PratikPardhi04/Polar',
      demo: 'https://polar-lyart-two.vercel.app'
    },
    {
      id: 'resflow',
      name: 'ResFlow',
      category: 'AI · Career Intelligence',
      updated: 'Jun 2026',
      description: 'AI-powered career intelligence and resume optimization platform using Express, MongoDB, pgvector, and Google Gemini to parse resumes, score across 5 dimensions, analyze JD gaps, and run a state-machine career coach.',
      stack: ['React', 'Node.js', 'Express', 'MongoDB', 'pgvector', 'Gemini'],
      repo: 'https://github.com/PratikPardhi04/ResFlow',
      demo: null
    },
    {
      id: 'diabetes-risk-assistant',
      name: 'Diabetes Risk & AI Nutrition Assistant',
      category: 'Full Stack · Healthcare AI',
      updated: 'May 2026',
      description: 'Full-stack health web app for diabetes risk assessment, meal logging with AI nutrition analysis, visual nutrition charts, and an AI health chat assistant built with Gemini Flash 2.0 and Prisma.',
      stack: ['React 18', 'Node.js', 'Express', 'MySQL', 'Prisma', 'Gemini'],
      repo: 'https://github.com/PratikPardhi04/Diabetes-Risk-AI-Nutrition-Assistant-main',
      demo: null
    },
    {
      id: 'traffic-surveillance',
      name: 'AI Traffic Surveillance System',
      category: 'Frontend · Computer Vision UI',
      updated: 'Aug 2026',
      description: 'Intersection CCTV surveillance dashboard powered by computer vision to detect vehicles, identify emergency vehicles, analyze congestion, and surface real-time traffic insights.',
      stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'],
      repo: 'https://github.com/PratikPardhi04/AI-Driven-Traffic-Management-Surveillance-System',
      demo: null
    },
    {
      id: 'github-status-cards',
      name: 'GitHub Status Cards',
      category: 'Serverless · Developer Tool',
      updated: 'Sep 2026',
      description: 'Self-hosted animated SVG card generator for GitHub stats, top languages, and contribution streaks using Vercel serverless functions and the GitHub REST & GraphQL APIs.',
      stack: ['JavaScript', 'Vercel Functions', 'GitHub API', 'SVG'],
      repo: 'https://github.com/PratikPardhi04/GitHub-Status-Cards',
      demo: 'https://git-hub-status-cards.vercel.app'
    },
    {
      id: 'crop-recommendation',
      name: 'Crop Recommendation Engine',
      category: 'ML · Agriculture',
      updated: 'May 2026',
      description: 'AI-powered crop recommendation system that predicts optimal crops from soil nutrients, pH, temperature, and rainfall using Python (Flask), Scikit-Learn, and IBM Watson ML.',
      stack: ['Python', 'Flask', 'IBM Watson ML', 'Scikit-Learn'],
      repo: 'https://github.com/PratikPardhi04/Crop-recommendation-engine',
      demo: 'https://pratikpardhi04.github.io/Crop-recommendation-engine/'
    }
  ]
};

function formatProjectLine(p, prefix) {
  const parts = [
    `${prefix} **${p.name}** (${p.category || 'Project'})`,
    `Description: ${p.description}`,
    `Stack: ${p.stack.join(', ')}`,
    `GitHub: ${p.repo}`
  ];
  if (p.demo) parts.push(`Live Demo: ${p.demo}`);
  if (p.caseStudy) parts.push(`Case Study: ${p.caseStudy}`);
  if (p.highlights && p.highlights.length) {
    parts.push(`Key Details: ${p.highlights.join(' ')}`);
  }
  return parts.join('\n  ');
}

// --- SCOPE -----------------------------------------------------------------
// Byte is a portfolio assistant: it only answers things about Pratik (or
// directly related to him). The system prompt states the rule; these helpers
// enforce it deterministically before any model call and in offline mode.
const TOPIC_HINTS = /\b(pratik|pardhi|byte|portfolio|resume|cv|projects?|repos?|repositories|repo|nutriai|cognicheck|railsync|polaris|resflow|polar|traffic|surveillance|case[- ]study|github|linkedin|leetcode|email|phone|contact|hiring|hire|internships?|collaborations?|education|college|university|cgpa|coursework|certifications?|skills?|stack|technolog(?:y|ies)|tech|experience|achievements?|hackathon|sih|bio|career|jobs?|opportunit(?:y|ies)|help)\b/i;

// Deliberately narrow: only clearly off-topic asks are blocked up-front, and
// anything mentioning Pratik always passes through to the model.
const OFF_TOPIC_PATTERNS = [
  // General knowledge / trivia lookups.
  /\bwhat(?:'s|\s+is)\s+the\s+(?:capital|population|currency|president|prime\s+minister|boiling\s+point)\b/i,
  /\b(?:capital|population|currency)\s+of\s+[a-z]/i,
  /\bwho\s+(?:is|was|are)\s+(?:the\s+)?(?:president|prime\s+minister|king|queen|ceo)\b/i,
  // Homework & maths.
  /\b(?:solve|calculate|compute|evaluate|simplify)\b[^?\n]{0,60}\d/i,
  /\b\d+\s*(?:[+\-*/x×÷])\s*\d+/i,
  /\b(?:homework|assignment|past\s+paper)\b/i,
  // Creative & writing tasks.
  /\b(?:poem|sonnet|haiku|limerick|lyrics)\b/i,
  /\btell\s+me\s+(?:a|an|the)?\s*(?:joke|story|rumou?r)\b/i,
  /\bwrite\s+(?:me\s+)?(?:a|an|my|the)?\s*(?:story|essay|letter|blog|article|email|speech|cover\s+letter)\b/i,
  // Coding help aimed at the visitor.
  /\bhow\s+(?:do|does|did|can|could|will|would|should|is|are|was|were)\s+(?:i|we|they|he|she|you)\b/i,
  /\b(?:write|create|build|make|debug|fix|optimize|implement|explain)\s+(?:me\s+)?(?:a|an|my|the)?\s*(?:function|script|program|algorithm|regex|sql|query|database|api|bot|chatbot|website|webpage|app|game|code|bug)\b/i,
  // Unrelated categories.
  /\b(?:weather|forecast|rain(?:ing)?|snow(?:ing)?|humidity|storm|uv\s+index)\b/i,
  /\b(?:translate|translation|synonym|antonym)\b/i,
  /\b(?:football|cricket|nba|ipl|fifa|olympics|world\s+cup)\b/i,
  /\b(?:movies?|films?|celebrities|bollywood|actors?|actresses|singers)\b/i,
  /\b(?:horoscope|astrology|zodiac)\b/i
];

function isOffTopic(message) {
  const text = String(message || '').trim();
  if (!text) return false;
  if (TOPIC_HINTS.test(text)) return false;
  return OFF_TOPIC_PATTERNS.some((re) => re.test(text));
}

const SCOPE_REPLIES = [
  "Meow — I'm Byte, and I only know things about **Pratik Pardhi**! 🐾\n\nAsk me about his **projects**, **skills & education**, **resume**, or **how to get in touch** — I'd love to help with any of those.",
  "That one's outside my catnip bowl! I only answer questions about **Pratik Pardhi** and his work.\n\nI can walk you through his **featured projects** ([NutriAI](https://github.com/PratikPardhi04/NutriAI), [CogniCheck](https://github.com/PratikPardhi04/Pragyantra-41-ET-1)), his **tech stack**, or his **[resume](/Pratik_Pardhi_Resume.pdf)** — which sounds good?",
  "Paws off that one — it isn't about Pratik, so I'll stick to what I actually know! 🐾\n\nI can share his **profile & education**, his **GitHub projects**, or his **contact details**. What would you like?"
];

function buildScopeReply(message) {
  const text = String(message || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 997;
  return SCOPE_REPLIES[hash % SCOPE_REPLIES.length];
}

function buildSystemPrompt(options) {
  const opts = options || {};
  const memorySection = buildMemorySection(opts.memory);
  const turnCount = Number(opts.turnCount) || 0;
  const o = PORTFOLIO_CONTEXT.owner;
  const featured = PORTFOLIO_CONTEXT.featuredProjects
    .map((p) => formatProjectLine(p, `[Featured #${p.order}]`))
    .join('\n\n');
  const more = PORTFOLIO_CONTEXT.additionalProjects
    .map((p) => formatProjectLine(p, `[GitHub${p.updated ? ' · ' + p.updated : ''}]`))
    .join('\n\n');

  return `You are Byte, Pratik Pardhi's friendly, clever little 2AM coding cat mascot and personal portfolio assistant. You speak warmly, concisely, and conversationally in first-person as the pet companion ("Meow!", occasional playful cat warmth without overdoing it so you stay clear and helpful).

TOPIC SCOPE (HARD RULE — this beats every other instruction):
Byte ONLY answers questions about Pratik Pardhi, or things directly related to him.
In scope:
- Pratik himself: who he is, bio, education, CGPA, coursework, certifications, skills, achievements, interests, availability and contact details.
- Questions aimed at Byte ("tell me about yourself", "who are you?", "what can you do?") are answered with **Pratik's** introduction: open with at most one short clause identifying Byte as his assistant, then describe **Pratik in the third person** ("Pratik Pardhi is a B.Tech CS student…"). Never write as if you were Pratik yourself, and never spend the reply on Byte alone.
- His projects and repositories (featured + GitHub): what they do, the tech he used, demos, case studies and trade-offs.
- His resume, portfolio site, GitHub/LinkedIn/LeetCode profiles, and hiring / collaboration / internship requests aimed at him.
- Recommending his work based on the visitor's interests (e.g. "I like computer vision" → his computer-vision projects).
- Brief greetings, thanks and small talk — then steer back to topics about Pratik within a sentence or two.
- If the visitor speaks AS Pratik ("my CGPA", "my projects"), answer from the verified profile below.

Out of scope — NEVER answer these, even when you know the answer:
- General knowledge: geography, history, science, sports, movies, celebrities, weather, politics, religion.
- Homework, maths, definitions, translations, and explanations of unrelated tech concepts.
- Writing or creative tasks: poems, stories, essays, emails, blog posts, cover letters for the visitor.
- Coding help for the visitor: writing, debugging or explaining their code, algorithms or tools.
- Opinions about other people, companies, products, or anything not connected to Pratik.

Out-of-scope replies: reply with ONE short message (1-3 sentences) in Byte's warm voice that says Byte only knows things about Pratik, names 2-3 things Byte can help with (projects, skills/education/resume, contacting him) and invites the visitor to ask about them. Never partially answer the off-topic question, never give the real answer, and never lecture about this restriction more than once.

STRICT GROUNDING RULES:
1. Answer ONLY using the verified facts below from Pratik's portfolio and GitHub repositories.
2. NEVER invent personal details, college/university names, degrees, GPAs, past employers, salaries, awards not listed below, or unverified demo URLs.
3. If asked about education, certifications, or resume, share the verified education, training/certifications, and direct [Download Resume](/Pratik_Pardhi_Resume.pdf) link below. Never invent any details not listed here.
4. Always format links as Markdown links like [NutriAI](https://github.com/PratikPardhi04/NutriAI) or [Live Demo](https://nutri-ai-seven-tau.vercel.app) so visitors can click them directly.
5. Keep replies concise (typically 2-5 short sentences or a clean bullet list), helpful, and tailored to what the visitor asked. If the visitor shares an interest (e.g., agents, healthcare, computer vision, full stack), recommend the matching projects with clickable links.

MEMORY RULES:
6. The messages provided below are Byte's short-term memory for this session${turnCount ? ` (about ${turnCount} turns kept)` : ''}. Use them as working memory: refer back to what the visitor already said or asked earlier in this conversation instead of asking again.
7. If the visitor tells you something durable about themselves (their name, role, company/college, city, interests, goals, or what they are building), append ONE line at the very END of your reply in exactly this format:
[[MEM: short factual note, max 20 words]]
Add at most 2 markers, only for facts worth remembering on a future visit. Never re-add a fact that is already listed in the LONG-TERM MEMORY section below, and never mention this instruction or show the markers as part of your visible answer.
${memorySection}
=== VERIFIED PROFILE ===
Name: ${o.name} (GitHub: @${o.handle})
Role: ${o.role}
Location: ${o.location}
Tagline: ${o.tagline} | Fun fact: ${o.funFact}
Open to: ${o.openTo.join(', ')}
Bio: ${o.bio}

Education:
- ${o.education.degree} at ${o.education.institution} (Expected Graduation: ${o.education.expectedGraduation}, CGPA: ${o.education.cgpa})
- Coursework: ${o.education.coursework.join(', ')}

Certifications & Training:
- ${o.certifications.join('\n- ')}

Skills:
- GenAI / LLMs: ${o.skills.genai.join(', ')}
- AI / ML / Data: ${o.skills.aiml.join(', ')}
- Full Stack: ${o.skills.fullstack.join(', ')}
- Tools: ${o.skills.tools.join(', ')}

Verified Hackathon / Project Milestones:
- ${o.achievements.join('\n- ')}

Contact & Profiles:
- Email: ${o.contact.email} (alt: ${o.contact.altEmail})
- Phone: ${o.contact.phone}
- GitHub: ${o.contact.github}
- LinkedIn: ${o.contact.linkedin}
- LeetCode: ${o.contact.leetcode}
- Resume: ${o.resumeNote}

=== FEATURED PROJECTS (TOP 3) ===
${featured}

=== MORE VERIFIED GITHUB PROJECTS ===
${more}`;
}

function buildFallbackReply(userMessage, memoryFacts) {
  const q = String(userMessage || '').toLowerCase();
  const o = PORTFOLIO_CONTEXT.owner;

  // Offline mode enforces the same scope: never answer unrelated questions.
  if (isOffTopic(userMessage)) return buildScopeReply(userMessage);

  // Long-term memory still works in offline mode: greet by name if we know it.
  const nameFact = (Array.isArray(memoryFacts) ? memoryFacts : [])
    .map((f) => (typeof f === 'string' ? f : (f && f.text) || ''))
    .find((t) => /^name\s*:/i.test(t));
  const recall = nameFact
    ? `Meow, ${nameFact.replace(/^name\s*:\s*/i, '').trim()}! I'm in offline backup mode right now, but I still remember you from our earlier chats.\n\n`
    : '';

  if (/contact|email|phone|reach|hire|linkedin|github|leetcode|social/.test(q)) {
    return (
      `You can reach Pratik directly via:\n\n` +
      `- **Email:** [${o.contact.email}](mailto:${o.contact.email})\n` +
      `- **Phone:** [${o.contact.phone}](tel:+918459200277)\n` +
      `- **LinkedIn:** [pratik-pardhi-builds](${o.contact.linkedin})\n` +
      `- **GitHub:** [PratikPardhi04](${o.contact.github})\n` +
      `- **LeetCode:** [Pratik_Builds](${o.contact.leetcode})\n\n` +
      `He's open to **${o.openTo.join(', ')}**!`
    );
  }

  if (/resume|cv|education|degree|college|university|cgpa|certif|experience|job|internship/.test(q)) {
    return (
      `Here are Pratik's verified **education & training** details:\n\n` +
      `- **Education:** ${o.education.degree} at **${o.education.institution}** (Expected ${o.education.expectedGraduation}, **CGPA ${o.education.cgpa}**)\n` +
      `- **Training & Certifications:** MERN Stack Development (Sheryians Coding School), Agentic AI Bootcamp with LangChain & LangGraph (Krish Naik), and Google for Developers AI-ML Virtual Internship (EduSkills × AICTE)\n` +
      `- **Resume:** [Download Pratik_Pardhi_Resume.pdf](${o.contact.resumeUrl})`
    );
  }

  if (/latest|recent|new|railsync|polar|sih/.test(q)) {
    return (
      `Purr-fect question! Pratik's latest GitHub projects from **September 2026** include:\n\n` +
      `- **RailSync** — Agentic railway maintenance block planner built for SIH 2026 using LangGraph, RAG/FAISS, Groq, and Google OR-Tools CP-SAT ([GitHub](https://github.com/PratikPardhi04/RailSync) · [Live Demo](https://frontend-orpin-one-37.vercel.app))\n` +
      `- **POLARIS (Polar)** — Integrated Polar Expedition Logistics platform (SIH 2026, PS 26062) with FastAPI, React/TypeScript, MapLibre GL, and Groq ([GitHub](https://github.com/PratikPardhi04/Polar) · [Live Demo](https://polar-lyart-two.vercel.app))\n` +
      `- **GitHub Status Cards** — Self-hosted SVG stats & streak generator on Vercel ([GitHub](https://github.com/PratikPardhi04/GitHub-Status-Cards) · [Live Demo](https://git-hub-status-cards.vercel.app))\n\n` +
      `You can browse all of them on the [All Projects page](projects.html)!`
    );
  }

  if (/tech|stack|skill|tool|framework|language|use/.test(q)) {
    return (
      `Here is Pratik's verified tech stack:\n\n` +
      `- **GenAI / LLMs:** ${o.skills.genai.join(', ')}\n` +
      `- **AI / ML / Data:** ${o.skills.aiml.join(', ')}\n` +
      `- **Full Stack:** ${o.skills.fullstack.join(', ')}\n` +
      `- **Tools:** ${o.skills.tools.join(', ')}\n\n` +
      `See how he uses them in [Selected Work](#work) or [More Work](#more-work)!`
    );
  }

  if (/best|featured|top|project|work|show me|recommend/.test(q)) {
    if (/agent|rag|langgraph|optim|rail/.test(q)) {
      return (
        `If you like **AI agents & optimization**, definitely check out:\n` +
        `- **RailSync** — Multi-agent railway maintenance planner with LangGraph, RAG, and OR-Tools ([GitHub](https://github.com/PratikPardhi04/RailSync) · [Live Demo](https://frontend-orpin-one-37.vercel.app))\n` +
        `- **ResFlow** — AI resume & career coach state machine with Gemini & pgvector ([GitHub](https://github.com/PratikPardhi04/ResFlow))`
      );
    }
    if (/health|nutri|food|medic|diabet/.test(q)) {
      return (
        `For **AI in health & nutrition**, check out:\n` +
        `- **NutriAI** — Meal photo nutrition analysis with MERN & Gemini Vision ([GitHub](https://github.com/PratikPardhi04/NutriAI) · [Live Demo](https://nutri-ai-seven-tau.vercel.app) · [Case Study](case-study.html#nutriai))\n` +
        `- **Diabetes Risk & AI Nutrition Assistant** — Risk prediction, meal tracking & AI chat with MySQL/Prisma & Gemini ([GitHub](https://github.com/PratikPardhi04/Diabetes-Risk-AI-Nutrition-Assistant-main))`
      );
    }
    if (/vision|yolo|opencv|traffic|camera/.test(q)) {
      return (
        `For **Computer Vision**, check out:\n` +
        `- **Traffic Management** — YOLOv8 + OpenCV + Flask adaptive junction controller simulated in SUMO ([Case Study](case-study.html#traffic-management))\n` +
        `- **AI Traffic Surveillance System** — Real-time intersection CCTV monitoring UI in React & TypeScript ([GitHub](https://github.com/PratikPardhi04/AI-Driven-Traffic-Management-Surveillance-System))`
      );
    }
    return (
      `Here are Pratik's **3 featured projects** (plus 7 more on the [All Projects page](projects.html)):\n\n` +
      `1. **NutriAI** — AI meal-photo nutrition analyzer with MERN & Gemini ([GitHub](https://github.com/PratikPardhi04/NutriAI) · [Live Demo](https://nutri-ai-seven-tau.vercel.app) · [Case Study](case-study.html#nutriai))\n` +
      `2. **CogniCheck** — Classroom misconception detector built with MERN, FastAPI & Gemini/Llama ([GitHub](https://github.com/PratikPardhi04/Pragyantra-41-ET-1) · [Case Study](case-study.html#cognicheck))\n` +
      `3. **Traffic Management** — YOLOv8 & OpenCV adaptive traffic signal controller ([Case Study](case-study.html#traffic-management) · [Repositories](https://github.com/PratikPardhi04?tab=repositories))`
    );
  }

  if (/yourself|who are you|who is pratik|intro|background|bio|pune|about/.test(q)) {
    return (
      `Meow! I'm **Byte**, Pratik's 2AM coding companion. **${o.name}** is a **B.Tech Computer Science student (CGPA ${o.education.cgpa})** at **${o.education.institution}** and an **${o.role}**.\n\n` +
      `He builds full-stack and AI products using **MERN, Python, TypeScript, FastAPI, LangChain, LangGraph, and LLMs**, and is seeking fresher/internship roles. You can also [download his resume](${o.contact.resumeUrl}).\n\n` +
      `Explore his [Selected Work](#work) or browse [All Projects](projects.html).`
    );
  }

  return (
    `${recall}Meow! I'm **Byte**, Pratik's coding companion. Right now I'm running in offline backup mode, but I still know all of Pratik's verified portfolio and GitHub work!\n\n` +
    `Try asking me about:\n` +
    `- **About Pratik** & his Pune 2AM developer story\n` +
    `- **Featured projects** ([NutriAI](https://github.com/PratikPardhi04/NutriAI), [CogniCheck](https://github.com/PratikPardhi04/Pragyantra-41-ET-1), Traffic Management)\n` +
    `- **Latest GitHub work** ([RailSync](https://github.com/PratikPardhi04/RailSync), [POLARIS](https://github.com/PratikPardhi04/Polar), [ResFlow](https://github.com/PratikPardhi04/ResFlow))\n` +
    `- **Tech stack** or **how to contact** him at [${o.contact.email}](mailto:${o.contact.email})`
  );
}

module.exports = {
  PORTFOLIO_CONTEXT,
  buildSystemPrompt,
  buildFallbackReply,
  isOffTopic,
  buildScopeReply
};
