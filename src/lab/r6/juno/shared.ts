// Shared facts and helpers for juno's three versions. Every figure comes from lab/BRIEF.md.
import { getCollection, render } from 'astro:content';
import { VERSIONS } from '../../versions';

export const BASE = '/lab/r6/juno';
export const ASSETS = '/lab/r6/juno';
export const TITLE = 'Website & Product-Led Growth Lead at Squirro';

export const LINKS = {
  cv: '/lab/r3/cv/',
  thoughts: '/lab/r3/thoughts/',
  versions: '/lab/versions/',
  linkedin: 'https://linkedin.com/in/dawood-kamar',
  squirro: 'https://www.squirro.com',
  neo: 'https://www.squirro.com/neo',
  demoCenter: 'https://www.squirro.com/demo-center',
  rooms: {
    chemistry: '/lab/r3/chemistry/',
    hazmat: '/lab/r3/hazmat/',
    workshop: '/lab/r3/workshop/',
  },
};

export type Post = {
  id: string;
  title: string;
  description: string;
  date: Date;
  category: string;
  draft: boolean;
  minutes?: string;
  href?: string;
};

// Drafts are listed and labelled so the section can be judged with posts in it.
// A draft only gets a link where its page exists (the dev server).
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('blog');
  const sorted = all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return Promise.all(
    sorted.map(async (p) => {
      const { remarkPluginFrontmatter } = await render(p);
      const linkable = !p.data.draft || import.meta.env.DEV;
      return {
        id: p.id,
        title: p.data.title,
        description: p.data.description,
        date: p.data.date,
        category: p.data.category,
        draft: p.data.draft,
        minutes: remarkPluginFrontmatter?.minutesRead as string | undefined,
        href: linkable ? `${LINKS.thoughts}${p.id}/` : undefined,
      };
    }),
  );
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// The archive Easter egg: which version of the front page this is, counted from the registry.
export function versionNumber(id: string) {
  const i = VERSIONS.findIndex((v) => v.id === id);
  return { n: i >= 0 ? i + 1 : VERSIONS.length + 1, total: VERSIONS.length };
}
