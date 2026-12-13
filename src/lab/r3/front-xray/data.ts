// xray, "the portal". Every fact and number comes from lab/BRIEF.md (11 Dec) and the Pass 3 list in
// lab/r3/FRONT-BRIEF.md; they live here so they are checked in one place. Budget: 255 words in <main>
// (main.innerText split on whitespace, the contact form's field labels excluded, as lab/r3/FRONT-BRIEF.md counts).
import { SITE } from '../shared/experiences';

export const ROUTE = `${SITE}/front/xray`;
export const ASSETS = `${SITE}/front-xray`;
export const TITLE = 'Website & Product-Led Growth Lead';

// ---------------------------------------------------------------- first proof: the number, and what was built for it
export const CONVERSION = {
  from: '0.6%', to: '5.1%',
  // x is time in years, so the gaps between readings are true
  points: [
    { q: 'Q2 2024', t: 2024.375, v: 0.6, pre: '' },
    { q: 'Q1 2025', t: 2025.125, v: 2.4, pre: '' },
    { q: 'Q3 2025', t: 2025.625, v: 5.1, pre: 'Last public reading:' },
  ],
};

// The levers, pinned by date. Every one is a dated row in lab/r3/research/squirro-wayback/EVIDENCE.md
// (rows 2 and 4, 6, 11, 17, 22), all confirmed as his. `t` is the first capture that shows the change.
// The readings stop at Q3 2025; the later pins sit on the axis with no line above them, because there is no reading.
// The box runs a little past today so the last label has room to hang right like the others; the axis line itself stops at today.
export const AXIS = { from: 2024.3, to: 2026.0, today: 2026.0 };
// On phones the levers are a dated list under the chart, so the readings get the whole width (x in % of the box).
export const PHONE_X = { from: 4, to: 50 };
const LINKS = { site: 'https://www.squirro.com', neo: 'https://www.squirro.com/neo', demos: 'https://www.squirro.com/demo-center' };
export { LINKS };
export const PINS = [
  { d: '06.24', t: 2024.46, text: 'One goal: Book a Demo', low: true },
  { d: '09.24', t: 2024.68, text: 'Form opens in place' },
  { d: '05.25', t: 2025.35, link: 'First interactive tour', href: LINKS.demos, text: '' },
  // the two-step form (02.26) is not pinned: it came after the last reading, so it played no part in the 5.1%
  // the Demo Center (11.26) is not pinned either, for the same reason; the tour pin links to it
];
// Testing is a practice, not one test (Dawood, 11 Dec): no single test and no test result is claimed.
export const TESTED = 'A/B tested throughout: layout, headlines, forms.';
// squirro.com then and now, both approved for show. Never the -blank capture.
export const THEN = { src: `${ASSETS}/evidence/squirro-2024-03.webp`, d: '03.24' };
export const NOW = { src: `${ASSETS}/evidence/squirro-2026-12.webp`, d: 'Today' };

// ---------------------------------------------------------------- second proof: what the agent system produced
// The outage, as a figure, then where a person sits in the line. Hollow steps propose; the solid one applies.
export const OUTAGE = { fig: '37', unit: 'min', text: 'outage on my platform. I added the check that would have caught it: CI opens every page.' };
export const FLOW = ['Spec', 'Agents', 'Gates', 'Person', 'Shipped'];
export const FLOW_PERSON = 3;
export const PRODUCED = [
  { fig: '220', text: 'pages audited weekly by agents' },
];

// ---------------------------------------------------------------- third proof: shipping discipline
// The first pair is squirro.com; the second is his own multi-tenant platform (lab/BRIEF.md), and is labelled so.
export const DELTAS = [
  { from: '58', to: '92', text: 'Mobile performance' },
  { from: '16', to: '0', text: 'Critical accessibility errors' },
];
// 58 to 92 is the squirro.com blog's mobile performance score; 16 to 0 is the launch pages.
export const SITE_LABEL = 'squirro.com';
// the platform, named: multi-tenant, Next.js 16 and Postgres (lab/BRIEF.md)
export const PLATFORM = 'My platform: multi-tenant, Next.js, Postgres';
export const PLATFORM_DELTAS = [
  { to: '217', text: 'PRs through CI' },
  { from: '707', to: '1,628', text: 'Passing tests' },
];

// ---------------------------------------------------------------- the path: three doors, then what came after
export const DOOR_NAMES: Record<string, string> = { chemistry: 'Chemistry', hazmat: 'Hazardous waste', workshop: 'Truck mechanic' };

// After the three rooms the Path reaches today. Freelance started in January 2023 and still runs on the side
// (the 11.6 MB homepage went live in August 2026, built from an outside designer's Figma), so it reads "2023–now".
export const SINCE = 'Shipping software other businesses use since 2018.';
// the portal's rule, said once in plain words (council vote, 12 Dec)
export const PATH_LEAD = 'Three jobs before the web. Each still shows in my work.';
export const ME_CAPTION = 'Before the web: chemistry, hazardous waste, trucks.';
export const FREELANCE = { years: '2023–now', name: 'Freelance', text: "Homepage: 11.6 to 0.8 MB, from a designer's Figma." };
// joined May 2024 to lead the squirro.com overhaul; the current role since November 2026 (lab/BRIEF.md)
export const SQUIRRO = { years: '2024–now', name: 'Squirro', text: 'Joined 05.24 to rebuild the site. Lead since 11.26.' };
// what backs "since 2018": he built the work-order app for his own business, then rolled it out to other
// mechanics; a fleet maintenance company moved onto it too (lab/BRIEF.md, confirmed 11 Dec)
export const WORK_ORDER = 'Built the work-order app a fleet company ran on.';
export const THEN_CAPTION = 'squirro.com, 03.24–today';
// Three side projects, one number each (lab/BRIEF.md, side projects). Never 60 of 60.
export const SIDE = [
  { name: 'French AI phone agent.', text: '52/60 eval calls, 1.3s median.' },
  { name: 'Marketplace app', text: 'sending truck mechanics to drivers. Launched.' },
  { name: '5 on-device Mac tools.', text: '' },
];

// The portrait's past frames: a true place and time each (the same stamps the rooms use)
export const FRAMES = [
  { id: 'chemistry', stamp: 'Chemistry · Toronto, 2009–2014' },
  { id: 'hazmat', stamp: 'Hazardous waste · Ontario, 2016–2018' },
  { id: 'workshop', stamp: 'Truck mechanic · Canada, 2018–2023' },
];

// Where each seam is thin, and which part of the past shows through it (x of the tear, y of the picture, in %)
// The one tear on the page sits above the Path and shows a slice of each of the three rooms, in door order.
export const PATH_SEAM = { x: 50, y: [47, 62, 22] };
