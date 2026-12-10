// Every fact on this site comes from the build brief. Nothing here is invented.
// Placeholders that still need Dawood's input are written as [TODO: ...] and render visibly.

export const BASE = '/lab/c/';
export const url = (path = '') => `${BASE}${path}`;

export const person = {
  name: 'Dawood Kamar',
  role: 'Head of Web',
  company: 'Squirro',
  companyLine: 'an enterprise AI company',
  city: 'Zurich',
  country: 'Switzerland',
  linkedin: 'https://linkedin.com/in/dawood-kamar',
  linkedinLabel: 'linkedin.com/in/dawood-kamar',
};

export const proofLinks = [
  { label: 'squirro.com', href: 'https://www.squirro.com' },
  { label: 'squirro.com/neo', href: 'https://www.squirro.com/neo' },
  { label: 'squirro.com/graphite', href: 'https://www.squirro.com/graphite' },
  { label: 'squirro.com/demo-center', href: 'https://www.squirro.com/demo-center' },
  { label: 'squirro.com/about', href: 'https://www.squirro.com/about' },
];

/* ------------------------------------------------------------------ */
/* Measured: before and after. `better` tells the reader which way is good. */

export type Measure = {
  label: string;
  where: string;
  before: number;
  after: number;
  format: (n: number) => string;
  better: 'lower' | 'higher';
  note?: string;
};

const int = (n: number) => n.toLocaleString('en-US');

export const measured: Measure[] = [
  {
    label: 'Homepage length',
    where: 'squirro.com, the new homepage',
    before: 13080,
    after: 8309,
    format: (n) => `${int(n)} px`,
    better: 'lower',
    note: 'No claims lost.',
  },
  {
    label: 'Mobile performance score',
    where: 'Squirro blog on mobile, after a lightweight template system',
    before: 58,
    after: 92,
    format: int,
    better: 'higher',
  },
  {
    label: 'Largest Contentful Paint',
    where: 'Squirro blog on mobile, same templates',
    before: 6.0,
    after: 2.7,
    format: (n) => `${n.toFixed(1)} s`,
    better: 'lower',
  },
  {
    label: 'Critical accessibility errors',
    where: 'Neo launch pages, after an audit-and-fix loop',
    before: 16,
    after: 0,
    format: int,
    better: 'lower',
  },
  {
    label: 'Accessibility score',
    where: 'Neo launch pages, same loop',
    before: 92,
    after: 97,
    format: int,
    better: 'higher',
  },
  {
    label: 'Visibility in AI answer engines',
    where: 'Squirro, one month of tracking I set up',
    before: 8.2,
    after: 10.8,
    format: (n) => `${n.toFixed(1)}%`,
    better: 'higher',
  },
  {
    label: 'Homepage first visit',
    where: 'scggroupllc.com, my build of a designer\u2019s Figma',
    before: 11.6,
    after: 0.8,
    format: (n) => `${n.toFixed(1)} MB`,
    better: 'lower',
  },
  {
    label: 'Passing tests',
    where: 'My web platform, in four weeks',
    before: 707,
    after: 1628,
    format: int,
    better: 'higher',
  },
];

/* ------------------------------------------------------------------ */
/* Squirro, the day job */

export type Job = {
  title: string;
  home?: boolean;
  when?: string;
  text: string[];
  figures?: { value: string; label: string }[];
  links?: { label: string; href: string }[];
};

export const neo: Job = {
  title: 'The Squirro Neo launch',
  when: '6 November to 9 December 2026',
  text: [
    'I led the website side of the Neo launch and wrote its web go-to-market strategy.',
    'I started with a 38-page clickable prototype and took it through 79 recorded review rounds. Then I rebuilt 33 pages in four release blocks over five weeks. Every page was staged, audited and compared with the prototype to within 2px before it went live.',
  ],
  figures: [
    { value: '33', label: 'pages rebuilt in four release blocks' },
    { value: '79', label: 'recorded review rounds on the prototype' },
    { value: '2px', label: 'largest allowed difference from the prototype' },
    { value: '0', label: 'broken links at launch' },
  ],
  links: [{ label: 'squirro.com/neo', href: 'https://www.squirro.com/neo' }],
};

