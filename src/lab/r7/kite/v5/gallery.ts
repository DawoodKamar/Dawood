import { copy, siteStories } from '../projects';

export const exhibits = [
  { key: 'musubi', label: 'Musubi', title: 'Musubi', intro: 'I launched a bilingual booking site for two Montréal locations on 9 November 2026.', credit: 'I also build AI agents and automations for Musubi. Others made the photos and illustrations.' },
  { key: 'sky', label: 'Sky', title: 'Sky Group', intro: siteStories.en[1], credit: 'I worked with an outside designer. I also build AI agents and automations for SCG/Sky Group.' },
  { key: 'scg', label: 'SCG', title: 'SCG', intro: siteStories.en[2], credit: 'I worked from an outside designer’s Figma file and rebuilt the water effect as a 2 KB WebGL shader.' },
  { key: 'phone', label: 'Phone', title: 'A table in French', intro: copy.en.phone.lead, credit: 'I tested it independently. It isn’t deployed at a restaurant.' },
  { key: 'mac', label: 'Mac', title: 'Mac apps', intro: 'I’ve used my dictation app daily since July 2026. My other app transcribes meetings.', credit: 'Does it know who spoke? Try both rooms.' },
  { key: 'platform', label: 'Platform', title: 'My web platform', intro: copy.en.platform.lead, credit: 'Next.js and Postgres. The data stays in the EU.' },
] as const;
export type Exhibit = typeof exhibits[number]['key'];
