export interface TimelineStation {
  period: string;
  role: string;
  place: string;
  detail: string;
}

export interface ProofLink {
  label: string;
  href: string;
  note: string;
}

export interface SquirroBlock {
  code: string;
  title: string;
  metric: string;
  metricLabel: string;
  summary: string;
  details: string[];
}

export interface IndependentProject {
  id: string;
  category: "web" | "device" | "personal";
  categoryLabel: string;
  title: string;
  status: string;
  stack: string;
  summary: string;
  facts: string[];
  links?: { label: string; href: string }[];
  credit?: string;
}

export const person = {
  name: "Dawood Kamar",
  role: "Head of Web at Squirro",
  location: "Zurich, Switzerland",
  coordinates: "47.3769° N, 8.5417° E",
  languages: [
    { name: "English", level: "Native" },
    { name: "Arabic", level: "Native" },
    { name: "French", level: "Working" },
  ],
  linkedin: "https://linkedin.com/in/dawood-kamar",
  methodQuote:
    "I manage AI agents the way I would manage a team. I write the spec and decide the architecture. Then I set the gates: tests, a CI check that opens every page before a release, evaluation sets for anything a model decides, and a rule that the AI proposes and a person applies.",
};

export const heroStats = [
  {
    value: "~590",
    label: "Live pages on squirro.com",
    note: "Run end to end as a one-person web team",
  },
  {
    value: "33 pages",
    label: "Squirro Neo launch in 5 weeks",
    note: "Within 2px of prototype, 0 broken links",
  },
  {
    value: "217 PRs",
    label: "Merged in 10 weeks",
    note: "Independent multi-tenant platform, CI gated",
  },
];

export const timeline: TimelineStation[] = [
  {
    period: "2009 to 2014",
    role: "B.Sc. in Chemistry",
    place: "Toronto Metropolitan University",
    detail: "Lab discipline, measurement before assumptions, and reading data for what it says.",
  },
  {
    period: "Prior to 2018",
    role: "Chemical Technician, then Licensed Truck Mechanic",
    place: "Workshop floor",
    detail: "Diagnosing faults under time pressure, running checklists, and verifying a fix before a truck leaves the bay.",
  },
  {
    period: "Sep 2018 to Jan 2024",
    role: "Technical Lead and Software Developer",
    place: "DK Services",
    detail: "Self-taught transition into software. Built a fleet-maintenance work-order web app with Next.js, React, Prisma, and MySQL.",
  },
  {
    period: "Jan 2023 to May 2024",
    role: "Freelance Web Developer",
    place: "Independent",
    detail: "Shipped client websites while studying Computer Science part-time at IU International University of Applied Sciences (started Jan 2022, in progress).",
  },
  {
    period: "2024 to present",
    role: "Head of Web",
    place: "Squirro, Zurich",
    detail: "Own squirro.com end to end: 590 live pages, interactive product demos, SEO and AI search visibility, and the design system.",
  },
];

export const squirroBlocks: SquirroBlock[] = [
  {
    code: "SQ-01",
    title: "Squirro Neo product launch",
    metric: "33 pages",
    metricLabel: "Rebuilt in 4 release blocks over 5 weeks",
    summary:
      "Wrote the web go-to-market strategy and led the website side of the Neo launch from 6 November to 9 December 2026.",
    details: [
      "Built a 38-page clickable prototype first and ran it through 79 recorded review rounds.",
      "Every launch page was staged, audited, and compared with the prototype to within 2px before going live.",
      "Shortened the homepage from 13,080px to 8,309px without losing a claim. Zero broken links at launch.",
    ],
  },
  {
    code: "SQ-02",
    title: "Interactive product demos and streaming AI chat",
    metric: "~30 demos",
    metricLabel: "20 live in the filterable Demo Center",
    summary:
      "Specified, directed, tested, and shipped guided interactive product demos in React and TypeScript on sample data, plus the site's first AI chat.",
    details: [
      "A shared guided-tour engine runs across 19+ demos, so a single fix ships everywhere at once.",
      "The streaming AI chat renderer converts incoming model output into charts and page elements as it arrives.",
    ],
  },
  {
    code: "SQ-03",
    title: "Speed, accessibility, and AI search visibility",
    metric: "58 -> 92",
    metricLabel: "Blog mobile score (LCP 6.0s -> 2.7s)",
    summary:
      "Replaced heavy templates, ran audit-and-fix loops on accessibility, and structured templates for answer engines.",
    details: [
      "Audit-and-fix loop cut launch pages from 16 critical accessibility errors to 0 and lifted the accessibility score from 92 to 97.",
      "Added structured data to 31 templates and set up AI answer-engine tracking, which moved from 8.2% to 10.8% in one month.",
    ],
  },
  {
    code: "SQ-04",
    title: "One-person AI web-team tooling",
    metric: "21 skills",
    metricLabel: "9-role AI web-team workflow with approval gates",
    summary:
      "Built the internal workflow and helper tools that let one person maintain a 590-page enterprise website at launch pace.",
    details: [
      "21 custom Claude Code skills paired with a nine-role workflow where agents propose and a person approves.",
      "A Chrome extension that lets colleagues file a Jira ticket with an AI-ready fix prompt in one click, plus a Remotion system for on-brand social videos.",
    ],
  },
];

