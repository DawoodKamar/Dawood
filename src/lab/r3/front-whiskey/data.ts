// Front page content, "The builder", pass 3. Every fact and number comes from lab/BRIEF.md (updated 11 Dec 2026).
// The whole of <main> has a budget of 240 words, so every string here is counted.

export const HOME = '/lab/r3/front/whiskey';
export const TITLE = 'Website & Product-Led Growth Lead';

// ---------------------------------------------------------------- the hero panel: the first proof
// A recorded stream: one JSON object a line. The browser replays it token by token and draws each element
// while its line is still arriving. The same lines are rendered on the server as the finished state.
export const STREAM = [
  {
    el: 'chart',
    title: 'squirro.com conversion',
    unit: '%',
    x: ['2024-Q2', '2025-Q3'],
    y: [0, 6],
    points: [['2024-Q2', 0.6], ['2025-Q1', 2.4], ['2025-Q3', 5.1]],
    note: '8x',
  },
  { el: 'stat', value: '19→1', label: 'demos, one tour system' },
  { el: 'stat', value: '590', label: 'live pages' },
];

// What moved the number: dated changes to squirro.com, from lab/r3/research/squirro-wayback/EVIDENCE.md
// (Internet Archive captures; all confirmed as his by Dawood, 11 Dec 2026). `m` is months after May 2024, the
// month he started; the axis runs to December 2026. Each date is the first capture that shows the change.
export const TL_MONTHS = 31;
export const TL_LINE: [number, number][] = [[0, 0.6], [9, 2.4], [15, 5.1]]; // Q2 2024, Q1 2025, Q3 2025
export const PINS = [
  { m: 1, date: '2024-06', text: 'One goal, nav-less demo page' },
  { m: 4, date: '2024-09', text: 'Homepage rebuilt, form in place' },
  { m: 11, date: '2025-04', text: 'Proof blocks' },
  { m: 12, date: '2025-05', text: 'Interactive tours' },
  { m: 16, date: '2025-09', text: 'Demo links 4→14' },
  { m: 21, date: '2026-02', text: 'Two-step form' },
  { m: 31, date: '2026-12', text: 'Demo Center leads' },
];
// The campaign bar above the nav: the 22 messages read from the captures, by month after May 2024.
export const BARS = [0, 1.6, 2.1, 3.1, 4.1, 4.5, 4.8, 6, 7, 9.4, 10.6, 11.2, 12.1, 13, 15, 15.4, 17.3, 19, 21.7, 26.5, 30.7, 31];
export const PAIR = {
  before: { src: '/lab/r3/front-whiskey/squirro-home-2024-03.webp', date: '2024-03', alt: 'squirro.com in March 2024, before he joined: two competing buttons in the header, Start for Free and Get a Demo, and a pricing link.' },
  after: { src: '/lab/r3/front-whiskey/squirro-home-2026-12-live.webp', date: '2026-12', alt: 'squirro.com in December 2026: a campaign bar above the navigation, one Book a Demo button, and Explore the Demo Center as the main button.' },
};

// ---------------------------------------------------------------- shipped
// A tile is one figure. `from` draws a before and an after on one scale; `units` draws one square for each thing.
export type Tile = {
  to: number; from?: number; dec?: number; unit?: string; of?: number;
  units?: number; cols?: number; cap: string; link?: { href: string; text: string }; tone?: 'ink' | 'acc';
};

export const AT_WORK: Tile[] = [
  { from: 58, to: 92, cap: 'mobile performance' },
  { from: 16, to: 0, cap: 'critical accessibility errors', tone: 'ink' },
  { to: 33, units: 33, cols: 11, cap: 'Neo launch pages, five weeks, zero broken links', tone: 'acc' },
];

export const ON_MY_OWN: Tile[] = [
  { to: 217, units: 217, cols: 31, cap: 'pull requests through CI', tone: 'ink' },
  { from: 707, to: 1628, cap: 'passing tests' },
  { to: 52, of: 60, units: 60, cols: 20, cap: 'phone-agent evals passed, at a median 1.3 s a turn' },
  { from: 11.6, to: 0.8, dec: 1, unit: 'MB', cap: 'freelance site, first visit. Design by others.' },
];

// ---------------------------------------------------------------- the path
export const DOOR_ROWS = [
  { id: 'row-chemistry', door: 'chemistry' },
  { id: 'row-hazmat', door: 'hazmat' },
  { id: 'row-workshop', door: 'workshop' },
] as const;
