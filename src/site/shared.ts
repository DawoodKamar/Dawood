import type { Edition } from './labels';
export { cv, editions, formatDate, getPosts, labels, language, linkedin, role, type Edition, type Language } from './labels';

export const person = (home: Edition) => home === 'v2/ar' ? 'داوود قمر' : 'Dawood Kamar';
export const sites = {
  neo: { name: 'Squirro Neo', href: 'https://www.squirro.com/neo', height: 565, image: '/assets/sites/neo' },
  musubi: { name: 'Musubi', href: 'https://musubirestaurant.com/', height: 611, image: '/assets/sites/musubi' },
  sky: { name: 'Sky Group', href: 'https://skygroupofcompanies.ca/', height: 565, image: '/assets/sites/sky' },
  scg: { name: 'SCG', href: 'https://scggroupllc.com/', height: 611, image: '/assets/sites/scg' },
} as const;
export type Capture = keyof typeof sites;
