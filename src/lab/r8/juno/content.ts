// Every fact here comes from lab/BRIEF.md. Counts for the site map come from squirro.com's public sitemap (fetched 14 Dec 2026).
import { getCollection, render } from 'astro:content';

export const BASE = '/lab/r8/juno/v1';
export const IMG = '/lab/r8/juno/img';
export const TITLE = 'Website & Product-Led Growth Lead at Squirro';

export const LINKS = {
  cv: '/lab/r3/cv/',
  thoughts: '/lab/r3/thoughts/',
  versions: '/lab/versions/',
  linkedin: 'https://linkedin.com/in/dawood-kamar',
  squirro: 'https://www.squirro.com',
  demoCenter: 'https://www.squirro.com/demo-center',
  photo: 'https://commons.wikimedia.org/wiki/File:20220811_Zurich_092.jpg',
  rooms: { chemistry: '/lab/r3/chemistry/', hazmat: '/lab/r3/hazmat/', workshop: '/lab/r3/workshop/' },
};

// ---------- pen notes ----------
export type Note = { id: string; fig: string; text: string; link?: { href: string; label: string } };

export const HATS: Note[] = [
  { id: 'hat-marketing', fig: 'what we say', text: 'Positioning, messaging and campaigns. I wrote the web go-to-market strategy for the Squirro Neo launch.' },
  { id: 'hat-sales', fig: 'try, then talk', text: 'I work closely with sales. The Demo Center is where buyers try the product before they talk to them.' },
  { id: 'hat-enablement', fig: 'a demo per meeting', text: 'A seller describes a prospect meeting. An AI skill I built turns that description into a tailored, clickable demo.' },
  { id: 'hat-product', fig: '1 click', text: 'I take part in product decisions and direction, including the product-led growth product. Colleagues file Jira tickets through a Chrome extension I built: one click, with a fix prompt an AI agent can act on.' },
];

export const METHOD: Note[] = [
  { id: 'm-roles', fig: '9 roles', text: 'A nine-role AI web team workflow, with approval gates.' },
  { id: 'm-pages', fig: 'every page', text: 'On the Squirro Neo launch each page was staged, audited and compared with the prototype to within 2px. Zero broken links at launch.' },
  { id: 'm-ships', fig: 'by hand', text: 'The agents check a change on the live page. They do not push it. Deploys stay manual.' },
  { id: 'm-skills', fig: '≈ 20 skills', text: 'Project instructions, about 20 reusable skills, and connections to HubSpot, Figma and Jira.' },
  { id: 'm-outage', fig: '37 min', text: 'On an independent project. The same project has 106 plain-language release notes from six weeks, written so a non-technical partner could follow every change.' },
  { id: 'm-audit', fig: '220 a week', text: 'A weekly site-health audit. An audit-and-fix loop took the launch pages from 16 critical accessibility errors to 0.' },
];

export const PATH: Note[] = [
  { id: 'p-chem', fig: '2009 to 2014', text: 'B.Sc. in Chemistry, Toronto Metropolitan University.', link: { href: LINKS.rooms.chemistry, label: 'Open the chemistry room' } },
  { id: 'p-haz', fig: '2015 to 2018', text: 'Ash sampling and spill response at an energy-from-waste plant, then packing, transporting and documenting hazardous waste across Ontario.', link: { href: LINKS.rooms.hazmat, label: 'Open the hazardous-waste room' } },
  { id: 'p-shop', fig: '2018 to 2024', text: 'Mostly trucks from 2018 to 2020: a licensed mechanic on 18-wheelers with my own service van. Mostly software from 2020 to 2024: the work-order app, rolled out to other mechanics.', link: { href: LINKS.rooms.workshop, label: 'Open the workshop' } },
];

// ---------- the site map ----------
export type Group = { id: string; name: string; count: number; shot: string; alt: string; say: string };
export const GROUPS: Group[] = [
  { id: 'product', name: 'Product, guides and company', count: 102, shot: 'sq-home', alt: 'The squirro.com homepage', say: 'The homepage, Neo, the Demo Center, the guides, the page where you book a demo. The homepage went from 13,080px to 8,309px with no claims lost.' },
  { id: 'blog', name: 'Blog', count: 183, shot: 'sq-blog', alt: 'The Squirro blog index', say: 'A lighter template system took the blog on phones from a performance score of 58 to 92, and its largest paint from 6.0 seconds to 2.7.' },
  { id: 'podcast', name: 'Podcast', count: 77, shot: 'sq-podcast', alt: 'The Squirro podcast index', say: '76 episode pages and their index.' },
  { id: 'news', name: 'News and events', count: 74, shot: 'sq-news', alt: 'The Squirro news and events index', say: '73 news and event pages and their index.' },
  { id: 'agents', name: 'Agent catalog', count: 33, shot: 'sq-agents', alt: 'The Squirro agent catalog', say: 'After auditing how AI answer engines read the site, I rewrote the 14 agent pages as direct answers, with schema for each agent.' },
  { id: 'solutions', name: 'Solutions and industries', count: 27, shot: 'sq-solutions', alt: 'A Squirro solutions page', say: '19 solution pages, 7 industry pages and an index.' },
  { id: 'unlisted', name: 'Resources and landing pages', count: 94, shot: 'sq-resources', alt: 'A Squirro resource page', say: 'Resources, campaign landing pages and the rest of the site.' },
];
export const TOTAL = GROUPS.reduce((n, g) => n + g.count, 0); // 590
export const RELAUNCHED = 33;

