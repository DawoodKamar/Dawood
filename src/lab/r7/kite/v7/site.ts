import { getCollection } from 'astro:content';
import { labels } from '../site';
export { formatDate, linkedin, role } from '../site';
export const text = labels.en;
export const base = '/lab/r7/kite/v7/';
export const cv = base+'cv/';

// Use this single source for both lists and getStaticPaths. An unpublished
// entry must neither be linked nor have a route in a production build.
export const getPosts = async () =>
  (await getCollection('blog', ({data}) => !import.meta.env.PROD || data.draft !== true))
    .sort((a,b) => +b.data.date - +a.data.date);