export const squirroProofLinks: ProofLink[] = [
  { label: "squirro.com", href: "https://www.squirro.com", note: "Main site (~590 pages)" },
  { label: "squirro.com/neo", href: "https://www.squirro.com/neo", note: "Neo launch" },
  { label: "squirro.com/graphite", href: "https://www.squirro.com/graphite", note: "Product page" },
  { label: "squirro.com/demo-center", href: "https://www.squirro.com/demo-center", note: "20 live demos" },
  { label: "squirro.com/about", href: "https://www.squirro.com/about", note: "About page" },
];

export const independentProjects: IndependentProject[] = [
  {
    id: "multi-tenant",
    category: "web",
    categoryLabel: "Web & Platforms",
    title: "Multi-tenant web platform",
    status: "Running in EU (Frankfurt)",
    stack: "Next.js 16 · Postgres · Vercel · Passkeys",
    summary:
      "A multi-tenant platform I specified, directed, tested, and run in the EU, including passkeys, EU data residency, and an AI voice receptionist that takes table bookings.",
    facts: [
      "217 pull requests merged in 10 weeks, each passing typecheck, lint, tests, build, and an automated check that opens every page.",
      "Passing test count grew from 707 to 1,628 in four weeks.",
      "Wrote 106 plain-language release notes in six weeks so a non-technical partner could follow every change.",
      "After a 37-minute outage, I added the automated check that would have caught it.",
    ],
  },
  {
    id: "scg-sky",
    category: "web",
    categoryLabel: "Web & Platforms",
    title: "SCG Group and Sky Group websites",
    status: "Launched Aug and Oct 2026",
    stack: "Web performance · WebGL GLSL · Static architecture",
    summary:
      "Two launches for the same corporate group: scggroupllc.com (live 25 August 2026) and skygroupofcompanies.ca (live October 2026), which merged seven company websites into one site of about 50 pages.",
    facts: [
      "Cut the SCG homepage first visit from 11.6 MB to 0.8 MB.",
      "Rebuilt a Figma water effect as a 2 KB WebGL shader.",
      "My work covers the build, performance engineering, and release process.",
    ],
    credit: "Visual design by outside designers.",
    links: [
      { label: "scggroupllc.com", href: "https://scggroupllc.com" },
      { label: "skygroupofcompanies.ca", href: "https://skygroupofcompanies.ca" },
    ],
  },
  {
    id: "musubi",
    category: "web",
    categoryLabel: "Web & Platforms",
    title: "Musubi Restaurant",
    status: "Launched 9 November 2026",
    stack: "Bilingual FR / EN · Reservation & catering forms",
    summary:
      "A bilingual French and English website for a two-location Montréal restaurant, including reservation and catering forms, taken live four weeks after the brief.",
    facts: [
      "Full French and English parity across menus, locations, and booking flows.",
      "My work covers the build, performance work, and delivery process.",
    ],
    credit: "Photography and illustrations by others.",
    links: [{ label: "musubirestaurant.com", href: "https://musubirestaurant.com" }],
  },
  {
    id: "mechanic-marketplace",
    category: "web",
    categoryLabel: "Web & Platforms",
    title: "Mobile truck mechanic marketplace",
    status: "Code-complete, not launched",
    stack: "React Native (Expo) · Supabase · PostGIS · Stripe Connect",
    summary:
      "A marketplace app that dispatches licensed mobile truck mechanics to drivers and dispatchers around Toronto. Built directly from my years working as a truck mechanic.",
    facts: [
      "Version 1 is code-complete, not launched.",
      "Verified with 319 database security assertions.",
    ],
  },
  {
    id: "french-voice-agent",
    category: "device",
    categoryLabel: "On-Device & Voice",
    title: "French AI phone agent for restaurant bookings",
    status: "Live phone demo · No customers",
    stack: "Twilio Voice & SMS · LLM evaluation set · French",
    summary:
      "An AI phone agent that takes restaurant reservations in French. It states that it is an AI in its first sentence, reads the booking back, and routes approval to staff by text.",
    facts: [
      "Live models passed 52 of a 60-call evaluation set at a median 1.3 seconds per turn.",
      "Completed 10 real calls in French in a live phone demo. Currently has no customers.",
    ],
  },
  {
    id: "mac-tools",
    category: "device",
    categoryLabel: "On-Device & Voice",
    title: "Five on-device Mac utilities",
    status: "Daily personal use since July 2026",
    stack: "Python · Native Swift · On-device speech models",
    summary:
      "Five small Mac apps that run fully on the device with no cloud calls: push-to-talk dictation, a meeting transcriber, a text reader, a native Swift clipboard manager, and an image converter.",
    facts: [
      "Push-to-talk dictation in daily use since July 2026, backed by 74 automated tests.",
      "Meeting transcriber separates speakers at 90 to 95% accuracy in normal rooms, dropping to 64 to 90% in a glass-walled room.",
      "Underlying speech models are open third-party models; my work is the apps, audio pipelines, and tests around them.",
    ],
  },
  {
    id: "marathon-app",
    category: "personal",
    categoryLabel: "Hardware & Personal",
    title: "Adaptive marathon training app",
    status: "Personal build",
    stack: "Python (8,100 lines) · 170 tests · Apple Watch data · Local LLM",
    summary:
      "Reads Apple Watch workout data and adapts a 28-week marathon plan. A local language model answers training questions through tool calls without direct access to the database.",
    facts: [
      "8,100 lines of Python with 170 automated tests.",
      "Strict separation between the local model and raw data via explicit tool calls.",
    ],
  },
  {
    id: "home-server",
    category: "personal",
    categoryLabel: "Hardware & Personal",
    title: "Home server, backups, and family utilities",
    status: "Daily development machine",
    stack: "Linux · Tailscale · Ollama · Encrypted pull backups",
    summary:
      "My only development machine is a home server reached over a private network, alongside a local LLM rig, two small family apps (a meal planner and a French phrase trainer), and codscope.com (a gaming blog moved from WordPress to static in a day).",
    facts: [
      "Nightly encrypted backups keep three copies, two pulled by external machines so the server cannot alter them, all restore-tested.",
      "Local LLM server runs a 35B model on a 12 GB laptop GPU at about 53 tokens per second.",
    ],
  },
];

