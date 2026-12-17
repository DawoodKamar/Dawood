// Turn the crawl into the mosaic: one sprite of every page, a preview per page,
// and the list the page reads. Order: by section, then sitemap order.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('/home/devood/code/Dawood/node_modules/sharp');
const raw = new URL('../raw/', import.meta.url).pathname;
const pub = '/home/devood/code/Dawood/public/lab/r8/wren/pages/';
const index = JSON.parse(fs.readFileSync(raw + 'index.json'));
const sections = ['Product and company', 'Agents', 'Solutions', 'Blog', 'Podcast', 'News and events'];
const where = path => {
  const first = path.split('/').filter(Boolean)[0] ?? '';
  const deep = path.split('/').filter(Boolean).length > 1;
  if (first === 'agent-catalog') return 1;
  if (first === 'solutions' || first === 'industries') return 2;
  if (first === 'squirro-blog' && deep) return 3;
  if (first === 'squirro-podcast' && deep) return 4;
  if (first === 'news-and-events' && deep) return 5;
  return 0;
};
const pages = Object.entries(index).map(([url, v]) => ({ path: new URL(url).pathname || '/', file: v.file, i: v.i, s: where(new URL(url).pathname) }))
  .sort((a, b) => a.s - b.s || (a.path === '/' ? -1 : b.path === '/' ? 1 : a.i - b.i));
const COLS = 31, W = 64, H = 48, rows = Math.ceil(pages.length / COLS);
fs.mkdirSync(pub + 'p', { recursive: true });
const tiles = [];
for (const [n, page] of pages.entries()) {
  const src = raw + 'pages/' + page.file;
  tiles.push({ input: await sharp(src).resize(W, H, { fit: 'cover', position: 'top' }).toBuffer(), left: (n % COLS) * W, top: Math.floor(n / COLS) * H });
  await sharp(src).resize(480, 360, { fit: 'cover', position: 'top' }).webp({ quality: 70 }).toFile(`${pub}p/${n}.webp`);
}
await sharp({ create: { width: COLS * W, height: rows * H, channels: 3, background: '#ffffff' } }).composite(tiles).webp({ quality: 72 }).toFile(pub + 'all.webp');
fs.writeFileSync('/home/devood/code/Dawood/src/lab/r8/wren/day/pages.json', JSON.stringify({ cols: COLS, rows, sections, pages: pages.map(p => [p.s, p.path]) }));
console.log(pages.length, 'pages', rows, 'rows', sections.map((s, i) => s + ' ' + pages.filter(p => p.s === i).length).join(', '));
