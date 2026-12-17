import { getCollection } from 'astro:content';

export const base = '/lab/r8/wren/v1/';
export const assets = '/lab/r8/wren/';
export const role = 'Website & Product-Led Growth Lead at Squirro';
export const cv = '/lab/r3/cv/';
export const linkedin = 'https://linkedin.com/in/dawood-kamar';
export const versions = '/lab/versions/';

// The lab keeps drafts visible so the section can be judged with posts in it.
export const getPosts = async () =>
  (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date);
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Wikimedia Commons credit for the lake photograph (CC BY-SA 3.0 asks for it on the page). */
export const lakeCredit = {
  author: 'Roland zh',
  licence: 'CC BY-SA 3.0',
  licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  source: 'https://commons.wikimedia.org/wiki/File:K%C3%A4ferberg_-_Z%C3%BCrichsee_-_Utoquai_Z%C3%BCrich_2012-03-26_15-48-46_(P7000).JPG',
};
