// The three experiences behind the front page. One registry, so the front page rows,
// the Back control, the rooms and the "Next experience" door all agree.
// Server-side only (Astro frontmatter): it checks the disk for each room's own glimpse.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const SITE = '';
/** Where the rooms' pictures, fonts and door glimpses live */
export const ASSETS = '/assets/rooms';
/** The front page a room's Back control returns to when the visitor didn't come through a door (a shared link, a
 *  reload). After a door, chrome.js sends Back to the front page the visitor actually left from. */
export const FRONT = '/';

/** The first of these public paths that exists on disk, else the last one */
const firstOf = (...paths: string[]) => {
  for (const p of paths) {
    try { if (existsSync(join(process.cwd(), 'public', p))) return p; } catch { /* not on a disk */ }
  }
  return paths[paths.length - 1];
};

export type Experience = {
  id: 'chemistry' | 'hazmat' | 'workshop';
  /** Short name used in "Next experience: …" and the door label */
  name: string;
  /** The chapter as it reads on the career path */
  role: string;
  /** Years of the front-page row, set with an en dash */
  years: string;
  /** Years the room itself covers (its stamp and the "Next experience" door), set with an en dash */
  roomYears: string;
  /** Length of the piece. Every room reads it from here; the front page door says it too */
  length: string;
  href: string;
  /** id of the row on the front page that holds this door */
  row: string;
  /** Background of the door overlay: the colour of the room's arrival screen */
  ground: string;
  /** Text colour on that ground */
  ink: string;
  /** Glimpse image (3:4) on the front page, also used by the door overlay */
  glimpse: string;
  /** Colour temperature the door starts turning to before the page has loaded. The experience's own `arrival` wins once it is in. */
  tone: 'warm' | 'cold' | 'faded';
  /** Kept for older front pages' markup (data-door-through). The tear no longer reads it. */
  through?: boolean;
};

const hazmatGlimpse = firstOf(`${ASSETS}/field-work/glimpse.webp`, `${ASSETS}/shared/doors/hazmat-placard.webp`);
const workshopGlimpse = firstOf(`${ASSETS}/workshop/glimpse.webp`);

export const EXPERIENCES: Experience[] = [
  {
    id: 'chemistry',
    name: 'Chemistry',
    role: 'B.Sc. in Chemistry, Toronto Metropolitan University',
    years: '2009–2014',
    roomYears: '2009–2014',
    length: 'about 75 seconds',
    href: `${SITE}/chemistry/`,
    row: 'earlier',
    ground: '#EEF2F1',
    ink: '#1C1233',
    glimpse: `${ASSETS}/shared/doors/chemistry.webp`,
    tone: 'faded',
  },
  {
    id: 'hazmat',
    name: 'Hazardous waste',
    role: 'Environmental and chemical field work',
    years: '2015–2018',
    roomYears: '2016–2018',
    length: 'about a minute',
    href: '/field-work/',
    row: 'earlier',
    ground: '#FF6A00',
    ink: '#000000',
    glimpse: hazmatGlimpse,
    tone: 'warm',
  },
  {
    id: 'workshop',
    name: 'The truck workshop',
    role: 'Licensed truck and trailer mechanic',
    years: '2018–2020',
    roomYears: '2018–2020',
    length: 'about a minute',
    href: `${SITE}/workshop/`,
    row: 'earlier',
    ground: '#0B0F14',
    ink: '#F1F2EE',
    glimpse: workshopGlimpse,
    tone: 'cold',
    through: true,
  },
];

export const experience = (id: string) => EXPERIENCES.find((e) => e.id === id);

/** The next experience in career order, wrapping round */
export const nextExperience = (id: string) => {
  const i = EXPERIENCES.findIndex((e) => e.id === id);
  return EXPERIENCES[(i + 1) % EXPERIENCES.length];
};
