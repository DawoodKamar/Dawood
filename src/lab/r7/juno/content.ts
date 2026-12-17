// Round 7, juno. One set of facts and copy for three versions. Every figure comes from lab/BRIEF.md.
import { LINKS as R6 } from '../../r6/juno/shared';

export { getPosts, fmtDate, versionNumber } from '../../r6/juno/shared';

export const BASE = '/lab/r7/juno';
export const IMG = '/lab/r7/juno/img';
export const TITLE = 'Website & Product-Led Growth Lead at Squirro';
export const NAME_AR = 'داوود قمر';
export const PAGES = 590;

export const LINKS = {
  ...R6,
  musubi: 'https://musubirestaurant.com',
  scg: 'https://scggroupllc.com',
  sky: 'https://skygroupofcompanies.ca',
};

export type Shot = { src: string; alt: string; href?: string; label?: string };
export type Line = {
  id: string;
  /** the skimmable line */
  say: string;
  /** what opens underneath, one string per paragraph (may contain links) */
  more: string[];
  shot?: Shot;
  link?: { href: string; text: string };
};

const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;

/* ------------------------------------------------------------ the day job */
export const WORK: Line[] = [
  {
    id: 'site',
    say: 'I run squirro.com: about 590 live pages.',
    more: [
      'That is the site, the product demos buyers try on their own, search and AI search visibility, and the style guide every new page starts from. I joined in May 2024 to lead the rebuild.',
    ],
    link: { href: LINKS.squirro, text: 'squirro.com' },
  },
  {
    id: 'relaunch',
    say: 'I’m leading a relaunch that is rolling out across the whole site.',
    more: [
      'The first pages went live with the Squirro Neo launch, from 6 November to 9 December 2026, each one compared with the prototype to within 2px. The rest of squirro.com follows by 2027.',
    ],
    link: { href: LINKS.neo, text: 'squirro.com/neo' },
  },
  {
    id: 'demos',
    say: 'Buyers can try the product before they talk to sales.',
    more: [
      'I built the Demo Center in React and TypeScript: guided product demos on sample data. I moved 19 of them onto one shared tour system, so one fix ships to every demo.',
    ],
    shot: { src: 'demo', alt: 'The Squirro Demo Center, with a row of guided demos', href: LINKS.demoCenter, label: 'squirro.com/demo-center' },
  },
  {
    id: 'rate',
    say: 'More of the people who visit now ask for a demo.',
    more: [
      'The share of page views that end in a form submission went from 0.6% in Q2 2024 to 5.1% by Q3 2025. I cut the site to one goal, took the demo form from eight required fields to one email address on its first step, and kept testing.',
    ],
  },
  {
    id: 'team',
    say: 'I work as a one-person web team, with AI agents.',
    more: [
      'I write the spec and decide the architecture. Then I set the gates: tests, a check that opens every page before a release, and a rule that the AI proposes and a person applies.',
    ],
  },
];

// Other results, for a plain sentence where a version wants one.
export const ALSO = 'A lighter template system took the blog’s mobile performance score from 58 to 92, and an audit-and-fix loop took launch pages from 16 critical accessibility errors to 0.';

export const BEFORE: Line = {
  id: 'before',
  say: 'I came to the web through chemistry, hazardous waste and truck repair.',
  more: [
    `I studied chemistry, packed and transported hazardous waste across Ontario, then ran my own mobile repair service for 18‑wheelers and built its work-order app. Each chapter has a room you can step into: ${a(LINKS.rooms.chemistry, 'chemistry')}, ${a(LINKS.rooms.hazmat, 'hazardous waste')} and ${a(LINKS.rooms.workshop, 'the workshop')}.`,
  ],
};

/* ------------------------------------------------------------ after hours */
export const NIGHT_INTRO = {
  // قمر is the Arabic word for moon, and it is how his family name is written.
  name: 'In Arabic my family name is written قمر. It means moon.',
  line: 'So this is the night side: what I build after hours.',
};

