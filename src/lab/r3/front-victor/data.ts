// Victor Pass 3: positioning from lab/r3/RESEARCH-hiring.md ("an engineer who owns a business metric"),
// strictly <= 240 words in <main>, zero thin AI-visibility claim.
import { SITE } from '../shared/experiences';

export const ROUTE = `${SITE}/front/victor`;
export const TITLE = 'Website & Product-Led Growth Lead';

const shot = (n: string) => ({
  src: `${SITE}/front/shots/${n}-1100.webp`,
  srcset: `${SITE}/front/shots/${n}-1100.webp 1100w, ${SITE}/front/shots/${n}-2000.webp 2000w`,
});

export const BENCH_MODES = [
  { id: 'conversion', label: 'Conversion' },
  { id: 'speed', label: 'Speed' },
  { id: 'weight', label: 'Weight' },
  { id: 'quality', label: 'Quality' },
] as const;

export const SQUIRRO_PLATES = [
  {
    id: 'neo',
    name: 'Neo launch engineering',
    note: '33 pages, 5 weeks, 0 broken links.',
    href: 'https://www.squirro.com/neo',
    link: 'squirro.com/neo',
    img: shot('neo'),
    w: 2880,
    h: 1480,
    alt: 'The Squirro Neo product page on squirro.com',
  },
  {
    id: 'demo',
    name: 'Demo Center & AI chat',
    note: '19 demos on 1 tour, streaming chat.',
    href: 'https://www.squirro.com/demo-center',
    link: 'squirro.com/demo-center',
    img: shot('demo'),
    w: 2000,
    h: 1056,
    alt: 'The Squirro Demo Center with guided product tours',
  },
];

export type LedgerRow = {
  id: string;
  name: string;
  spec: string;
  metric: string;
  viz: 'growth' | 'cadence' | 'evals' | 'trim';
};

export const LEDGER: LedgerRow[] = [
  {
    id: 'platform',
    name: 'Multi-tenant platform',
    spec: 'Next.js 16, Postgres EU, tests 707→1,628',
    metric: '217 PRs',
    viz: 'growth',
  },
  {
    id: 'speed-a11y',
    name: 'Speed & accessibility',
    spec: 'Mobile 58→92, launch a11y 92→97',
    metric: '16→0 errors',
    viz: 'cadence',
  },
  {
    id: 'voice',
    name: 'French AI phone agent',
    spec: 'Declares AI, SMS approval, 1.3s median',
    metric: '52/60 evals',
    viz: 'evals',
  },
  {
    id: 'builds',
    name: 'Side & freelance',
    spec: '5 Mac tools, 35B GPU (53 tok/s), launched marketplace, scggroupllc.com 2KB shader (outside Figma)',
    metric: '0.8MB',
    viz: 'trim',
  },
];

// Proportional 2009 to now career spine with all three real shared doors.
export const AXIS = { from: 2009, to: 2027, ticks: [2009, 2015, 2018, 2024] };

export type Span = { from: number; to: number; open?: boolean; shift?: boolean };
export type PathRow = {
  id: string;
  years: string;
  name: string;
  note?: string;
  spans: Span[];
  door?: 'chemistry' | 'hazmat' | 'workshop';
};

export const PATH: PathRow[] = [
  {
    id: 'row-chemistry',
    years: '2009–2014',
    name: 'Chemistry',
    spans: [{ from: 2009.67, to: 2014.4 }],
    door: 'chemistry',
  },
  {
    id: 'row-hazmat',
    years: '2015–2018',
    name: 'Hazardous waste',
    spans: [{ from: 2015.75, to: 2016.05 }, { from: 2016.67, to: 2018.7 }],
    door: 'hazmat',
  },
  {
    id: 'row-workshop',
    years: '2018–2023',
    name: 'Trucks & code',
    note: 'First software: work-order app for mechanics and a fleet company.',
    spans: [{ from: 2018.0, to: 2024.0, shift: true }],
    door: 'workshop',
  },
  {
    id: 'row-squirro',
    years: '2024–now',
    name: 'Squirro',
    spans: [{ from: 2024.37, to: 2026.95, open: true }],
  },
];
