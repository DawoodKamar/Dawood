import type { Edition } from '../../r6/kite/site';
export { cv, editions, formatDate, getPosts, labels, language, linkedin, role, type Edition, type Language } from '../../r6/kite/site';

export const root = (home: Edition) => `/lab/r7/kite/${home}/`;
export const person = (home: Edition) => home === 'v2/ar' ? 'داوود قمر' : 'Dawood Kamar';
export const sites = {
  neo: { name: 'Squirro Neo', href: 'https://www.squirro.com/neo', height: 565, image: '/lab/r3/front/shots/neo' },
  musubi: { name: 'Musubi', href: 'https://musubirestaurant.com/', height: 611, image: '/lab/r2/oscar/shots/musubi' },
  sky: { name: 'Sky Group', href: 'https://skygroupofcompanies.ca/', height: 565, image: '/lab/r2/oscar/shots/sky' },
  scg: { name: 'SCG', href: 'https://scggroupllc.com/', height: 611, image: '/lab/r2/oscar/shots/scg' },
} as const;
export type Capture = keyof typeof sites;
