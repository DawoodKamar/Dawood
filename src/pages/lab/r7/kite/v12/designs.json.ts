import { existsSync,statSync } from 'node:fs';
import { VERSIONS } from '../../../../../lab/versions';
import { captions } from '../../../../../lab/r7/kite/v7/archive';
const notes = new Map(captions);
notes.set('r7-kite-v8', {date:'2026-12-14',line:'I opened up the page wall and drew the night figures in lamplight.'});
notes.set('r7-kite-v9', {date:'2026-12-15',line:'The restaurant on the far shore sets a table for two or four.'});
notes.set('r7-kite-v10', {date:'2026-12-15',line:'A service van follows the lights to a truck near Toronto.'});
notes.set('r7-kite-v11', {date:'2026-12-16',line:'The page wall now shows the blog, the podcast and the agent catalog.'});
notes.set('r7-kite-v12', {date:'2026-12-16',line:'Five lights along the shore, all things I build for myself and others.'});
const archiveLines: Record<string,string> = {
  'r5-orion-v1':'I tried connecting a reservation and a work order with pins.',
  'r5-sol-v2':'Carbon copies led back to a printed launch record.',
  'r5-sol-v3':'The first 33 pages of the Neo relaunch came out of a printer.',
  'r5-sol-v4':'The Squirro site met a work order from my service van.',
  'r5-sol-v7':'I mounted photographs on cream paper.',
  'r5-vega-v5':'Pulling the tape revealed three quarters of submission rates.',
  'r5-vega-v6':'I took a closer look at the old homepage.',
};
export const GET = () => Response.json( VERSIONS.map(({id,route}) => {
  const file = `public/lab/versions/shots/${id}`;
  const preview = [390,1440].every(w=>existsSync(`${file}-${w}.webp`));
  const details = notes.get(id);
  const date = details?.date ?? (preview ? statSync(file+'-390.webp').mtime.toISOString().slice(0,10) : '');
  return {id,route,preview,date,line:archiveLines[id] || details?.line || 'Another way to explore my work.'};
}));
