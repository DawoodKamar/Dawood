import { getCollection } from 'astro:content';
import { labels } from '../site';
export { formatDate, linkedin, role } from '../site';
export const roleAreas = 'Marketing strategy and go-to-market, sales enablement, product positioning and demos for the website, technical SEO and AI search visibility.';
export const text = labels.en;
export const base = '/lab/r7/kite/v14/';
export const cv = base+'cv/';

// Use this single source for both lists and getStaticPaths. An unpublished
// entry must neither be linked nor have a route in a production build.
// This edition also retires the room experiment from the dev previews.
export const getPosts = async () =>
  (await getCollection('blog', ({id,data}) =>
    id !== 'meeting-room-microphone' && (!import.meta.env.PROD || data.draft !== true)))
    .sort((a,b) => +b.data.date - +a.data.date);

