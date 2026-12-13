// uniform, pass 3: an engineer who owns a business metric. The builder leads, the number is the proof, the system shows
// how the work ships, and the Path shows he has shipped software other businesses use since 2018.
// Every fact and number comes from lab/BRIEF.md and lab/r3/FRONT-BRIEF.md (11 Dec); keep them here so they're checked
// in one place. Words are budgeted: 240 at most in <main>.
import { SITE } from '../shared/experiences';

export const TITLE = 'Website & Product-Led Growth Lead';

// ---------------------------------------------------------------- hero: the builder, then the number it moves
export const CONVERSION = {
  from: '0.6%', to: '5.1%', label: 'squirro.com conversion',
  // x is time in years, so the gaps between readings are true
  points: [
    { q: 'Q2 2024', t: 2024.375, v: 0.6, label: '0.6%' },
    { q: 'Q1 2025', t: 2025.125, v: 2.4, label: '2.4%' },
    { q: 'Q3 2025', t: 2025.625, v: 5.1, label: '5.1%' },
  ],
};

/** The work behind the 8x, pinned by date on the curve. Every pin is a change he made, dated by the Wayback captures in
 *  lab/r3/research/squirro-wayback/EVIDENCE.md and confirmed by Dawood on 11 Dec (the April 2024 rename predates him and
 *  is left out). `t` is the middle of the capture window, in years; `rows` points at the evidence table. */
export const PINS = [
  // the demo page lost its nav and got the form above the fold; Pricing and the free trial left; "Book a Demo" became the only goal
  { t: 2024.46, date: '2024-06', text: 'One conversion goal', rows: '2, 3, 4' },
  // the redesign: "Talk to an Expert" opens the demo form in a modal, so nobody has to leave the homepage
  { t: 2024.7, date: '2024-09', text: 'Homepage demo form', rows: '6' },
  // a proof-led homepage headline, analysts and customers on the homepage, then the first interactive tour
  { t: 2025.2, date: '2025-03', text: 'Proof and product tours', rows: '9, 10, 11' },
];
/** Testing was continuous and covered layout, pictures, headlines, buttons and forms (Dawood, 11 Dec): a practice, not one test. */
export const AB = 'A/B testing throughout';

/** One before/after: the demo page before he started, and today (no nav; step 1 of 2 asks only for an email). */
export const PAIR = {
  before: { src: `${SITE}/front-uniform/wb-demo-2024-03.webp`, label: 'Demo page, 2024-03', alt: 'The squirro.com demo page in March 2024: full site navigation, two competing calls to action and a long pitch beside the form.' },
  after: { src: `${SITE}/front-uniform/wb-demo-2026-12.webp`, label: 'Today', alt: 'The squirro.com demo page today: no navigation, three lines of proof, and a form whose first step asks only for an email.' },
};

// ---------------------------------------------------------------- the system: three lanes run down five bands
export const LANES = [
  { id: 'a', name: 'Multi-tenant platform' },
  { id: 'b', name: 'French AI phone agent' },
  { id: 'c', name: 'Squirro Neo launch' },
] as const;

/** A check on the gate. `from`/`to` make it count while units cross it; `story` marks the gate a person added. */
export type Check = { label: string; from?: number; to?: number; story?: boolean };

export type Cell =
  | { kind: 'empty' }
  | { kind: 'text'; text: string }
  | { kind: 'checks'; checks: Check[] }
  | { kind: 'eval'; n: number; pass: number; cols: [number, number]; pitch: [number, number]; text: string }
  | { kind: 'person'; text: string }
  | { kind: 'ship'; n: number; cols: [number, number]; pitch: [number, number]; text: string };

export type Band = { id: 'spec' | 'agents' | 'gates' | 'person' | 'ship'; word: string; line?: string; cells: [Cell, Cell, Cell] };

