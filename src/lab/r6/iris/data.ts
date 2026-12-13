// Facts for iris (round 6). Every number here comes from lab/BRIEF.md.
import { getCollection } from 'astro:content';
import { VERSIONS } from '../../versions';

export const BASE = '/lab/r6/iris';
export const TITLE = 'Website & Product-Led Growth Lead at Squirro';
export const CV = '/lab/r3/cv/';
export const LINKEDIN = 'https://linkedin.com/in/dawood-kamar';
export const THANKS = `${BASE}/thanks/`;

export const ROOMS = [
  { href: '/lab/r3/chemistry/', label: 'chemistry' },
  { href: '/lab/r3/hazmat/', label: 'hazardous waste' },
  { href: '/lab/r3/workshop/', label: 'the truck workshop' },
];

/** A change: what moved, from what to what. `from`/`to` are shown as a copy edit. */
export type Result = {
  when: string;
  whenISO?: string;
  lead: string;
  from?: string;
  to?: string;
  tail?: string;
  href?: string;
  hrefLabel?: string;
};

export const RESULTS: Result[] = [
  {
    when: '6 Nov to 9 Dec 2026',
    whenISO: '2026-12-09',
    lead: 'Squirro Neo launch: 33 pages rebuilt in four release blocks, each checked against a 38-page prototype to within 2px.',
    tail: 'Zero broken links at launch.',
    href: 'https://www.squirro.com/neo',
    hrefLabel: 'squirro.com/neo',
  },
  {
    when: 'Q2 2024 to Q3 2025',
    whenISO: '2025-09-30',
    lead: 'One goal, shorter forms, proof and self-serve demos, tested continuously. Page views ending in a form submission:',
    from: '0.6%',
    to: '5.1%',
    tail: '.',
  },
  {
    when: 'squirro.com blog',
    lead: 'A lighter template system. Mobile performance score',
    from: '58',
    to: '92',
    tail: 'and Largest Contentful Paint from 6.0s to 2.7s.',
  },
  {
    when: 'Launch pages',
    lead: 'An audit-and-fix loop. Critical accessibility errors',
    from: '16',
    to: '0',
    tail: 'and the accessibility score from 92 to 97.',
  },
  {
    when: 'squirro.com homepage',
    lead: 'Homepage length',
    from: '13,080px',
    to: '8,309px',
    tail: 'with no claims lost.',
  },
  {
    when: 'Demo Center',
    lead: '19 guided product demos moved onto one shared tour system, so one fix reaches every demo.',
    href: 'https://www.squirro.com/demo-center',
    hrefLabel: 'squirro.com/demo-center',
  },
];

export const OUTSIDE = [
  {
    name: 'A multi-tenant web platform',
    line: '217 pull requests merged in ten weeks, each through a CI gate that opens every page. Passing tests grew from 707 to 1,628 in four weeks.',
  },
  {
    name: 'scggroupllc.com',
    href: 'https://scggroupllc.com',
    when: 'Live 25 August 2026',
    line: 'Built from an outside designer’s Figma handover. First visit cut from 11.6 MB to 0.8 MB.',
  },
  {
    name: 'musubirestaurant.com',
    href: 'https://musubirestaurant.com',
    when: 'Live 9 November 2026',
    line: 'Bilingual French and English, with reservation and catering forms, live four weeks after the brief.',
  },
  {
    name: 'An AI phone agent',
    line: 'Takes restaurant reservations in French and says it is an AI in its first sentence. Passed 52 of a 60-call evaluation set.',
  },
  {
    name: 'Mac tools that run on the device',
    line: 'Push-to-talk dictation I’ve used daily since July 2026, a meeting transcriber, read-aloud and more.',
  },
];

export const HOW =
  'I manage AI agents the way I would manage a team. I write the spec and decide the architecture. Then I set the gates: tests, a CI check that opens every page before a release, evaluation sets for anything a model decides, and a rule that the AI proposes and a person applies.';

export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => (import.meta.env.PROD ? data.draft !== true : true));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Release notes: every front page version, oldest first. */
export function releaseNotes(selfId: string) {
  const rounds: { round: string; items: typeof VERSIONS }[] = [];
  for (const v of VERSIONS) {
    let r = rounds.find((x) => x.round === v.round);
    if (!r) rounds.push((r = { round: v.round, items: [] }));
    r.items.push(v);
  }
  const index = VERSIONS.findIndex((v) => v.id === selfId);
  return { rounds, total: VERSIONS.length, number: index >= 0 ? index + 1 : VERSIONS.length };
}
