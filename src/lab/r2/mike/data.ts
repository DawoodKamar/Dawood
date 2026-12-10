// Shared content and face definitions for the Class 9 sketch.
// Every figure here comes from lab/BRIEF.md.

export const BASE = '/lab/r2/mike';

export type Face = {
  id: string;
  kind: 'class9' | 'verb' | 'cv';
  bg: string;
  ink: string;
  word?: string;
  num?: string;
  icon?: 'flask' | 'lens' | 'sheet' | 'drop' | 'wrench';
};

export const COLORS = {
  orange: '#FF6A00',
  black: '#000000',
  stock: '#F1F2EE',
  white: '#FFFFFF',
  red: '#C8102E',
  yellow: '#FFD100',
  green: '#007B5F',
  blue: '#0072CE',
};

export const FACES: Face[] = [
  { id: 'class9', kind: 'class9', bg: '#FFFFFF', ink: '#000000', num: '9' },
  { id: 'sample', kind: 'verb', bg: COLORS.green, ink: '#FFFFFF', word: 'Sample', num: '1', icon: 'flask' },
  { id: 'inspect', kind: 'verb', bg: COLORS.yellow, ink: '#000000', word: 'Inspect', num: '2', icon: 'lens' },
  { id: 'document', kind: 'verb', bg: '#FFFFFF', ink: '#000000', word: 'Document', num: '3', icon: 'sheet' },
  { id: 'respond', kind: 'verb', bg: COLORS.red, ink: '#FFFFFF', word: 'Respond', num: '4', icon: 'drop' },
  { id: 'fix', kind: 'verb', bg: COLORS.blue, ink: '#FFFFFF', word: 'Fix', num: '5', icon: 'wrench' },
  { id: 'cv', kind: 'cv', bg: '#FF6A00', ink: '#000000', word: 'CV', icon: 'sheet' },
];

export const faceIndex = (id: string) => Math.max(0, FACES.findIndex((f) => f.id === id));

export type Verb = {
  face: string;
  verb: string;
  bg: string;
  ink: string;
  a: string;
  aCap: string;
  b: string;
  bCap: string;
  field: string;
  web: string;
};

export const VERBS: Verb[] = [
  {
    face: 'sample',
    verb: 'Sample',
    bg: COLORS.green,
    ink: '#FFFFFF',
    a: '52',
    aCap: 'calls passed',
    b: '60',
    bCap: 'calls in the test set',
    field: 'Ash sampling at an energy-from-waste plant.',
    web: 'Evaluation sets for anything a model decides. On an independent project, a phone agent that takes restaurant bookings in French passed 52 of 60 test calls. I quote the 52.',
  },
  {
    face: 'inspect',
    verb: 'Inspect',
    bg: COLORS.yellow,
    ink: '#000000',
    a: '16',
    aCap: 'critical accessibility errors',
    b: '0',
    bCap: 'after the audit-and-fix loop',
    field: 'Site safety inspections.',
    web: 'A CI check opens every page before a release. A weekly audit covers about 220 pages of squirro.com.',
  },
  {
    face: 'document',
    verb: 'Document',
    bg: COLORS.stock,
    ink: '#000000',
    a: '6',
    aCap: 'weeks',
    b: '106',
    bCap: 'plain-language release notes',
    field: 'Hazardous waste, packed, transported and documented for recycling across Ontario.',
    web: 'On one independent project I wrote 106 release notes in six weeks, so a non-technical partner could follow every change.',
  },
  {
    face: 'respond',
    verb: 'Respond',
    bg: COLORS.red,
    ink: '#FFFFFF',
    a: '37',
    aCap: 'minutes of outage',
    b: '1',
    bCap: 'new check in the release gate',
    field: 'Spill response, in both field jobs.',
    web: 'After a 37-minute outage I added the check that would have caught it.',
  },
  {
    face: 'fix',
    verb: 'Fix',
    bg: COLORS.blue,
    ink: '#FFFFFF',
    a: '0.6',
    aCap: '% conversion when I joined',
    b: '5.1',
    bCap: '% by Q3 2025',
    field: 'Licensed truck mechanic.',
    web: 'squirro.com had a low conversion rate, slow pages and messaging the company had outgrown. I led the redesign and rebuild.',
  },
];

export type Shipment = {
  id: string;
  name: string;
  href: string;
  desc: string;
  measure: string;
  credit?: string;
};

export const SHIPPED: Shipment[] = [
  {
    id: 'squirro',
    name: 'squirro.com',
    href: 'https://www.squirro.com',
    desc: 'The site I run end to end. About 590 live pages, the product demos, search visibility and the design system.',
    measure: '0.6% to 5.1% conversion',
  },
  {
    id: 'neo',
    name: 'Squirro Neo launch',
    href: 'https://www.squirro.com/neo',
    desc: '33 pages rebuilt in four release blocks over five weeks. Each one staged, audited and compared with the prototype to within 2px.',
    measure: '0 broken links at launch',
  },
  {
    id: 'demo',
    name: 'Demo Center',
    href: 'https://www.squirro.com/demo-center',
    desc: 'Guided product demos on sample data, built in React and TypeScript. One fix ships to every demo.',
    measure: '19 demos on 1 tour system',
  },
  {
    id: 'scg',
    name: 'scggroupllc.com',
    href: 'https://scggroupllc.com',
    desc: 'Independent project. Built from an outside designer’s Figma handover. The water effect is a 2 KB WebGL shader.',
    measure: '11.6 MB to 0.8 MB first visit',
    credit: 'Design by an outside designer',
  },
  {
    id: 'sky',
    name: 'skygroupofcompanies.ca',
    href: 'https://skygroupofcompanies.ca',
    desc: 'Independent project. Seven company websites merged into one site of about 50 pages.',
    measure: '7 sites into 1',
    credit: 'An outside designer was involved',
  },
  {
    id: 'musubi',
    name: 'musubirestaurant.com',
    href: 'https://musubirestaurant.com',
    desc: 'Independent project. A French and English site for a two-location Montréal restaurant, with reservation and catering forms.',
    measure: 'Live 4 weeks after the brief',
    credit: 'Photos and illustrations by others',
  },
];

export const GATES = [
  {
    n: '1',
    key: 'tests',
    color: COLORS.red,
    ink: '#FFFFFF',
    title: 'Tests',
    fact: 'On one independent platform, passing tests grew from 707 to 1,628 in four weeks.',
  },
  {
    n: '2',
    key: 'pages',
    color: COLORS.blue,
    ink: '#FFFFFF',
    title: 'A check that opens every page',
    fact: 'It runs in CI before a release. 217 pull requests went through it in ten weeks.',
  },
  {
    n: '3',
    key: 'evals',
    color: COLORS.yellow,
    ink: '#000000',
    title: 'Evaluation sets',
    fact: 'For anything a model decides. The French phone agent scored 52 of 60, and that is the number I use.',
  },
  {
    n: '4',
    key: 'person',
    color: '#FFFFFF',
    ink: '#000000',
    title: 'A person applies',
    fact: 'The AI proposes. A person applies. On squirro.com, deploys stay manual.',
  },
];