export const BANDS: Band[] = [
  {
    id: 'spec', word: 'Spec', line: 'I write it.',
    cells: [
      { kind: 'text', text: 'Next.js 16, Postgres, EU.' },
      { kind: 'text', text: 'Says it’s an AI.' },
      { kind: 'text', text: 'Launch engineering: 38-page prototype, 79 review rounds.' },
    ],
  },
  {
    id: 'agents', word: 'Agents', line: 'Agents write PRs, answer calls, build pages.',
    cells: [{ kind: 'empty' }, { kind: 'empty' }, { kind: 'empty' }],
  },
  {
    id: 'gates', word: 'Gates', line: 'Tests and evals decide.',
    cells: [
      { kind: 'checks', checks: [{ label: 'typecheck' }, { label: 'lint' }, { label: 'tests', from: 707, to: 1628 }, { label: 'build' }, { label: 'every page opens', story: true }] },
      // which eight fail is for the picture only; the count is the fact
      { kind: 'eval', n: 60, pass: 52, cols: [15, 10], pitch: [12, 9.6], text: 'of 60 eval calls passed.' },
      { kind: 'checks', checks: [{ label: 'staged' }, { label: 'audited' }, { label: 'within 2px' }, { label: 'critical a11y errors', from: 16, to: 0 }] },
    ],
  },
  {
    id: 'person', word: 'Person', line: 'The AI proposes. A person applies.',
    cells: [
      { kind: 'person', text: 'I approve what ships.' },
      { kind: 'person', text: 'Staff approve by text.' },
      { kind: 'person', text: 'Deploys stay manual.' },
    ],
  },
  {
    id: 'ship', word: 'Shipped',
    cells: [
      // 217 = 7 × 31; on a wide screen 14 a row, on a phone 10
      { kind: 'ship', n: 217, cols: [14, 10], pitch: [13, 9.6], text: 'PRs merged in ten weeks' },
      { kind: 'ship', n: 10, cols: [5, 5], pitch: [22, 18], text: 'real calls in French' },
      { kind: 'ship', n: 33, cols: [6, 6], pitch: [22, 15], text: 'pages in five weeks, zero broken links' },
    ],
  },
];

/** The gate story, told under "A person applies." (BRIEF: after a 37-minute outage he added the check that would have caught it). */
export const STORY = 'After a 37-minute outage I added the check that would have caught it: every page opens.';

/** How each lane's units look and move. `fail` lists the eval calls that stop at the gate. */
export const FLOW = {
  // size and gap in px [wide, phone]; v in px per ms; h is the headway in ms (moving units keep v × h more room);
  // every: ms between two units leaving the spec; wip: how many may be in flight while a step ahead is still closed
  a: { n: 217, size: [7, 5], gap: [2.5, 2], v: 1.1, h: 3, every: 40, wip: 30 },
  b: { n: 60, live: 10, size: [11, 7], gap: [3.5, 2.5], v: 0.8, h: 8, every: 100, wip: 16, fail: [4, 11, 19, 26, 33, 41, 48, 57] },
  c: { n: 33, size: [15, 9], gap: [4.5, 3], v: 0.65, h: 12, every: 150, wip: 10 },
};

// ---------------------------------------------------------------- also shipped: the left column of the Shipped band
export const ALSO = [
  { fig: '58 → 92', text: 'Squirro blog, mobile performance' },
  { fig: '11.6 → 0.8 MB', text: 'Freelance homepage' },
];

// ---------------------------------------------------------------- the path: one more lane, 2009 to now
export type PathRow = { id: string; years: string; name: string; sub?: string; shipping?: boolean; door?: 'chemistry' | 'hazmat' | 'workshop' };

export const PATH_LINE = 'Shipping software other businesses use since 2018.';
export const PATH: PathRow[] = [
  { id: 'row-chemistry', years: '2009–2014', name: 'B.Sc. Chemistry', door: 'chemistry' },
  { id: 'row-hazmat', years: '2015–2018', name: 'Hazardous waste', door: 'hazmat' },
  {
    id: 'row-workshop', years: '2018–2023', name: 'Truck mechanic', door: 'workshop', shipping: true,
    sub: 'First shipped software: a work-order app other mechanics and a fleet company used.',
  },
  { id: 'row-freelance', years: '2023–2024', name: 'Freelance web', shipping: true },
  { id: 'row-squirro', years: '2024–now', name: 'Squirro', shipping: true },
];

export const FACE = `${SITE}/front-uniform/face.webp`;
export const INK = `${SITE}/front-uniform/ink.webp`;
