import { EXPERIENCES } from '../../r3/shared/experiences';

export const ROOT = '/lab/r4/atlas/';
export const TITLE = 'Website & Product-Led Growth Lead at Squirro';
export const SITE = 'https://www.squirro.com';
export const CHAPTERS = [
  {
    key: 'chemistry', name: 'Chemistry', year: '2009', years: EXPERIENCES[0].roomYears,
    role: 'B.Sc. in Chemistry, Toronto Metropolitan University',
    headline: ['One drop', 'changed the', 'answer.'],
    story: 'One drop could turn a whole flask a different colour.',
    kept: 'I still test small changes and measure what happens.',
    portrait: '/lab/r3/front-xray/past-chemistry.webp',
  },
  {
    key: 'hazmat', name: 'Hazardous waste', year: '2016', years: EXPERIENCES[1].roomYears,
    role: 'Chemical field service technician in Ontario',
    headline: ['I moved', 'hazardous', 'waste.'],
    story: 'Every load needed paperwork. Every handover needed a signature.',
    kept: 'I still put a person in charge of the final check.',
    portrait: '/lab/r3/front-xray/past-hazmat.webp',
  },
  {
    key: 'workshop', name: 'Trucks', year: '2018', years: EXPERIENCES[2].roomYears,
    role: 'Licensed truck and trailer mechanic in Canada',
    headline: ['I fixed trucks', 'where they', 'stopped.'],
    story: 'My shop was a van. I tightened each wheel nut until the torque wrench clicked.',
    kept: 'I still check the work against the spec.',
    portrait: '/lab/r3/front-xray/past-workshop.webp',
  },
  {
    key: 'freelance', name: 'Freelance', year: '2023', years: '2023–2024',
    role: 'Freelance web developer in Toronto',
    headline: ['I went from', 'fixing trucks', 'to shipping sites.'],
    story: 'I built a truck repair site and moved my gaming site off WordPress.',
    kept: 'I still check how much a visitor has to download.',
    portrait: '/lab/r3/front-xray/now.webp',
  },
  {
    key: 'today', name: 'Squirro', year: 'Today', years: '2024–now',
    role: TITLE, portrait: '/lab/r3/front-xray/now.webp',
  },
];
export const TODAY = CHAPTERS.length - 1;

const snapshot = (file: string, date: string, description: string) => ({
  image: `${ROOT}${file}.webp`, date, description,
});
const original = snapshot('demo-2024-03', 'Mar 2024', 'Demo page with the full menu. The archive did not preserve the form.');
const landing = snapshot('demo-2025-03', 'Mar 2025', 'Demo page without navigation, with the form beside the copy.');
const modal = snapshot('home-2024-12-modal-demo-form', 'Dec 2024', 'The eight required fields in the demo form on the homepage.');
const request = snapshot('home-2025-09', 'Sep 2025', 'The homepage leads with a button to request a demo.');
const email = snapshot('demo-2026-12-live', 'Dec 2026', 'The first step of the new form asks for an email address.');
const center = snapshot('home-2026-12-live', 'Dec 2026', 'The main homepage button opens the Demo Center.');
// Changes are dated by when they were observed. The date under each capture is its own.
export const CHANGES = [
  { date: 'Jun 2024', before: 'Full menu', after: 'Form first, navigation removed', shots: [original, landing] },
  { date: 'Sep 2024', before: 'Separate page', after: 'Form opens in place', shots: [original, modal] },
  { date: 'Dec 2026', before: 'Eight required fields', after: 'Two steps, email first', shots: [modal, email] },
  { date: 'Dec 2026', before: 'Demo request', after: 'Self-serve demos', shots: [request, center] },
];