export const squirroWork: Job[] = [
  {
    title: 'A shorter homepage',
    text: [
      'The new homepage says everything the old one did in 8,309px instead of 13,080px.',
    ],
    links: [{ label: 'squirro.com', href: 'https://www.squirro.com' }],
  },
  {
    title: 'The Demo Center',
    home: true,
    text: [
      'About 30 interactive guided product demos on sample data, in React and TypeScript. 20 are live in a filterable Demo Center. One shared guided-tour engine runs in 19 or more of them, so one fix ships to every demo.',
    ],
    links: [{ label: 'squirro.com/demo-center', href: 'https://www.squirro.com/demo-center' }],
  },
  {
    title: 'A faster blog',
    text: [
      'A lightweight template system took the blog from a mobile performance score of 58 to 92, and its Largest Contentful Paint from 6.0s to 2.7s.',
    ],
  },
  {
    title: 'Accessibility, to zero',
    text: [
      'An audit-and-fix loop took the launch pages from 16 critical accessibility errors to 0. The accessibility score went from 92 to 97.',
    ],
  },
  {
    title: 'The first AI chat on the site',
    home: true,
    text: [
      'Its renderer turns streaming AI output into charts and page elements while the answer is still arriving.',
    ],
  },
  {
    title: 'Search and AI answers',
    home: true,
    text: [
      'Structured data on 31 templates. I set up tracking for visibility in AI answer engines. It rose from 8.2% to 10.8% in a month.',
    ],
  },
  {
    title: 'Tools for an AI web team',
    home: true,
    text: [
      '21 custom Claude Code skills. A nine-role AI web team workflow with approval gates. A Chrome extension that lets colleagues file a Jira ticket with an AI-ready fix prompt in one click. A Remotion video system for on-brand social videos.',
    ],
  },
];

export const squirroScope =
  'Since 2024 I have run squirro.com end to end. That means about 590 live pages, the interactive product demos and the Demo Center, SEO and visibility in AI search, and the design system. I do it as a one-person web team, with AI agent workflows I build myself.';

/* ------------------------------------------------------------------ */
/* Independent projects. Outside the day job. Never framed as a business. */

export type Project = {
  name: string;
  status: string;
  line: string;
  text: string[];
  stack?: string;
  sites?: { name: string; href: string; live: string; text: string; credit: string }[];
};

export const projects: Project[] = [
  {
    name: 'A multi-tenant web platform',
    status: 'Running',
    line: '217 pull requests in ten weeks, every one through a CI gate.',
    stack: 'Next.js 16, Postgres, Vercel. Hosted in the EU, in Frankfurt.',
    text: [
      'I built it and I run it. 217 pull requests merged in ten weeks. Each one passed a CI gate: typecheck, lint, tests, build, and a check that opens every page.',
      'Passing tests grew from 707 to 1,628 in four weeks. It includes an AI voice receptionist that takes table bookings, passkeys, and EU data residency.',
    ],
  },
  {
    name: 'Three websites in 2026',
    status: 'Live',
    line: 'One homepage went from 11.6 MB to 0.8 MB on first visit.',
    text: [
      'Outside designers did the design work on these. I did the build, the performance work and the process.',
    ],
    sites: [
      {
        name: 'scggroupllc.com',
        href: 'https://scggroupllc.com',
        live: 'Live 25 August 2026',
        text: 'Built from an outside designer’s Figma handover. I cut the homepage’s first visit from 11.6 MB to 0.8 MB and rebuilt the Figma water effect as a 2 KB WebGL shader.',
        credit: 'Design: [TODO: designer’s name]',
      },
      {
        name: 'skygroupofcompanies.ca',
        href: 'https://skygroupofcompanies.ca',
        live: 'Live October 2026',
        text: 'Seven separate websites merged into one site of about 50 pages. SCG and Sky Group are one group.',
        credit: 'Design: [TODO: designer’s name]',
      },
      {
        name: 'musubirestaurant.com',
        href: 'https://musubirestaurant.com',
        live: 'Live 9 November 2026',
        text: 'A bilingual French and English site for a two-location Montréal restaurant, with reservation and catering forms. Live four weeks after the brief.',
        credit: 'Photos and illustrations: [TODO: credit]',
      },
    ],
  },
  {
    name: 'A marketplace for mobile truck mechanics',
    status: 'Code-complete, not launched',
    line: 'It comes straight out of my years as a truck mechanic.',
    stack: 'React Native on Expo, Supabase with PostGIS, Stripe Connect.',
    text: [
      'It sends licensed mobile truck mechanics to drivers and dispatchers around Toronto. Version 1 is code-complete, with 319 database security assertions. It has not launched.',
    ],
  },
  {
    name: 'An AI phone agent that speaks French',
    status: 'Demo',
    line: '52 of 60 calls passed on its evaluation set.',
    text: [
      'It takes restaurant reservations in French. It says it is an AI in its first sentence, reads the booking back, and staff approve by text.',
      'Live models passed 52 of a 60-call evaluation set at a median 1.3 seconds a turn. A live phone demo took ten real calls in French. It has no customers.',
    ],
  },
  {
    name: 'Mac tools that run on the device',
    status: 'In daily use',
    line: 'Dictation I have used every day since July 2026.',
    text: [
      'Push-to-talk dictation, with 74 tests. A meeting transcriber that separates speakers: 90 to 95% accurate in normal rooms, 64 to 90% in a glass-walled one. Read-aloud. A clipboard manager in native Swift. An image converter.',
      'The speech models are other people’s. The apps around them are mine.',
    ],
  },
  {
    name: 'A marathon training app',
    status: 'Personal',
    line: 'A 28-week plan that adapts to Apple Watch data.',
    stack: 'Python, a local model.',
    text: [
      'It reads Apple Watch data and adapts a 28-week plan. A local model answers questions through tool calls without seeing the database. 8,100 lines of Python, 170 tests.',
    ],
  },
  {
    name: 'A home server',
    status: 'Personal',
    line: 'My only development machine. Three backup copies, all restore-tested.',
    text: [
      'I reach it over a private network. Nightly encrypted backups keep three copies. Two of them are pulled by other machines, so the server can’t alter them. All three are restore-tested.',
      'It also runs a local LLM server: a 35B model at about 53 tokens a second on a 12 GB laptop GPU.',
    ],
  },
  {
    name: 'Family apps',
    status: 'Personal',
    line: 'A meal planner and a French phrase trainer.',
    text: ['A meal planner and a French phrase trainer, for my family.'],
  },
];