// ---------- the guided demo (real captures and real step text from squirro.com/demo-center) ----------
// Rects are CSS px in the 1120×700 capture: [x, y, w, h].
export type Step = { frame: number; label: string; title: string; text: string; box: number[]; ring?: number[]; go: number[]; goLabel: string };
export const DEMO: Step[] = [
  { frame: 0, label: 'Guided demo, about 5 minutes', title: 'Squirro Neo for any team', text: 'You’re Mia, a project manager just back from a week off. Neo, Squirro’s work assistant, catches you up from your documents, Jira and calendar, and shows where every answer came from.', box: [336, 108, 448, 484], go: [620, 528, 134, 35], goLabel: 'Start the tour' },
  { frame: 1, label: 'Step 1 of 6', title: 'Ask Neo about your work', text: 'It’s Monday and you were out last week. Click the message box and a catch-up question types itself. Then press send.', box: [600, 376, 288, 258], ring: [397, 279, 694, 36], go: [809, 580, 56, 32], goLabel: 'Next' },
  { frame: 4, label: 'Step 3 of 6', title: 'In use for this answer', text: 'Jira and Google Calendar are switched on, so Neo used both for the answer above. Any connector can be turned off for a chat, right here.', box: [688, 211, 288, 232], go: [902, 393, 56, 32], goLabel: 'Next' },
  { frame: 5, label: 'Step 4 of 6', title: 'Neo plans the work', text: 'It searches the project documents, hands the steering notes to a researcher subagent and checks your Jira tickets through a connector. Open the steps to see what it did.', box: [603, 62, 288, 278], ring: [389, 183, 213, 36], go: [817, 290, 56, 32], goLabel: 'Next' },
  { frame: 6, label: 'Step 5 of 6', title: 'Every claim links to its source', text: 'The numbers point to the passages the answer came from. Click footnote 1.', box: [100, 119, 288, 238], ring: [555, 48, 24, 24], go: [314, 307, 56, 32], goLabel: 'Next' },
  { frame: 7, label: 'Step 6 of 6', title: 'The exact passage, not just the file', text: 'Neo opens the source at the sentence it relied on, so checking a date takes seconds.', box: [405, 221, 288, 276], go: [615, 407, 60, 32], goLabel: 'Done' },
];

// zoom and focus for a step: phone zooms to the tooltip, desktop keeps more of the screen
export function view(step: Step, phone: boolean) {
  const [bx, by, bw, bh] = step.box;
  const W = 1120, H = 700;
  const frameAspect = phone ? 1.12 : 1.6; // frame width / height
  const z = phone ? Math.min(3.3, Math.max(1.4, Math.min(W / (bw + 60), W / ((bh + 44) * frameAspect)))) : Math.min(1.7, Math.max(1.15, W / (bw + 420)));
  const visW = W / z, visH = visW / frameAspect;
  let cx = bx + bw / 2, cy = by + bh / 2;
  if (!phone && step.ring) { cx = (cx * 2 + step.ring[0] + step.ring[2] / 2) / 3; cy = (cy * 2 + step.ring[1] + step.ring[3] / 2) / 3; }
  if (phone && bh > visH) cy = by + bh - visH / 2 + 8; // keep the button in view
  cx = Math.min(W - visW / 2, Math.max(visW / 2, cx));
  cy = visH >= H ? H / 2 : Math.min(H - visH / 2, Math.max(visH / 2, cy));
  return { z: +z.toFixed(3), fx: +(cx / W).toFixed(4), fy: +(cy / H).toFixed(4) };
}

// ---------- night ----------
export const STOPS = [
  { id: 'running', light: 'Running', short: 'Running' },
  { id: 'server', light: 'Home server', short: 'Server' },
  { id: 'mac', light: 'Mac apps', short: 'Mac' },
  { id: 'platform', light: 'Platform', short: 'Platform' },
  { id: 'phone', light: 'Phone agent', short: 'Phone' },
  { id: 'sites', light: 'Freelance sites', short: 'Sites' },
];

export const SITES = [
  { id: 'musubi', name: 'Musubi', url: 'https://musubirestaurant.com', host: 'musubirestaurant.com', alt: 'The Musubi restaurant website', say: 'A bilingual French and English site for a two-location Montréal restaurant, with reservation and catering forms. The photos and illustrations are by others.' },
  { id: 'scg', name: 'SCG', url: 'https://scggroupllc.com', host: 'scggroupllc.com', alt: 'The SCG group website', say: 'Built from an outside designer’s Figma handover. I cut the first visit to the homepage from 11.6 MB to 0.8 MB and rebuilt a Figma water effect as a 2 KB WebGL shader.' },
  { id: 'sky', name: 'Sky Group', url: 'https://skygroupofcompanies.ca', host: 'skygroupofcompanies.ca', alt: 'The Sky Group of Companies website', say: 'Seven company websites merged into one site of about 50 pages, with an outside designer. Sky and SCG are one group.' },
];

// ---------- writing ----------
export type Post = { id: string; title: string; description: string; date: Date; draft: boolean; minutes?: string; href?: string };
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('blog');
  const sorted = all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return Promise.all(
    sorted.map(async (p) => {
      const { remarkPluginFrontmatter } = await render(p);
      const linkable = !p.data.draft || import.meta.env.DEV;
      return {
        id: p.id,
        title: p.data.title,
        description: p.data.description,
        date: p.data.date,
        draft: p.data.draft,
        minutes: remarkPluginFrontmatter?.minutesRead as string | undefined,
        href: linkable ? `${LINKS.thoughts}${p.id}/` : undefined,
      };
    }),
  );
}
export const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
