import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Published posts in production; drafts too in dev, marked as drafts. */
export async function getPosts() {
  const posts = (
    await getCollection('blog', ({ data }) => (import.meta.env.PROD ? data.draft !== true : true))
  ).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const drafts = (await getCollection('blog', ({ data }) => data.draft === true)).length;
  const published = posts.filter((p) => p.data.draft !== true).length;
  return { posts, drafts, published };
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