export const skills = {
  core: [
    "HubSpot CMS",
    "JavaScript",
    "TypeScript",
    "HTML / CSS",
    "React",
    "Next.js",
    "Astro",
    "Postgres and SQL",
    "Multi-tenant architecture",
    "CI release gates",
    "Claude Code (skills, hooks, subagents)",
    "Multi-agent workflow design",
    "LLM evaluation sets",
    "Claude and OpenAI APIs",
    "Core Web Vitals and Lighthouse",
    "Structured data",
    "Answer-engine optimisation",
    "WCAG and axe-core",
    "Playwright",
    "Interactive product demos",
    "Design systems",
    "Prototyping",
    "Website go-to-market for a product launch",
    "Competitive benchmarking",
  ],
  also: [
    "Tailwind",
    "React Native and Expo",
    "Supabase",
    "Stripe Connect",
    "Twilio voice and SMS",
    "Python and FastAPI",
    "Swift",
    "Chrome extensions",
    "MCP servers with OAuth 2.1",
    "Voice agents",
    "Local LLMs with Ollama",
    "WebGL shaders",
    "Remotion",
    "Linux and Tailscale",
  ],
};

export const blogCategories = [
  "AI & Work",
  "Focus & Discipline",
  "Culture & Place",
  "Clarity & Communication",
] as const;
