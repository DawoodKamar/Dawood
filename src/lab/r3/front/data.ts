// Front page content. Every fact and number comes from lab/BRIEF.md; keep them here so they're checked in one place.
import { SITE } from '../shared/experiences';

export const TITLE = 'Website & Product-Led Growth Lead';

const shot = (n: string) => ({
  src: `${SITE}/front/shots/${n}-1100.webp`,
  srcset: `${SITE}/front/shots/${n}-1100.webp 1100w, ${SITE}/front/shots/${n}-2000.webp 2000w`,
});

// ---------------------------------------------------------------- results
export const CONVERSION = {
  from: '0.6', to: '5.1',
  caption: 'Page views that became a form submission on squirro.com, Q2 2024 to Q3 2025.',
  // x is time in years, so the gaps between readings are true
  points: [
    { q: 'Q2 2024', t: 2024.375, v: 0.6 },
    { q: 'Q1 2025', t: 2025.125, v: 2.4 },
    { q: 'Q3 2025', t: 2025.625, v: 5.1 },
  ],
};

export const PROOFS = [
  { pre: 'about', fig: '590', cap: 'live pages on squirro.com that I run' },
  { fig: '16', to: '0', cap: 'critical accessibility errors on launch pages' },
  { pre: 'about', fig: '20', cap: 'AI-agent skills I set up, including a weekly audit of about 220 pages' },
];

// ---------------------------------------------------------------- selected work
export const WORK = [
  {
    id: 'neo',
    name: 'The Squirro Neo launch',
    text: '33 pages rebuilt in four release blocks over five weeks, each checked against a 38-page prototype to within 2px. Zero broken links at launch.',
    href: 'https://www.squirro.com/neo', link: 'squirro.com/neo',
    img: shot('neo'), w: 2880, h: 1480,
    alt: 'The Squirro Neo product page on squirro.com',
  },
  {
    id: 'demo',
    name: 'The Squirro Demo Center',
    text: '19 guided demos moved onto one shared tour system, so one fix ships to every demo.',
    href: 'https://www.squirro.com/demo-center', link: 'squirro.com/demo-center',
    img: shot('demo'), w: 2000, h: 1056,
    alt: 'The Squirro Demo Center: a sidebar of products, industries and teams, the Squirro Neo tour, and three guided demos',
  },
];

// ---------------------------------------------------------------- the path
// The spine: one time axis from 2009 to now, edge to edge. Rows run oldest first, so the page walks forward
// in time to today; every chapter starts at its true year, and overlaps read as overlaps.
export const AXIS = { from: 2009, to: 2027, ticks: [2009, 2012, 2015, 2018, 2021, 2024] };

export type Span = { from: number; to: number; label?: string; open?: boolean; shift?: boolean };
export type PathRow = {
  id: string;
  years: string;
  name: string;
  org?: string;
  text: string;
  spans: Span[];
  door?: 'chemistry' | 'hazmat' | 'workshop';
};

export const PATH: PathRow[] = [
  {
    id: 'row-chemistry',
    years: '2009–2014',
    name: 'B.Sc. in Chemistry',
    org: 'Toronto Metropolitan University',
    text: '',
    spans: [{ from: 2009.67, to: 2014.4 }],
    door: 'chemistry',
  },
  {
    id: 'row-hazmat',
    years: '2015–2018',
    name: 'Environmental field work',
    text: 'Emissions data, then hazardous waste across Ontario.',
    spans: [{ from: 2015.75, to: 2016.05 }, { from: 2016.67, to: 2018.7 }],
    door: 'hazmat',
  },
  {
    id: 'row-workshop',
    years: '2018–2023',
    name: 'DK Services',
    org: 'my own business',
    text: 'Mobile repair on 18-wheelers from my own van, then a work-order app for other mechanics.',
    spans: [{ from: 2018.0, to: 2024.0, shift: true }],
    door: 'workshop',
  },
  {
    id: 'row-freelance',
    years: '2023–2024',
    name: 'Freelance web developer',
    text: 'Websites for a truck repair shop and a gaming community.',
    spans: [{ from: 2023.0, to: 2024.37 }],
  },
  {
    id: 'row-squirro',
    years: '2024–now',
    name: 'Squirro',
    org: 'an enterprise AI company',
    text: 'I joined in May 2024 to lead the overhaul of squirro.com.',
    spans: [{ from: 2024.37, to: 2026.95, open: true }],
  },
];

// ---------------------------------------------------------------- method
// Six short lines. The sub-facts from his own projects stay off the front page until he clears showing outside work.
export const STEPS = [
  { n: '1', t: 'I write the spec.', mine: true },
  { n: '2', t: 'I decide the architecture.', mine: true },
  { n: '3', t: 'Tests.' },
  { n: '4', t: 'A CI check that opens every page before a release.' },
  { n: '5', t: 'Evaluation sets for anything a model decides.' },
  { n: '6', t: 'A person applies what the AI proposes.' },
];
