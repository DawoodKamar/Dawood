// Every fact and number on the site comes from lab/BRIEF.md. Keep them here so they are checked in one place.
export const BASE = '/lab/r2/oscar';
export const TITLE = 'Website & Product-Led Growth Lead';

const shot = (n: string) => ({
  src: `${BASE}/shots/${n}-1100.webp`,
  srcset: `${BASE}/shots/${n}-1100.webp 1100w, ${BASE}/shots/${n}-2000.webp 2000w`,
});

export type Row = {
  id: string;
  in: string;
  out: string;
  above: string;
  below: string;
  meta: string;
  credit?: string;
  href: string;
  link: string;
  img: { src: string; srcset: string };
  w: number;
  h: number;
  alt: string;
};

// Six reactions. "in" goes in thin, "out" comes out heavy, the conditions sit on the arrow.
export const ROWS: Row[] = [
  {
    id: 'neo',
    in: '38-page prototype', out: '33 live pages',
    above: '79 review rounds', below: 'each page within 2px of the prototype',
    meta: 'The website side of the Squirro Neo launch: four release blocks in five weeks, 2026. Zero broken links at launch.',
    href: 'https://www.squirro.com/neo', link: 'squirro.com/neo',
    img: shot('neo'), w: 2880, h: 1480,
    alt: 'The Squirro Neo product page on squirro.com',
  },
  {
    id: 'home',
    in: '13,080 px', out: '8,309 px',
    above: 'no claims lost', below: 'the squirro.com homepage',
    meta: 'A shorter homepage that still says everything it used to.',
    href: 'https://www.squirro.com', link: 'squirro.com',
    img: shot('home'), w: 2880, h: 1600,
    alt: 'The squirro.com homepage',
  },
  {
    id: 'demo',
    in: '19 demos', out: '1 tour system',
    above: 'one fix ships to every demo', below: 'React and TypeScript',
    meta: 'The Squirro Demo Center: guided product demos on sample data.',
    href: 'https://www.squirro.com/demo-center', link: 'squirro.com/demo-center',
    img: shot('demo'), w: 2880, h: 1600,
    alt: 'The Squirro Demo Center',
  },
  {
    id: 'scg',
    in: '11.6 MB', out: '0.8 MB',
    above: 'first visit to the homepage', below: 'a Figma water effect rebuilt as a 2 KB shader',
    meta: 'scggroupllc.com, live August 2026.',
    credit: 'Built from an outside designer’s Figma.',
    href: 'https://scggroupllc.com', link: 'scggroupllc.com',
    img: shot('scg'), w: 2880, h: 1600,
    alt: 'The scggroupllc.com homepage',
  },
  {
    id: 'sky',
    in: '7 websites', out: '1 website',
    above: 'merged', below: 'about 50 pages',
    meta: 'skygroupofcompanies.ca, live October 2026.',
    credit: 'With an outside designer.',
    href: 'https://skygroupofcompanies.ca', link: 'skygroupofcompanies.ca',
    img: shot('sky'), w: 2880, h: 1480,
    alt: 'The skygroupofcompanies.ca homepage',
  },
  {
    id: 'musubi',
    in: 'a brief', out: 'a bilingual site',
    above: 'four weeks', below: 'French and English, reservation and catering forms',
    meta: 'musubirestaurant.com, for a restaurant with two locations in Montréal.',
    credit: 'Photos and illustrations by others.',
    href: 'https://musubirestaurant.com', link: 'musubirestaurant.com',
    img: shot('musubi'), w: 2880, h: 1600,
    alt: 'The musubirestaurant.com homepage',
  },
];

export type Chapter = {
  id: string;
  verb: string;
  then: string;
  now: string;
  pre?: string;
  num: string;
  cap: string;
  scene: string;
};

// Same verbs, different load: one verb from the field, one number from today.
export const CHAPTERS: Chapter[] = [
  {
    id: 'sample', verb: 'Sample',
    then: 'Ash samples and emissions data at an energy-from-waste plant.',
    now: 'Evaluation sets for anything a model decides. My French phone agent passed 52 of a 60-call set, at a median 1.3 s a turn.',
    num: '52 of 60', cap: 'That is the number I use.',
    scene: 'scene-sample',
  },
  {
    id: 'inspect', verb: 'Inspect',
    then: 'Site safety inspections while handling hazardous waste.',
    now: 'An audit-and-fix loop on squirro.com launch pages, and a weekly audit of about 220 pages.',
    num: '16 → 0', cap: 'critical accessibility errors',
    scene: 'scene-inspect',
  },
  {
    id: 'document', verb: 'Document',
    then: 'Hazardous waste, packed, transported and documented for recycling across Ontario.',
    now: 'On one independent project I wrote plain-language release notes so a non-technical partner could follow every change.',
    num: '106', cap: 'release notes in six weeks',
    scene: 'scene-document',
  },
  {
    id: 'respond', verb: 'Respond',
    then: 'Spill response, in both field jobs.',
    now: 'After a 37-minute outage I added the check that would have caught it.',
    num: '37 min', cap: 'one outage, one new check',
    scene: 'scene-respond',
  },
  {
    id: 'fix', verb: 'Fix',
    then: 'Licensed truck mechanic.',
    now: 'A lighter template system for the Squirro blog. Its Largest Contentful Paint went from 6.0 s to 2.7 s.',
    num: '58 → 92', cap: 'mobile performance score',
    scene: 'scene-fix',
  },
  {
    id: 'today', verb: 'Today',
    then: 'All five verbs, at one desk.',
    now: 'I run squirro.com end to end: the pages, the product demos and the Demo Center, search visibility and the design system.',
    pre: 'about', num: '590', cap: 'live pages',
    scene: 'scene-desk',
  },
];

export const READINGS = [
  { q: 'Q2 2024', v: '0.6', note: 'the quarter I joined' },
  { q: 'Q1 2025', v: '2.4', note: 'after my first year' },
  { q: 'Q3 2025', v: '5.1', note: 'about eight times where it started' },
];

export const GATES = [
  { n: '3', t: 'Tests.', fact: 'On a platform I built and run, passing tests grew from 707 to 1,628 in four weeks.' },
  { n: '4', t: 'A CI check that opens every page before a release.', fact: '217 pull requests went through it in ten weeks.' },
  { n: '5', t: 'Evaluation sets for anything a model decides.', fact: 'The French phone agent is measured against a 60-call set.' },
];
