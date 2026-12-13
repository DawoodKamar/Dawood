// Writes one page per plate and pass into an out folder, plus points.json for the room.
// Usage: node bake.mjs <out-dir> [names...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { outdoor, CAMS, W, H, VAN, vanJobs } from './scene.mjs';
import { interior, interiorDefs, spill, doorInside } from './interior.mjs';
import { diagnosis, wheel, DIAG } from './extra.mjs';

const out = resolve(process.argv[2] || './out');
const only = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const here = dirname(fileURLToPath(import.meta.url));
const font = resolve(here, '../../../../../public/lab/r3/workshop/fonts/archivo-var.woff2');

const page = (body, pass, w, h, bg = '#000') => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url("file://${font}") format("woff2");font-weight:100 900;font-stretch:62% 125%}
html,body{margin:0;background:${bg};width:${w}px;height:${h}px;overflow:hidden}
svg{display:block}
.plate{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.plate>svg{position:absolute;left:0;top:0;overflow:visible}
.plate>.face{transform-origin:0 0}
.Lb,.Lh,.Ls{display:none}
.pass-beacon .Lb,.pass-haz .Lh,.pass-spill .Ls{display:inline}
.pass-light .G{display:none}
.pass-light .B *:not([fill="none"]){fill:#000!important}
.pass-light .B *[stroke]{stroke:#000!important}
.pass-light .B text{fill:#000!important}
.pass-light .B image{filter:brightness(0)}
</style><body class="${pass === 'base' ? '' : `pass-light pass-${pass}`}">${body}</body>`;

const jobs = [];
const points = {};
const add = (name, svg, passes, w = W, h = H) => passes.forEach((p) => jobs.push({ file: `${name}-${p}`, html: page(svg, p, w, h), w, h }));

// the front-page window: a tall cut of the hero, shot at twice the size so it stays sharp at 1200 wide
const GLIMPSE = { x: 1082, w: 1125 };
{
  const r = outdoor(CAMS.a, { rig: true, noPost: -3, vanOpts: { key: 'a' } }); points.a = r.points; add('a', r.html, ['base', 'beacon', 'haz']);
  points.a.glimpse = { x0: +(GLIMPSE.x / W * 100).toFixed(3), w: +(GLIMPSE.w / W * 100).toFixed(3), beacon: [+((r.points.beacon[0] / 100 * W - GLIMPSE.x) / GLIMPSE.w * 100).toFixed(1), r.points.beacon[1]] };
  const tall = r.html.replace('<div class="plate">', `<div class="plate" style="transform:translate(${-GLIMPSE.x * 2}px,0) scale(2);transform-origin:0 0">`);
  add('g', tall, ['base', 'beacon'], GLIMPSE.w * 2, H * 2);
}
// the walk: the lens travels in a straight line from the hero to the doors. Each step is shot from a point on
// that line, so the page can move through real views of the van instead of enlarging one picture. The van's back
// grows by the same factor every step, and its centre slides evenly from where the hero has it to where the doors do.
// closer together near the doors, where the view turns fastest
const KEYS = [0.17, 0.34, 0.5, 0.65, 0.78, 0.9];
function walkCam(u) {
  const A = CAMS.a, B = CAMS.b, lerp = (a, b) => a + (b - a) * u, deg = 180 / Math.PI;
  const yc = VAN.top / 2;
  const at = (c) => { const R = Math.hypot(c.x, c.z), th = Math.atan2(-c.x, -c.z) - (c.yaw || 0) / deg, d = R * Math.cos(th); return { X: c.ox + c.f * Math.tan(th), Y: c.oy - (c.f * (yc - c.y)) / d, s: c.f / d }; };
  const a = at(A), b = at(B);
  const x = lerp(A.x, B.x), y = lerp(A.y, B.y), z = lerp(A.z, B.z), ox = lerp(A.ox, B.ox);
  const X = lerp(a.X, b.X), Y = lerp(a.Y, b.Y), s = a.s * (b.s / a.s) ** u;
  const R = Math.hypot(x, z), th = Math.atan2(-x, -z);
  let d = R, f = s * d, off = 0;
  for (let i = 0; i < 12; i++) { off = Math.atan((X - ox) / f); d = R * Math.cos(off); f = s * d; }
  return { x, y, z, yaw: (th - off) * deg, f, ox, oy: Y + (f * (yc - y)) / d, fogAt: lerp(A.fogAt, B.fogAt) };
}
points.walk = [];
for (const [i, u] of KEYS.entries()) {
  const key = `k${i + 1}`;
  const r = outdoor(walkCam(u), { rig: true, noPost: -3, vanOpts: { key } });
  points.walk.push({ key, u, rearC: r.points.rearC, rearH: r.points.rearH, beacon: r.points.beacon });
  add(key, r.html, ['base', 'beacon']);
}
{ const r = outdoor(CAMS.c, { rig: true, workLight: false, steps: false, vanZ: -1.6, reflect: true, vanOpts: { key: 'c', head: true, reach: 5.7 } }); points.c = r.points; add('c', r.html, ['base', 'beacon', 'haz']); }
{ const r = outdoor(CAMS.z, { rig: false, noPost: -3, vanOpts: { key: 'z' } }); points.z = r.points; add('z', r.html, ['base', 'beacon']); }
{ const r = outdoor(CAMS.b, { rig: true, extraDefs: interiorDefs(), vanOpts: { key: 'b', doors: 'open', inside: interior, spill } }); points.b = r.points; add('b', r.html, ['base', 'beacon', 'spill']); }
{ const r = outdoor(CAMS.b, { rig: true, vanOpts: { key: 'bq' } }); add('bq', r.html, ['base']); }
for (const side of ['l', 'r']) { const d = doorInside(side); add(`door-${side}-in`, d.svg, ['base'], d.w, d.h); }

{ const d = diagnosis(); add('diag', d.svg, ['base'], d.w, d.h); points.diag = DIAG; }
{ const d = wheel(); add('wheel', d.svg, ['base'], d.w, d.h); }

const list = [];
for (const j of jobs) {
  if (only.length && !only.some((n) => j.file.startsWith(n))) continue;
  writeFileSync(resolve(out, `${j.file}.html`), j.html);
  list.push({ file: j.file, w: j.w, h: j.h });
}
writeFileSync(resolve(out, 'list.json'), JSON.stringify(list));
// the van photographs these plates need: one per camera, in each of its three lights
const wanted = vanJobs.filter((v) => list.some((l) => l.file.startsWith(`${v.key}-`) || (v.key === 'a' && l.file.startsWith('g-'))));
writeFileSync(resolve(out, 'vans.json'), JSON.stringify(wanted.flatMap((v) => (/^k\d/.test(v.key) ? ['base', 'beacon'] : ['base', 'beacon', 'haz']).map((pass) => ({ ...v, pass, file: `van-${v.key}-${pass}.png` })))));
writeFileSync(resolve(out, 'van3d.html'), `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url("file://${font}") format("woff2");font-weight:100 900;font-stretch:62% 125%}
html,body{margin:0;background:transparent;overflow:hidden}canvas{display:block;width:1200px;height:750px}
</style><canvas id="c"></canvas><script src="van3d.bundle.js"></script>`);
writeFileSync(resolve(here, '../points.json'), JSON.stringify(points, null, 1));
console.log(list.map((l) => l.file).join(' '));
