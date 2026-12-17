import { existsSync,statSync } from 'node:fs';
import { VERSIONS } from '../../../../../lab/versions';
import { captions } from '../../../../../lab/r7/kite/v7/archive';
export const GET = () => Response.json( VERSIONS.map(({id,route}) => {
  const file = `public/lab/versions/shots/${id}`;
  const preview = [390,1440].every(w=>existsSync(`${file}-${w}.webp`));
  const details = id==='r7-kite-v8' ? {date:'2026-12-14',line:'I opened up the page wall and drew the night figures in lamplight.'} : captions.get(id);
  const date = details?.date ?? (preview ? statSync(file+'-390.webp').mtime.toISOString().slice(0,10) : '');
  return {id,route,preview,date,line:details?.line || 'Another way to explore my work.'};
}));
