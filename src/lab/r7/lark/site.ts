import { getCollection } from 'astro:content';

export const editions = ['v1', 'v2', 'v3'] as const;
export type Edition = (typeof editions)[number];
export const base = (edition: Edition) => `/lab/r7/lark/${edition}/`;
export const title = 'Website & Product-Led Growth Lead at Squirro';
export const cv = '/lab/r3/cv/';
export const linkedIn = 'https://linkedin.com/in/dawood-kamar';
export const fonts = {
  v1: '/lab/r6/juno/fonts/funnel-display.woff2',
  v2: '/lab/r6/kite/font/schibsted.woff2',
  v3: '/lab/r6/juno/fonts/geologica.woff2',
};
export const getPosts = async () =>
  (await getCollection('blog')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
export const dateText = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const projects = [
  { key: 'mac', title: 'My Mac apps', icon: 'audio', label: 'Mac apps' },
  { key: 'phone', title: 'A phone that speaks French', icon: 'phone', label: 'Phone' },
  { key: 'agents', title: 'AI agents and automations', icon: 'nodes', label: 'AI agents' },
  { key: 'platform', title: 'One platform, many sites', icon: 'layers', label: 'Platform' },
  { key: 'sites', title: 'Freelance websites', icon: 'window', label: 'Websites' }
] as const;
export type Project = (typeof projects)[number]['key'];

export const sites = [
  { name: 'Musubi', key: 'musubi', href: 'https://musubirestaurant.com', date: '9 November 2026',
    text: 'Four weeks from brief to launch. I built the French and English site for two Montréal locations, including reservations and catering. Others made the photos and illustrations.' },
  { name: 'SCG', key: 'scg', href: 'https://scggroupllc.com', date: '25 August 2026',
    text: 'I turned an outside designer’s Figma file into a site. I rebuilt the water effect as a 2 KB WebGL shader and cut the first homepage visit from 11.6 MB to 0.8 MB.' },
  { name: 'Sky Group', key: 'skygroup', href: 'https://skygroupofcompanies.ca', date: 'October 2026',
    text: 'I brought seven company websites together in about 50 pages, working with an outside designer. Sky Group and SCG are part of the same group.' }
];

export const work = [
  { key: 'team', label: 'Who writes the code?',
    copy: 'AI agents write most of it. I write the spec, decide the architecture, test what comes back and approve what ships.' },
  { key: 'neo', label: 'How did we check Neo?',
    copy: 'We went through 79 reviews of a working prototype. From 6 November to 9 December 2026, we staged every launch page and checked it against the design to within two pixels.' },
  { key: 'demos', label: 'What can I try myself?',
    copy: 'I built the Demo Center in React and TypeScript so you can try Squirro on sample data. I put 19 demos on one shared system, so a fix reaches all of them.' },
  { key: 'blog', label: 'Did the blog get faster?',
    copy: 'The main content used to take 6 seconds to appear on a phone. With lighter templates, that dropped to 2.7 seconds and the mobile performance score rose from 58 to 92.' },
  { key: 'form', label: 'Did more people fill in the form?',
    copy: 'I kept testing layouts, buttons and forms, taking the first step from eight required fields to just email. Across the site, submissions rose from 0.6% of page views in Q2 2024 to 2.4% in Q1 2025 and 5.1% in Q3 2025.' },
];

export const captures = [
  {short:'Home',url:'https://www.squirro.com',image:'/lab/r4/atlas/home-2026-12-live.webp',width:1440,height:900,
    alt:'Squirro homepage with the Demo Center as the main action',link:'Visit squirro.com',
    note:'In December 2026, the main button led straight to the product demos. You could try one without filling in a form.'},
  {short:'Neo',url:'https://www.squirro.com/neo',image:'/lab/r3/front/shots/neo-1100.webp',width:1100,height:565,
    alt:'The Squirro Neo launch page with an invitation to explore the Demo Center', link:'Visit Squirro Neo',
    note:'The Neo page takes you to the same demos. I led the web launch and I’m rolling the design out across the site, with 2027 as the target.'},
  {short:'Demos',url:'https://www.squirro.com/demo-center',image:'/lab/r3/front/shots/demo-1100.webp',width:1100,height:581,
    alt:'The Squirro Demo Center with product tours grouped by task',link:'Try a demo',
    note:'Here you can try the product on sample data. I moved 19 of the tours onto a shared system, so I only need to fix a bug once.'},
];
