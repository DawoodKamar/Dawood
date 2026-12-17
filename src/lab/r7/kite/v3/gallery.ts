import { copy, siteStories } from '../projects';

export const exhibits = [
  { key: 'musubi', label: 'Musubi', title: 'Musubi', intro: siteStories.en[0], credit: 'My freelance work for Musubi includes the site, AI agents and automations. Others made the photos and illustrations.' },
  { key: 'sky', label: 'Sky', title: 'Sky Group', intro: siteStories.en[1], credit: 'I worked with an outside designer. I also build AI agents and automations for SCG/Sky Group.' },
  { key: 'scg', label: 'SCG', title: 'SCG', intro: siteStories.en[2], credit: 'I worked from an outside designer’s Figma file and rebuilt the water effect as a 2 KB WebGL shader.' },
  { key: 'phone', label: 'Phone', title: 'A table in French', intro: copy.en.phone.lead, credit: 'I tested it independently. It isn’t deployed at a restaurant.' },
  { key: 'apps', label: 'Mac', title: 'Push to talk', intro: copy.en.apps.lead, credit: 'Try the key. This example never uses the microphone.' },
  { key: 'platform', label: 'Platform', title: 'My web platform', intro: copy.en.platform.lead, credit: 'Next.js and Postgres. The data stays in the EU.' },
] as const;
export type Exhibit = typeof exhibits[number]['key'];