export type Site = { id: string; name: string; href: string; domain: string; when: string; say: string; alt: string };
export const SITES: Site[] = [
  {
    id: 'musubi',
    name: 'Musubi',
    href: LINKS.musubi,
    domain: 'musubirestaurant.com',
    when: 'Live 9 November 2026',
    say: 'A French and English site for a two-location Montréal restaurant, with reservation and catering forms. Live four weeks after the brief. Photos and illustrations are by others.',
    alt: 'The Musubi restaurant website, in French',
  },
  {
    id: 'scg',
    name: 'SCG',
    href: LINKS.scg,
    domain: 'scggroupllc.com',
    when: 'Live 25 August 2026',
    say: 'Built from an outside designer’s Figma handover. I cut the homepage’s first visit from 11.6 MB to 0.8 MB and rebuilt a Figma water effect as a 2 KB WebGL shader.',
    alt: 'The SCG website: a glass tower under clouds',
  },
  {
    id: 'sky',
    name: 'Sky Group',
    href: LINKS.sky,
    domain: 'skygroupofcompanies.ca',
    when: 'Live October 2026',
    say: 'Seven company websites merged into one site of about 50 pages. Design by an outside designer. The build and the performance work are mine.',
    alt: 'The Sky Group of Companies website',
  },
];

export const NIGHT: Line[] = [
  {
    id: 'agents',
    say: 'I build AI agents and automations, including for Musubi and Sky Group.',
    more: [
      'One is a phone agent that takes restaurant reservations in French. It says it is an AI in its first sentence, reads the booking back, and staff approve by text.',
    ],
  },
  {
    id: 'platform',
    say: 'I built and run a web platform that hosts many sites at once.',
    more: [
      'Next.js and Postgres, hosted in the EU, with an AI voice receptionist that takes table bookings. 217 pull requests merged in ten weeks, each through a gate that opens every page.',
    ],
  },
  {
    id: 'mac',
    say: 'I make Mac tools that run fully on the device.',
    more: [
      'Push-to-talk dictation I have used every day since July 2026, and a meeting transcriber that tells speakers apart: 90 to 95% accurate in normal rooms. The speech models are other people’s. My work is the apps around them.',
    ],
  },
  {
    id: 'own',
    say: 'And a few things for myself and my family.',
    more: [
      'A marathon training app that reads Apple Watch data and adapts a 28-week plan, a meal planner and a French phrase trainer. And a marketplace app that sent licensed mobile truck mechanics to drivers around Toronto: it launched and was used for a while.',
    ],
  },
];

// The tour of one capture: the Squirro Neo page. x, y, w, h are percentages of the capture.
export type TourStop = { x: number; y: number; w: number; h: number; zoom: [number, number]; name: string; say: string };
export const TOUR: TourStop[] = [
  { x: 0, y: 0, w: 100, h: 100, zoom: [1, 1], name: 'The page', say: 'This is the Squirro Neo page, one of the first pages of the relaunch I am leading. The launch ran from 6 November to 9 December 2026.' },
  { x: 0, y: 0, w: 100, h: 14.5, zoom: [1.7, 1.25], name: 'One goal', say: 'The dark strip carries one campaign at a time: 22 messages since May 2024. Under it, the site has had one goal since 2024: Book a Demo.' },
  { x: 1.5, y: 27, w: 46, h: 68, zoom: [1.9, 1.3], name: 'Try it first', say: 'Since late 2026 the main button opens the Demo Center. No form and no sales call. Buyers try the product on sample data first.' },
  { x: 0, y: 0, w: 100, h: 100, zoom: [1, 1], name: 'One of about 590', say: 'Every launch page got this care: staged, audited and compared with the prototype to within 2px. I run about 590 pages. If you want to talk, the form is next.' },
];

/* ------------------------------------------------------------ the moon */
// Sixteen real frames across one lunation (NASA Scientific Visualization Studio, Dial-A-Moon, public domain).
export const PHASES = [
  'new moon', 'waxing crescent', 'waxing crescent', 'waxing crescent',
  'first quarter', 'waxing gibbous', 'waxing gibbous', 'waxing gibbous',
  'full moon', 'waning gibbous', 'waning gibbous', 'waning gibbous',
  'last quarter', 'waning crescent', 'waning crescent', 'waning crescent',
];