export const smallProjects = [
  {
    name: 'codscope.com',
    href: 'https://codscope.com',
    text: 'A gaming blog I moved from WordPress to a static site in a day.',
  },
];

/* ------------------------------------------------------------------ */
/* The path. Only the dates in the brief; undated steps stay undated. */

export const path = [
  { what: 'Chemistry', detail: 'B.Sc., Toronto Metropolitan University', when: '2009 to 2014' },
  { what: 'Chemical technician' },
  { what: 'Truck mechanic', detail: 'Licensed' },
  { what: 'Developer', detail: 'Self-taught' },
  {
    what: 'Technical lead',
    detail: 'DK Services. I built a fleet-maintenance work-order web app in Next.js, React, Prisma and MySQL.',
    when: '2018 to 2024',
  },
  { what: 'Freelance web developer', when: '2023 to 2024' },
  { what: 'Head of Web', detail: 'Squirro, Zurich', when: 'Since 2024' },
];

/* ------------------------------------------------------------------ */
/* How I work */

export const method = [
  { step: 'Spec', text: 'I write it.' },
  { step: 'Architecture', text: 'I decide it.' },
  { step: 'Build', text: 'AI agents write most of the code, under my direction.' },
  {
    step: 'Gates',
    text: 'Tests. A CI check that opens every page before a release. Evaluation sets for anything a model decides.',
  },
  { step: 'Apply', text: 'The AI proposes. A person applies.' },
];

export const evidence = [
  {
    value: '217',
    text: 'pull requests in ten weeks on my own platform. Every one went through the gate.',
  },
  {
    value: '106',
    text: 'plain-language release notes in six weeks, so a non-technical partner could follow every change.',
  },
  {
    value: '37 min',
    text: 'of outage on one project. Then I added the check that would have caught it.',
  },
  {
    value: '21',
    text: 'custom Claude Code skills at Squirro, plus a nine-role AI web team with approval gates.',
  },
];

/* ------------------------------------------------------------------ */
/* CV */

export const skills = {
  core: [
    'HubSpot CMS',
    'JavaScript',
    'TypeScript',
    'HTML and CSS',
    'React',
    'Next.js',
    'Astro',
    'Postgres and SQL',
    'Multi-tenant architecture',
    'CI release gates',
    'Claude Code (skills, hooks, subagents)',
    'Multi-agent workflow design',
    'LLM evaluation sets',
    'Claude and OpenAI APIs',
    'Core Web Vitals and Lighthouse',
    'Structured data',
    'Answer-engine optimisation',
    'WCAG and axe-core',
    'Playwright',
    'Interactive product demos',
    'Design systems',
    'Prototyping',
    'Website go-to-market for a product launch',
    'Competitive benchmarking',
  ],
  also: [
    'Tailwind',
    'React Native and Expo',
    'Supabase',
    'Stripe Connect',
    'Twilio voice and SMS',
    'Python and FastAPI',
    'Swift',
    'Chrome extensions',
    'MCP servers with OAuth 2.1',
    'Voice agents',
    'Local LLMs with Ollama',
    'WebGL shaders',
    'Remotion',
    'Linux and Tailscale',
  ],
};

export const languages = [
  { name: 'English', level: 'Native' },
  { name: 'Arabic', level: 'Native' },
  { name: 'French', level: 'Working level. I have shipped French-language sites and a phone agent that speaks French.' },
];

export const blogCategories = [
  'AI & Work',
  'Focus & Discipline',
  'Culture & Place',
  'Clarity & Communication',
] as const;
