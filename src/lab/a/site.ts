// Shared constants and facts for the lab/a site. Every number here comes from lab/BRIEF.md.

export const BASE = "/lab/a";
export const LINKEDIN = "https://linkedin.com/in/dawood-kamar";

export const nav = [
  { href: `${BASE}/cv/`, label: "CV" },
  { href: `${BASE}/thoughts/`, label: "Thoughts" },
  { href: `${BASE}/#contact`, label: "Contact" },
];

// The six steps, in the order he describes them. They sit on the six corners of the hexagon.
export const gates = [
  { short: "Spec", long: "I write the spec." },
  { short: "Architecture", long: "I decide the architecture." },
  { short: "Tests", long: "Tests have to pass." },
  { short: "Page check", long: "A CI check opens every page before a release." },
  { short: "Evaluation sets", long: "Anything a model decides is scored against an evaluation set." },
  { short: "A person applies", long: "The AI proposes. A person applies." },
];

// Before and after, as measured on squirro.com. `scale` is the value used for the bar length.
export const measurements = [
  { what: "Blog performance score on mobile", before: "58", after: "92", b: 58, a: 92, max: 100 },
  { what: "Blog Largest Contentful Paint", before: "6.0 s", after: "2.7 s", b: 6.0, a: 2.7, max: 6.0 },
  { what: "Homepage length, no claims lost", before: "13,080 px", after: "8,309 px", b: 13080, a: 8309, max: 13080 },
  { what: "Critical accessibility errors on launch pages", before: "16", after: "0", b: 16, a: 0, max: 16 },
  { what: "Accessibility score on launch pages", before: "92", after: "97", b: 92, a: 97, max: 100 },
  { what: "Visibility in AI answer engines, one month", before: "8.2%", after: "10.8%", b: 8.2, a: 10.8, max: 10.8 },
];

export const proofLinks = [
  { href: "https://www.squirro.com", label: "squirro.com" },
  { href: "https://www.squirro.com/neo", label: "squirro.com/neo" },
  { href: "https://www.squirro.com/graphite", label: "squirro.com/graphite" },
  { href: "https://www.squirro.com/demo-center", label: "squirro.com/demo-center" },
  { href: "https://www.squirro.com/about", label: "squirro.com/about" },
];

export const skillsCore = [
  "HubSpot CMS", "JavaScript", "TypeScript", "HTML/CSS", "React", "Next.js", "Astro",
  "Postgres and SQL", "Multi-tenant architecture", "CI release gates",
  "Claude Code (skills, hooks, subagents)", "Multi-agent workflow design", "LLM evaluation sets",
  "Claude and OpenAI APIs", "Core Web Vitals and Lighthouse", "Structured data",
  "Answer-engine optimisation", "WCAG and axe-core", "Playwright", "Interactive product demos",
  "Design systems", "Prototyping", "Website go-to-market for a product launch", "Competitive benchmarking",
];

export const skillsAlso = [
  "Tailwind", "React Native and Expo", "Supabase", "Stripe Connect", "Twilio voice and SMS",
  "Python and FastAPI", "Swift", "Chrome extensions", "MCP servers with OAuth 2.1", "Voice agents",
  "Local LLMs with Ollama", "WebGL shaders", "Remotion", "Linux and Tailscale",
];

export const categories = ["AI & Work", "Focus & Discipline", "Culture & Place", "Clarity & Communication"];

export function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
