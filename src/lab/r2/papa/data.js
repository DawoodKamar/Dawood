// Content for the home page. Every figure comes from lab/BRIEF.md.
export const BASE = '/lab/r2/papa';

// Resting weights of the hero name, one per letter of "Dawood" then "Kamar".
// A peak where the first drop lands, so the page looks right before any script runs.
export const heroWeights = [150, 150, 160, 220, 420, 720, 640, 330, 190, 150, 150];

export const chapters = [
  {
    id: 'jar',
    verb: 'Sample',
    then: 'Ash, at an energy-from-waste plant.',
    num: '52 of 60',
    now: 'On an independent project, a phone agent takes restaurant bookings in French. Live models passed 52 of a 60-call evaluation set, at a median 1.3 s a turn. That is the number I use.',
    alt: 'Ink drawing of a sample jar of ash with a scoop',
  },
  {
    id: 'hardhat',
    verb: 'Inspect',
    then: 'Site safety, on hazardous waste jobs across Ontario.',
    num: '16 to 0',
    now: 'Critical accessibility errors on Squirro launch pages, after an audit-and-fix loop. A weekly audit now reads about 220 pages.',
    alt: 'Ink drawing of a hard hat and safety glasses',
  },
  {
    id: 'drum',
    verb: 'Document',
    then: 'Hazardous waste, packed, transported and documented for recycling.',
    num: '106',
    now: 'Plain-language release notes in six weeks on one independent project, so a non-technical partner could follow every change.',
    alt: 'Ink drawing of a steel waste drum with a blank label',
  },
  {
    id: 'spill',
    verb: 'Respond',
    then: 'Spills, in both field jobs.',
    num: '37',
    unit: 'min',
    now: 'One outage. Afterwards I added the check that would have caught it.',
    alt: 'Ink drawing of a tipped pail and a contained spill',
  },
  {
    id: 'nut',
    verb: 'Fix',
    then: 'Trucks. I am a licensed truck mechanic.',
    num: '0',
    unit: 'downtime',
    now: 'A fleet maintenance company ran on JotForm. I built the work-order app that replaced it. All its operational data moved across with zero downtime.',
    alt: 'Ink drawing of a truck wheel nut with a torque stripe and a wrench',
  },
  {
    id: 'desk',
    verb: 'Today',
    then: 'The load is a website.',
    num: '590',
    unit: 'live pages',
    now: 'squirro.com, end to end: the product demos, search visibility and the design system. A one-person web team, with AI agents I direct.',
    alt: 'Ink drawing of a laptop and a mug',
  },
];

export const rows = [
  {
    layout: 'lead',
    a: '38-page prototype', b: '33 live pages',
    above: '79 review rounds', below: 'within 2px, zero broken links',
    meta: 'The Squirro Neo launch: four release blocks in five weeks.',
    href: 'https://www.squirro.com/neo', label: 'squirro.com/neo',
    shot: 'neo', alt: 'The Squirro Neo product page',
  },
  {
    layout: 'giant',
    a: '58', b: '92',
    above: 'a lighter template system', below: 'LCP from 6.0 s to 2.7 s',
    meta: 'Mobile performance score of the Squirro blog.',
  },
  {
    layout: 'left',
    a: '19 demos', b: '1 tour system',
    above: 'one fix ships to every demo', below: 'React and TypeScript',
    meta: 'The Squirro Demo Center: guided product demos on sample data.',
    href: 'https://www.squirro.com/demo-center', label: 'squirro.com/demo-center',
    shot: 'demo', alt: 'The Squirro Demo Center',
  },
  {
    layout: 'right',
    a: '11.6 MB', b: '0.8 MB',
    above: 'first visit to the homepage', below: 'a water effect rebuilt as a 2 KB shader',
    meta: 'An independent project.',
    href: 'https://scggroupllc.com', label: 'scggroupllc.com',
    credit: 'Built from an outside designer’s Figma handover.',
    shot: 'scg', alt: 'The SCG Group homepage',
  },
  {
    layout: 'pair',
    a: '7 websites', b: '1 website',
    above: 'about 50 pages', below: 'one group, one site',
    meta: 'An independent project.',
    href: 'https://skygroupofcompanies.ca', label: 'skygroupofcompanies.ca',
    credit: 'Design by an outside designer.',
    shot: 'sky', alt: 'The Sky Group of Companies homepage',
  },
  {
    layout: 'pair pair--b',
    a: 'a brief', b: 'a bilingual site',
    above: 'four weeks', below: 'French and English',
    meta: 'An independent project for a two-location Montréal restaurant, with reservation and catering forms.',
    href: 'https://musubirestaurant.com', label: 'musubirestaurant.com',
    credit: 'Photos and illustrations by others.',
    shot: 'musubi', alt: 'The Musubi restaurant homepage',
  },
];

export const readings = [
  { q: 'Q2 2024', v: '0.6', note: 'the quarter I joined' },
  { q: 'Q1 2025', v: '2.4', note: 'after my first year' },
  { q: 'Q3 2025', v: '5.1', note: 'about eight times where it started' },
];
