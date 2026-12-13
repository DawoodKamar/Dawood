// The truck room's outdoor plates, drawn as SVG from one small 3D model.
// Nothing in this folder ships to the browser: bake.mjs writes these drawings to pages, a headless browser
// photographs them, and the room loads the photographs from public/lab/r3/workshop/.
//
// The model is in metres. x runs across the road (the van's centre line is x = 0, the road is on the -x side,
// the bank on the +x side), y is up from the snow, z runs along the shoulder the way the traffic goes.
// The van's rear doors are at z = 0 and the trailer's at z = 10.
//
// A camera stands anywhere and turns about the vertical (yaw, in degrees, positive towards +x). Points, lines
// and polygons are projected one by one. Flat, detailed things (the back of the van, its side, the trailer's
// side) are drawn once in their own metres and then stood up in the world by a real perspective transform,
// so the same drawing serves every camera, which is the whole point.

export const W = 2400;
export const H = 1500;

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;
const r4 = (n) => Math.round(n * 10000) / 10000;
const c01 = (n) => Math.max(0, Math.min(1, n));
export const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lerp = (a, b, t) => a + (b - a) * t;
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const A = hex2(a), B = hex2(b);
  return `#${A.map((v, i) => Math.round(lerp(v, B[i], c01(t))).toString(16).padStart(2, '0')).join('')}`;
};

// a plate is a stack of drawings: full-size ones for projected points, and flat ones stood up in perspective
const OPEN = `<svg class="full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;

export function camera(o) {
  const c = { yaw: 0, near: 0.3, ...o };
  const th = (c.yaw * Math.PI) / 180, sn = Math.sin(th), cs = Math.cos(th);
  // into the camera's own space: right, up, depth
  c.C = (x, y, z) => { const dx = x - c.x, dz = z - c.z; return [dx * cs - dz * sn, y - c.y, dx * sn + dz * cs]; };
  c.D = (v) => [v[0] * cs - v[2] * sn, v[1], v[0] * sn + v[2] * cs];
  c.S = (q) => [r1(c.ox + (c.f * q[0]) / q[2]), r1(c.oy - (c.f * q[1]) / q[2])];
  c.depth = (x, z) => (x - c.x) * sn + (z - c.z) * cs;
  c.P = (x, y, z) => { const q = c.C(x, y, z); q[2] = Math.max(0.05, q[2]); return c.S(q); };
  // pixels per metre at a place
  c.s = (z, x = 0) => c.f / Math.max(0.05, c.depth(x, z));
  // sideways across the picture, for things that always face the lens (trees)
  c.right = [cs, -sn];
  // a group whose own units are metres on the plane z, with x to the right from x0 and y DOWN from y0 (square-on cameras only)
  c.front = (z, x0, y0) => { const [X, Y] = c.P(x0, y0, z); return `translate(${X} ${Y}) scale(${r3(c.s(z, x0))})`; };
  // how hazy something is, 0 near to 1 far
  c.fog = (z, x = 0) => c01((c.depth(x, z) - 6) / (c.fogAt || 70));
  // the same camera with the world slid along the road, to draw a thing somewhere else
  c.at = (dz) => camera({ ...o, z: o.z - dz });
  // A flat drawing stood up in the world. O is where its (0,0) is, U and V are the world directions of its
  // x and y axes (one unit = one metre), box = [x, y, w, h] is how much of the drawing to keep.
  c.face = (O, U, V, box, content) => {
    if (c.yaw === 0 && U[0] === 1 && !U[1] && !U[2] && !V[0] && V[1] === -1 && !V[2]) return `<g transform="${c.front(O[2], O[0], O[1])}">${content}</g>`;
    const cols = [c.D(U), c.D(V), c.C(...O)].map((q) => [c.ox * q[2] + c.f * q[0], c.oy * q[2] - c.f * q[1], q[2]]);
    const [bx, by, bw, bh] = box;
    const depthAt = (u, v) => cols[0][2] * u + cols[1][2] * v + cols[2][2];
    const dmin = Math.max(c.near, Math.min(depthAt(bx, by), depthAt(bx + bw, by), depthAt(bx, by + bh), depthAt(bx + bw, by + bh)));
    const K = Math.min(900, Math.max(24, (c.f / dmin) * 1.15), 5200 / bw, 5200 / bh);
    const c0 = cols[0].map((v) => v / K), c1 = cols[1].map((v) => v / K), c2 = [0, 1, 2].map((i) => cols[0][i] * bx + cols[1][i] * by + cols[2][i]);
    const n = Math.max(0.01, Math.abs(c2[2]));
    const m = [c0[0], c0[1], 0, c0[2], c1[0], c1[1], 0, c1[2], 0, 0, 1, 0, c2[0], c2[1], 0, c2[2]].map((v) => +(v / n).toPrecision(10));
    return `</svg><svg class="face" xmlns="http://www.w3.org/2000/svg" width="${r1(bw * K)}" height="${r1(bh * K)}" viewBox="${bx} ${by} ${bw} ${bh}" style="transform:matrix3d(${m.join(',')})">${content}</svg>${OPEN}`;
  };
  return c;
}
// polygons are cut at the lens, so ground that runs under the camera still draws
const cut = (c, poly, closed = true) => {
  const out = [], n = c.near, len = poly.length;
  for (let i = 0; i < len; i++) {
    const a = poly[i], b = poly[(i + 1) % len];
    const ia = a[2] >= n, ib = b[2] >= n;
    if (ia) out.push(a);
    if (ia !== ib && (closed || i < len - 1)) { const t = (n - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n]); }
  }
  return out;
};
const pts = (c, a, closed = true) => cut(c, a.map((p) => c.C(...p)), closed).map((q) => c.S(q).join(',')).join(' ');
const pg = (c, a, attrs) => { const p = pts(c, a); return p ? `<polygon points="${p}" ${attrs}/>` : ''; };
const pl = (c, a, attrs) => { const p = pts(c, a, false); return p ? `<polyline points="${p}" fill="none" ${attrs}/>` : ''; };
// a line with a real-world thickness
const ln = (c, a, b, w, attrs) => {
  const q = cut(c, [c.C(...a), c.C(...b)], false);
  if (q.length < 2) return '';
  const [x1, y1] = c.S(q[0]), [x2, y2] = c.S(q[1]);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${r1(Math.max(0.6, w * c.s((a[2] + b[2]) / 2, (a[0] + b[0]) / 2)))}" ${attrs}/>`;
};
// a circle standing in a plane x = const (a wheel seen from the side)
const ringX = (c, x, cy, cz, r, n = 44) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2;
  return [x, cy + r * Math.sin(t), cz + r * Math.cos(t)];
});
// a circle lying on the snow
const disc = (x, z, r, n = 40, y = 0.01) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [x + r * Math.cos(t), y, z + r * Math.sin(t)]; });
// the same as a soft ellipse on the picture, for light pooled on the ground
const onSnow = (c, x, z, r) => {
  const [cx, cy] = c.P(x, 0, z);
  const d = Math.max(0.5, c.depth(x, z)), s = c.f / d;
  return { cx, cy, rx: r1(r * s), ry: r1(Math.max(1, r * s * (c.y / d))) };
};
const ell = (e, attrs) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" ${attrs}/>`;
const seen = (c, x, z, margin = 0.2) => { const q = c.C(x, 0, z); return q[2] > 1 && Math.abs(q[0] / q[2]) < (W / c.f) * (0.5 + margin) + Math.abs(c.ox - W / 2) / c.f; };

// Layers. B: solid things, which also block light. G: steady light, haze and surface film, only in the base plate.
// Lb: what the amber beacon adds. Lh: what the hazard flashers add.
const B = (s) => `<g class="B">${s}</g>`;
const G = (s) => `<g class="G">${s}</g>`;
const Lb = (s) => `<g class="Lb">${s}</g>`;
const Lh = (s) => `<g class="Lh">${s}</g>`;

const AMBER = '#FFAE1A';
const noise = (id, fx, fy, oct, seed, gain, bias, rgb = '1 1 1') => {
  const [r, g, b] = rgb.split(' ');
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${gain} 0 0 0 ${bias}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`;
};

// ------------------------------------------------------------------ shared paint
export const sharedDefs = () => `
  <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#01030A"/><stop offset=".45" stop-color="#040B1A"/><stop offset=".8" stop-color="#0A1830"/><stop offset="1" stop-color="#12284A"/>
  </linearGradient>
  <linearGradient id="steel" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#9CA8B3"/><stop offset=".35" stop-color="#5B6671"/><stop offset="1" stop-color="#232A31"/>
  </linearGradient>
  <linearGradient id="alu" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#C6D0D9"/><stop offset=".5" stop-color="#7F8B96"/><stop offset="1" stop-color="#3D4750"/>
  </linearGradient>
  <linearGradient id="rubber" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#050709"/><stop offset=".3" stop-color="#171C21"/><stop offset=".7" stop-color="#0E1216"/><stop offset="1" stop-color="#040506"/>
  </linearGradient>
  <radialGradient id="tyre"><stop offset="0" stop-color="#0B0E11"/><stop offset=".6" stop-color="#101418"/><stop offset=".8" stop-color="#232A31"/><stop offset=".9" stop-color="#12161A"/><stop offset="1" stop-color="#050607"/></radialGradient>
  <radialGradient id="rim" cx=".4" cy=".34" r=".8"><stop offset="0" stop-color="#93A0AB"/><stop offset=".6" stop-color="#535E69"/><stop offset="1" stop-color="#2A323A"/></radialGradient>
  <radialGradient id="g-red"><stop offset="0" stop-color="#FF4A32" stop-opacity=".9"/><stop offset=".25" stop-color="#F02A1C" stop-opacity=".4"/><stop offset="1" stop-color="#E0180E" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-amber"><stop offset="0" stop-color="#FFD98A" stop-opacity="1"/><stop offset=".16" stop-color="${AMBER}" stop-opacity=".62"/><stop offset=".5" stop-color="#FF9A0A" stop-opacity=".2"/><stop offset="1" stop-color="#FF8A00" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-amber-snow"><stop offset="0" stop-color="#FFC966" stop-opacity=".95"/><stop offset=".3" stop-color="#FFA620" stop-opacity=".62"/><stop offset=".65" stop-color="#E97F08" stop-opacity=".24"/><stop offset="1" stop-color="#C96400" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-white"><stop offset="0" stop-color="#FFF6E2" stop-opacity="1"/><stop offset=".2" stop-color="#FFEBC2" stop-opacity=".5"/><stop offset=".6" stop-color="#EAD3A0" stop-opacity=".12"/><stop offset="1" stop-color="#EAD3A0" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-pool"><stop offset="0" stop-color="#F7EBD0" stop-opacity=".8"/><stop offset=".5" stop-color="#C9C2B0" stop-opacity=".35"/><stop offset="1" stop-color="#8E9AA6" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-cool"><stop offset="0" stop-color="#EAF2FF" stop-opacity=".95"/><stop offset=".3" stop-color="#C9DBF5" stop-opacity=".5"/><stop offset="1" stop-color="#9DB6DA" stop-opacity="0"/></radialGradient>
  <filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="b16" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="b40" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="40"/></filter>
  ${noise('speck', 0.32, 0.2, 2, 11, 5, -2.75)}
  ${noise('cake', 0.045, 0.03, 4, 23, 4.2, -1.75)}
  <!-- drifted snow: long low bands, used as light and shade on the ground -->
  <filter id="drift" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".0016 .02" numOctaves="4" seed="5" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .78  0 0 0 0 .86  0 0 0 0 .96  1.7 0 0 0 -.62"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="drift-a" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".0016 .02" numOctaves="4" seed="5" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .72  0 0 0 0 .26  1.7 0 0 0 -.62"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <!-- broken cloud: where the stars are hidden -->
  <filter id="cloud" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".0011 .0034" numOctaves="5" seed="19" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .1  0 0 0 0 .16  0 0 0 0 .27  2.6 0 0 0 -1.02"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <!-- the same kinds of film for the flat drawings, whose units are metres -->
  ${noise('m-streak-v', 8, 0.42, 4, 7, 2.2, -0.86)}
  ${noise('m-streak-v2', 21, 1.0, 3, 29, 3.0, -1.3)}
  ${noise('m-streak-h', 0.4, 10, 4, 13, 2.3, -0.9)}
  ${noise('m-speck', 78, 54, 2, 11, 5, -2.8)}
  ${noise('m-cake', 9, 6, 4, 23, 4.2, -1.75)}
  ${noise('m-frost', 11, 0.6, 4, 31, 1.9, -0.66)}
  <filter id="m-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".03"/></filter>
`;

// ------------------------------------------------------------------ the place
// a spruce that always faces the lens
function spruce(c, x, base, z, h, w, fill, seed) {
  const r = rng(seed);
  const [ax, az] = c.right;
  const at = (a, y) => [x + a * ax, y, z + a * az];
  const tiers = 5;
  const L = [], R = [];
  for (let i = 0; i <= tiers; i++) {
    const t = i / tiers;
    const y = base + h * (1 - t);
    const half = w * (0.08 + 0.92 * t) * (0.82 + r() * 0.3);
    L.push(at(-half, y - h * 0.05)); L.push(at(-half * 0.62, y - h * 0.015));
    R.unshift(at(half * 0.62, y - h * 0.015)); R.unshift(at(half, y - h * 0.05));
  }
  return pg(c, [at(0, base + h * 1.02), ...L, at(-w * 0.12, base), at(w * 0.12, base), ...R], `fill="${fill}"`);
}

function place(c, o) {
  const z0 = -700, z1 = 900;
  let s = '';
  // the night sky: stars where the cloud has broken, and a cold glow low down
  s += B(`<rect width="${W}" height="${H}" fill="url(#sky)"/>`);
  const sr = rng(301);
  let stars = '';
  for (let i = 0; i < 420; i++) {
    const x = sr() * W, y = sr() ** 1.5 * (c.oy - 40), big = sr() < 0.08;
    stars += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(big ? 1.5 + sr() * 1.1 : 0.55 + sr() * 0.8)}" fill="${sr() < 0.3 ? '#FFE9CF' : '#DCE9FF'}" opacity="${r3((big ? 0.75 : 0.28 + sr() * 0.5) * (1 - (y / c.oy) ** 3 * 0.8))}"/>`;
  }
  s += G(stars);
  s += G(`<rect width="${W}" height="${c.oy}" fill="#fff" filter="url(#cloud)"/>`);
  s += G(`<rect x="0" y="${c.oy - 260}" width="${W}" height="300" fill="#1A3560" opacity=".34" filter="url(#b40)"/>`);

  // trees: a far line across the highway and a nearer line behind the bank, far ones lost in the haze
  const tr = rng(41);
  const rows = [];
  [-56, -63, -72].forEach((x0, k) => { for (let z = 540; z > -420; z -= 1.6 + tr() * 2.4) rows.push({ x: x0 - tr() * 5, z, h: 7 + tr() * 7 + k * 1.6, w: 2.2 + tr() * 1.8, base: 0.3 }); });
  [19, 27].forEach((x0, k) => { for (let z = 450; z > -350; z -= 1.6 + tr() * 2.4) rows.push({ x: x0 + tr() * 6, z, h: 7 + tr() * 6 + k * 2, w: 2 + tr() * 1.8, base: 1.3 }); });
  rows.forEach((t, i) => { t.d = c.depth(t.x, t.z); t.seed = i + 3; });
  const vis = rows.filter((t) => t.d > 7 && seen(c, t.x, t.z, 0.25)).sort((a, b) => b.d - a.d);
  s += B(vis.map((t) => spruce(c, t.x, t.base, t.z, t.h, t.w, mix('#03060A', '#0D1D36', Math.min(1, t.d / 230) ** 0.7), t.seed)).join(''));
  // snow caught on the nearer trees, on the side the sky lights
  s += G(vis.filter((t) => t.d < 70).map((t) => spruce(c, t.x - 0.25, t.base + t.h * 0.2, t.z, t.h * 0.8, t.w * 0.7, '#5E7696', t.seed)).join('').replace(/<polygon /g, `<polygon opacity=".13" `));

  // ground: far side of the highway, the road, the shoulder, the bank
  s += B(`<rect x="0" y="${c.oy}" width="${W}" height="${H - c.oy}" fill="url(#g-ground)"/>`);
  const strip = (xa, xb, ya, yb, attrs) => pg(c, [[xa, ya, z1], [xa, ya, z0], [xb, yb, z0], [xb, yb, z1]], attrs);
  s += B(strip(-10.6, -2.75, 0, 0, 'fill="url(#g-road)"'));
  // the far edge of the highway: the other windrow, and the field beyond it lying in long drifts
  s += B(pg(c, [[-10.6, 0, z1], [-10.6, 0, z0], [-11.3, 0.24, z0], [-11.3, 0.24, z1]], 'fill="#24395A"'));
  s += B(strip(-11.3, -12.8, 0.24, 0.05, 'fill="#1B2F4B"'));
  [-19, -29, -42].forEach((x, i) => { s += G(strip(x, x - 2.4 - i * 1.5, 0.05, 0.05, 'fill="#2E4870" opacity=".3"')); });
  for (let z = -120; z < 300; z += 26) {
    if (c.depth(-11.6, z) < 4) continue;
    s += B(ln(c, [-11.6, 0, z], [-11.6, 1.15, z], 0.07, `stroke="${mix('#1A2028', '#122030', c.fog(z, -11.6))}"`));
    const [x, y] = c.P(-11.6, 1.02, z);
    s += G(`<circle cx="${x}" cy="${y}" r="${r1(Math.max(1, 0.045 * c.s(z, -11.6)))}" fill="#DCE6EE" opacity="${r3(0.7 * (1 - c.fog(z, -11.6)))}"/>`);
  }
  // wheel ruts on the road, wet and a little shiny
  [-4.3, -5.9, -8.0, -9.6].forEach((x, i) => { s += B(strip(x - 0.28, x + 0.28, 0, 0, `fill="#04070B" opacity="${i < 2 ? 0.75 : 0.5}"`)); });
  // packed snow between the ruts and the dashed centre line showing through it
  [-5.1, -8.8].forEach((x) => { s += G(strip(x - 0.4, x + 0.4, 0, 0, 'fill="#2B3A4E" opacity=".5" filter="url(#speck)"')); });
  for (let z = -306; z < 400; z += 9) if (c.depth(-6.9, z) > 1.5 && c.depth(-6.9, z + 3) > 1.5) s += G(pg(c, [[-6.98, 0, z + 3], [-6.98, 0, z], [-6.86, 0, z], [-6.86, 0, z + 3]], `fill="#8D9BA8" opacity="${r3(0.42 * (1 - c.fog(z, -6.9)))}"`));
  // the windrow the plough left along the edge of the road
  s += B(pg(c, [[-2.85, 0, z1], [-3.05, 0, z0], [-2.2, 0.16, z0], [-2.5, 0.12, z1]], 'fill="#1B2A3D"'));
  s += B(pg(c, [[-2.5, 0.12, z1], [-2.2, 0.16, z0], [-1.75, 0, z0], [-2.3, 0, z1]], 'fill="#24354B"'));
  // the shoulder
  s += B(strip(-2.3, 2.4, 0, 0, 'fill="url(#g-snow)"'));
  // the bank, and the flat beyond it
  s += B(strip(2.4, 5.2, 0, 1.15, 'fill="url(#g-bank)"'));
  s += B(strip(5.2, 60, 1.15, 1.3, 'fill="#142033"'));
  // drift texture over all the snow
  s += G(`<rect x="0" y="${c.oy + 6}" width="${W}" height="${H - c.oy}" fill="#fff" filter="url(#drift)" opacity=".17"/>`);

  // tracks: where the van and the truck pulled in, and footprints from the van's back doors up to the trailer
  const rut = (x, za, zb, w, op) => pg(c, [[x - w, 0, zb], [x - w, 0, za], [x + w, 0, za], [x + w, 0, zb]], `fill="#0A121C" opacity="${op}"`);
  const vz = o.vanZ || 0;
  s += B(rut(-0.86, z0, vz + 5, 0.12, 0.36) + rut(0.86, z0, vz + 5, 0.12, 0.36) + rut(-1.12, z0, 90, 0.24, 0.26) + rut(1.12, z0, 90, 0.24, 0.26));
  s += G(pl(c, [[-0.68, 0, -120], [-0.68, 0, vz + 5]], 'stroke="#415366" stroke-width="1.5" opacity=".35"') + pl(c, [[1.04, 0, -120], [1.04, 0, vz + 5]], 'stroke="#415366" stroke-width="1.5" opacity=".35"'));
  if (o.steps !== false) {
    const steps = [];
    const walk = [[-0.3, -0.7], [0.6, -1.1], [1.5, -0.6], [1.65, 1.2], [1.68, 3.4], [1.72, 6], [1.85, 8.4], [1.95, 10.6], [1.9, 12.2]];
    for (let i = 0; i < walk.length - 1; i++) {
      const [xa, za] = walk[i], [xb, zb] = walk[i + 1];
      const n = Math.max(1, Math.round(Math.hypot(xb - xa, zb - za) / 0.68));
      for (let k = 0; k < n; k++) steps.push([lerp(xa, xb, k / n), lerp(za, zb, k / n)]);
    }
    steps.forEach(([x, z], i) => {
      if (c.depth(x, z) < 2.5) return;
      const fx = x + (i % 2 ? 0.1 : -0.1);
      s += B(pg(c, disc(fx, z, 0.085, 10).map((p) => [fx + (p[0] - fx) * 0.75, p[1], z + (p[2] - z) * 1.7]), 'fill="#08101A" opacity=".62"'));
      s += G(pg(c, disc(fx + 0.05, z, 0.07, 8).map((p) => [fx + 0.05 + (p[0] - fx - 0.05) * 0.5, p[1], z + (p[2] - z) * 1.6]), 'fill="#5B6E86" opacity=".22"'));
    });
  }

  // marker posts along the outside of the shoulder
  for (let z = -107; z < 180; z += 26) {
    if (c.depth(2.15, z) < 4 || (o.noPost !== undefined && Math.abs(z - o.noPost) < 2)) continue;
    s += B(ln(c, [2.15, 0, z], [2.15, 1.15, z], 0.07, `stroke="${mix('#20262C', '#122030', c.fog(z, 2.15))}"`));
    const [x, y] = c.P(2.15, 1.02, z);
    s += G(`<circle cx="${x}" cy="${y}" r="${r1(Math.max(1.2, 0.05 * c.s(z, 2.15)))}" fill="#DCE6EE" opacity="${r3(0.8 * (1 - c.fog(z, 2.15)))}"/>`);
    s += Lb(`<circle cx="${x}" cy="${y}" r="${r1(Math.max(2, 0.09 * c.s(z, 2.15)))}" fill="#FFC864" opacity="${r3(0.9 * (1 - c.fog(z, 2.15)))}"/>`);
  }
  return s;
}

// a wheel in one of the flat drawings: tyre, steel rim, hand holes, hub, and the snow it carries
function wheel2(cx, cy, R, o = {}) {
  const k = R / 0.37;
  let base = '', film = '';
  base += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#tyre)"/>`;
  base += `<circle cx="${cx}" cy="${cy}" r="${r4(R * 0.9)}" fill="none" stroke="#2C343C" stroke-width="${r4(0.012 * k)}"/>`;
  const rr = o.rim || R * 0.6;
  base += `<circle cx="${cx}" cy="${cy}" r="${r4(rr)}" fill="url(#rim)" stroke="#0A0D10" stroke-width="${r4(0.014 * k)}"/>`;
  base += `<circle cx="${cx}" cy="${cy}" r="${r4(rr * 0.86)}" fill="none" stroke="#1D242B" stroke-width="${r4(0.02 * k)}" opacity=".7"/>`;
  const holes = o.holes || 5;
  for (let i = 0; i < holes; i++) { const a = (i / holes) * Math.PI * 2 + 0.3; base += `<ellipse cx="${r4(cx + rr * 0.6 * Math.cos(a))}" cy="${r4(cy + rr * 0.6 * Math.sin(a))}" rx="${r4(rr * 0.17)}" ry="${r4(rr * 0.12)}" transform="rotate(${r1((a * 180) / Math.PI + 90)} ${r4(cx + rr * 0.6 * Math.cos(a))} ${r4(cy + rr * 0.6 * Math.sin(a))})" fill="#07090C"/>`; }
  const studs = o.studs || 0;
  for (let i = 0; i < studs; i++) { const a = (i / studs) * Math.PI * 2; base += `<circle cx="${r4(cx + rr * 0.36 * Math.cos(a))}" cy="${r4(cy + rr * 0.36 * Math.sin(a))}" r="${r4(rr * 0.045)}" fill="#C0C8CF"/>`; }
  base += `<circle cx="${cx}" cy="${cy}" r="${r4(rr * (o.cap || 0.26))}" fill="${o.capFill || '#8A96A1'}" stroke="#20272E" stroke-width="${r4(0.01 * k)}"/>`;
  // packed snow: low in the rim, dusted over the tyre
  film += `<path d="M${r4(cx - rr * 0.82)} ${r4(cy + rr * 0.3)}A${r4(rr * 0.88)} ${r4(rr * 0.88)} 0 0 0 ${r4(cx + rr * 0.82)} ${r4(cy + rr * 0.3)}Q${cx} ${r4(cy + rr * 0.1)} ${r4(cx - rr * 0.82)} ${r4(cy + rr * 0.3)}Z" fill="#B9C8D8" opacity=".5"/>`;
  film += `<circle cx="${cx}" cy="${cy}" r="${r4(R * 0.98)}" fill="#CBD8E4" opacity=".12" filter="url(#m-cake)"/>`;
  film += `<path d="M${r4(cx - R * 0.97)} ${r4(cy + R * 0.22)}A${R} ${R} 0 0 0 ${r4(cx + R * 0.97)} ${r4(cy + R * 0.22)}Z" fill="#C6D3DF" opacity=".5" filter="url(#m-speck)"/>`;
  return { base, film };
}

// ------------------------------------------------------------------ the truck that is down
// The side of the trailer, drawn flat. x runs from the back doors towards the cab, y down from the roof.
const TR = { z0: 10, len: 16.15, half: 1.3, floor: 1.15, top: 4.1 };
function trailerSide(o = {}) {
  const L = TR.len, wall = TR.top - TR.floor, gnd = TR.top;
  let base = '', film = '', glow = '', beacon = '', haz = '', lit = '';
  // the underside: frame rails, the slider, the landing gear
  base += `<rect x=".18" y="${wall}" width="${L - 0.18}" height=".2" fill="#090C10"/>`;
  base += `<rect x=".55" y="${wall + 0.2}" width="3.3" height=".2" fill="#0F1418"/><rect x=".55" y="${wall + 0.36}" width="3.3" height=".04" fill="#232B33"/>`;
  base += `<rect x="12.12" y="${wall}" width=".15" height="1.05" fill="#1A2128"/><rect x="11.95" y="${gnd - 0.07}" width=".5" height=".07" fill="#1A2128"/><path d="M12.2 ${wall + 0.5}L13.1 ${wall + 0.1}" stroke="#1A2128" stroke-width=".05"/>`;
  // the underride guard, end on, and the mud flap behind the last wheel
  base += `<rect x=".02" y="${wall + 0.2}" width=".1" height=".46" fill="#161C22"/><rect x="-.02" y="${wall + 0.56}" width=".2" height=".11" fill="url(#steel)"/>`;
  // two axles
  [1.15, 2.45].forEach((x) => {
    const w = wheel2(x, gnd - 0.53, 0.53, { rim: 0.29, holes: 5, studs: 10, cap: 0.3, capFill: '#6A3524' });
    base += w.base; film += w.film;
  });
  base += `<rect x=".3" y="${wall + 0.02}" width=".05" height=".2" fill="#20272D"/><path d="M.28 ${wall + 0.2}H.62V${gnd - 0.16}Q.45 ${gnd - 0.12} .28 ${gnd - 0.16}Z" fill="url(#rubber)"/>`;
  film += `<path d="M.28 ${gnd - 0.55}H.62V${gnd - 0.16}Q.45 ${gnd - 0.12} .28 ${gnd - 0.16}Z" fill="#C3D0DC" opacity=".5" filter="url(#m-speck)"/>`;
  // the wall, its posts, and the rails top and bottom
  base += `<rect x="0" y="0" width="${L}" height="${wall}" fill="url(#t-side)"/><rect x="0" y="0" width="${L}" height="${wall}" fill="url(#t-side-v)"/>`;
  for (let x = 0.6; x < L; x += 0.61) base += `<rect x="${r3(x)}" y=".08" width=".018" height="${wall - 0.24}" fill="#000" opacity=".3"/><rect x="${r3(x + 0.018)}" y=".08" width=".012" height="${wall - 0.24}" fill="#fff" opacity=".07"/>`;
  base += `<rect x="0" y="0" width="${L}" height=".075" fill="#3C4651"/><rect x="0" y="${wall - 0.15}" width="${L}" height=".15" fill="#1A2128"/>`;
  base += `<rect x="0" y="0" width=".13" height="${wall}" fill="#2A323B"/>`;
  [0.32, 0.92, 1.52, 2.12, 2.6].forEach((y) => { base += `<rect x=".02" y="${y}" width=".1" height=".13" rx=".01" fill="#161C22"/>`; });
  // reflective tape along the bottom rail, in runs
  for (let x = 0.3, i = 0; x < L - 0.4; x += 0.3, i++) {
    if (Math.floor(i / 6) % 2) continue;
    base += `<rect x="${r3(x)}" y="${wall - 0.11}" width=".3" height=".06" fill="${i % 2 ? '#B9C2CA' : '#8E1A14'}" opacity=".8"/>`;
    beacon += `<rect x="${r3(x)}" y="${wall - 0.11}" width=".3" height=".06" fill="${i % 2 ? '#FFE2A8' : '#FF7A2E'}" opacity="${r3(0.9 * Math.max(0.1, 1 - x / 9))}"/>`;
    if (o.head) lit += `<rect x="${r3(x)}" y="${wall - 0.11}" width=".3" height=".06" fill="${i % 2 ? '#FFFFFF' : '#FF6A4A'}" opacity="${r3(Math.max(0, 1 - x / 5))}"/>`;
  }
  // snow lying along the roof edge
  base += `<path d="M0 .02C.6-.1 1.4-.05 2.2-.08S4-.03 5.2-.07 8-.02 10-.06 14-.03 ${L}-.05V.03H0Z" fill="#8FA1B5"/>`;
  // frost and road spray: frost runs down from the roof, spray climbs the back third from the wheels
  film += `<rect x="0" y="0" width="${L}" height="${wall}" fill="url(#t-frost)" filter="url(#m-frost)"/>`;
  film += `<rect x="0" y="${wall - 1.5}" width="${L}" height="1.5" fill="url(#t-spray)" filter="url(#m-streak-h)"/>`;
  film += `<rect x="0" y="${wall - 1.1}" width="${L}" height="1.1" fill="#D5DEE6" opacity=".3" filter="url(#m-speck)"/>`;
  // side marker lamps: steady amber along the rail, red at the back corner; the one amidships flashes with the hazards
  [[4.2, '#FFC864', 'g-amber'], [8.2, '#FFC864', 'g-amber'], [12.2, '#FFC864', 'g-amber'], [16, '#FFC864', 'g-amber'], [0.12, '#FF5A44', 'g-red']].forEach(([x, col, g]) => {
    glow += `<circle cx="${x}" cy="${wall - 0.22}" r=".24" fill="url(#${g})" opacity=".8"/><circle cx="${x}" cy="${wall - 0.22}" r=".045" fill="${col}"/>`;
  });
  haz += `<circle cx="8.2" cy="${wall - 0.22}" r="1.1" fill="url(#g-amber)"/><circle cx="8.2" cy="${wall - 0.22}" r=".07" fill="#FFE6B0"/>`;
  haz += `<circle cx=".1" cy="${wall + 0.05}" r="1.5" fill="url(#g-red)" opacity=".9"/><rect x="0" y="${wall - 0.5}" width=".13" height=".7" fill="#FF6A52" opacity=".8"/>`;
  // headlights from behind rake along the wall and pick out the wheels
  if (o.head) {
    lit += `<rect x="0" y="0" width="5" height="${wall + 0.2}" fill="url(#t-rake)"/><rect x="-.005" y="0" width=".028" height="${wall}" fill="#FFF3D6" opacity=".75"/>`;
    [1.15, 2.45].forEach((x, i) => { lit += `<path d="M${x - 0.5} ${gnd - 0.78}A.53 .53 0 0 0 ${x - 0.5} ${gnd - 0.28}" fill="none" stroke="#FFF0CF" stroke-width=".05" opacity="${i ? 0.35 : 0.8}" stroke-linecap="round"/>`; });
    lit += `<path d="M.27 ${wall + 0.22}V${gnd - 0.17}" stroke="#FFF0CF" stroke-width=".03" opacity=".8"/>`;
  }
  return { base, film, glow, beacon, haz, lit };
}

function rig(c, o = {}) {
  const { z0, len, half, floor, top } = TR;
  const z1 = z0 + len;
  let s = '';
  const sd = c.x < -half ? -1 : c.x > half ? 1 : 0;       // which side the camera can see
  const X = sd * half;
  const tone = (a, z) => mix(a, '#0E1D33', c.fog(z, X) * 0.85);
  // its shadow on the snow
  s += B(pg(c, [[-half - 0.1, 0.01, z0 - 0.1], [half + 0.1, 0.01, z0 - 0.1], [half + 0.1, 0.01, z1 + 7], [-half - 0.1, 0.01, z1 + 7]], 'fill="#020305" opacity=".7"'));

  // --- the tractor, far end first: boxes are enough at this distance and in this dark
  const tx = 1.22;
  const box = (hw, ya, yb, za, zb, colSide, colRear) => {
    let q = '';
    if (sd) q += pg(c, [[sd * hw, ya, za], [sd * hw, yb, za], [sd * hw, yb, zb], [sd * hw, ya, zb]], `fill="${tone(colSide, (za + zb) / 2)}"`);
    if (c.z < za) q += pg(c, [[-hw, ya, za], [hw, ya, za], [hw, yb, za], [-hw, yb, za]], `fill="${tone(colRear, za)}"`);
    return q;
  };
  s += B(box(1.08, 1.0, 2.25, 30.4, 33.2, '#1A2028', '#141A20'));       // hood
  s += B(box(tx, 0.95, 3.2, 28.9, 30.4, '#232B34', '#181E25'));         // cab
  s += B(box(tx, 0.95, 3.85, 27.0, 28.9, '#262F39', '#1B2229'));        // sleeper
  if (sd) {
    const sx = sd * tx;
    s += B(pg(c, [[sx, 2.3, 29.2], [sx, 2.95, 29.2], [sx, 2.95, 30.15], [sx, 2.3, 30.3]], `fill="${tone('#0A0E12', 29.6)}"`));  // door glass
    s += B(ln(c, [sd * 1.42, 0.9, 27.25], [sd * 1.42, 4.05, 27.25], 0.17, `stroke="${tone('#39434D', 27)}"`));  // stack
    s += B(pg(c, ringX(c, sx, 0.53, 31.9, 0.53), `fill="${tone('#07090C', 31.9)}"`) + pg(c, ringX(c, sx, 0.53, 31.9, 0.27), `fill="${tone('#2A323A', 31.9)}"`));
    s += B(pg(c, [[sx, 0.5, 27.6], [sx, 1.02, 27.6], [sx, 1.02, 29.3], [sx, 0.5, 29.3]], `fill="${tone('#3A444E', 28.4)}"`));    // tank
    [24.7, 26.0].forEach((z) => { s += B(pg(c, ringX(c, X, 0.53, z, 0.53), `fill="${tone('#07090C', z)}"`) + pg(c, ringX(c, X, 0.53, z, 0.28), `fill="${tone('#2C343C', z)}"`)); });
    // cab marker lamps, amber
    [[sx, 3.86, 27.2], [sx, 3.86, 28.8], [sx, 1.05, 30.6]].forEach((p) => {
      const [x, y] = c.P(...p); const r = Math.max(1.6, 0.05 * c.s(p[2], p[0]));
      s += G(`<circle cx="${x}" cy="${y}" r="${r1(r * 4)}" fill="url(#g-amber)" opacity=".7"/><circle cx="${x}" cy="${y}" r="${r1(r)}" fill="#FFC864"/>`);
    });
  }

  // --- the trailer's side, stood up along the road. Only the stretch in front of the lens is drawn.
  if (sd) {
    const T = trailerSide(o);
    let u1 = len;
    for (let u = len; u > 1; u -= 0.25) { u1 = u; if (c.depth(X, z0 + u) > 1.2 && c.depth(X, z0 + u - 0.25) > 1.2) break; }
    const box2 = [-0.3, -0.3, u1 + 0.3, top + 0.4];
    const clip = `<clipPath id="t-cut"><rect x="-2" y="-2" width="${u1 + 2}" height="${top + 4}"/></clipPath>`;
    s += c.face([X, top, z0], [0, 0, 1], [0, -1, 0], box2, `<defs>${clip}</defs><g clip-path="url(#t-cut)">${B(T.base)}${G(T.film)}${G(T.glow)}${G(T.lit)}${Lb(T.beacon)}${Lh(T.haz)}</g>`);
  }

  // --- the back of the trailer. Units are metres from the top left corner.
  if (c.z < z0) {
    const wd = half * 2, sy = top - floor;
    let r = '';
    // mud flaps and the tyres behind them
    r += `<rect x=".06" y="${top - 1.02}" width=".58" height="1.02" rx=".05" fill="url(#rubber)"/><rect x="${wd - 0.64}" y="${top - 1.02}" width=".58" height="1.02" rx=".05" fill="url(#rubber)"/>`;
    r += `<rect x=".66" y="${top - 0.72}" width="${wd - 1.32}" height=".3" fill="#06080A"/>`;
    r += `<rect x=".03" y="${top - 0.98}" width=".62" height=".72" rx=".02" fill="#0B0E12"/><rect x="${wd - 0.65}" y="${top - 0.98}" width=".62" height=".72" rx=".02" fill="#0B0E12"/>`;
    // the frame and the two doors
    r += `<rect x="0" y="0" width="${wd}" height="${sy}" fill="url(#g-trailer-frame)"/>`;
    r += `<rect x=".09" y=".1" width="${wd / 2 - 0.1}" height="${sy - 0.2}" fill="url(#g-trailer-door)"/><rect x="${wd / 2 + 0.01}" y=".1" width="${wd / 2 - 0.1}" height="${sy - 0.2}" fill="url(#g-trailer-door)"/>`;
    r += `<rect x="${wd / 2 - 0.012}" y=".1" width=".024" height="${sy - 0.2}" fill="#0C1014"/>`;
    // lock rods with their handles and keepers
    [0.42, 0.98, 1.62, 2.18].forEach((x, i) => {
      r += `<rect x="${x - 0.017}" y=".06" width=".034" height="${sy - 0.12}" fill="url(#alu)"/>`;
      r += `<rect x="${x - 0.045}" y=".05" width=".09" height=".05" fill="#20272D"/><rect x="${x - 0.045}" y="${sy - 0.1}" width=".09" height=".05" fill="#20272D"/>`;
      const hx = i % 2 ? x - 0.36 : x;
      r += `<rect x="${hx}" y="1.9" width=".36" height=".038" rx=".015" fill="url(#alu)"/><rect x="${i % 2 ? hx - 0.01 : hx + 0.3}" y="1.875" width=".07" height=".09" rx=".01" fill="#262E35"/>`;
    });
    for (let i = 0; i < 5; i++) r += `<rect x=".045" y="${0.28 + i * 0.6}" width=".07" height=".12" fill="#20272D"/><rect x="${wd - 0.115}" y="${0.28 + i * 0.6}" width=".07" height=".12" fill="#20272D"/>`;
    // the sill with its lamps, and the reflective tape above it
    r += `<rect x="0" y="${sy}" width="${wd}" height=".2" fill="#1B2228"/>`;
    for (let i = 0; i < 9; i++) r += `<rect x="${0.04 + i * 0.28}" y="${sy - 0.055}" width=".28" height=".055" fill="${i % 2 ? '#B9C2CA' : '#8E1A14'}" opacity=".85"/>`;
    // the underride guard
    r += `<rect x=".56" y="${sy + 0.2}" width=".09" height=".42" fill="#161C22"/><rect x="${wd - 0.65}" y="${sy + 0.2}" width=".09" height=".42" fill="#161C22"/>`;
    r += `<rect x=".14" y="${sy + 0.56}" width="${wd - 0.28}" height=".11" fill="url(#steel)"/>`;
    for (let i = 0; i < 8; i++) r += `<rect x="${0.18 + i * 0.28}" y="${sy + 0.585}" width=".28" height=".05" fill="${i % 2 ? '#B9C2CA' : '#8E1A14'}" opacity=".85"/>`;
    // frost run down the doors, and a lip of snow along the top
    let f = `<rect x="0" y=".1" width="${wd}" height="${sy + 0.1}" fill="url(#g-caked)" filter="url(#m-frost)"/>`;
    f += `<rect x="0" y="0" width="${wd}" height="${sy + 0.2}" fill="#B8C5D2" opacity=".2" filter="url(#m-speck)"/>`;
    r += `<path d="M-.01 .01q.65-.1 1.3-.03t1.31 .02v.05h-2.61z" fill="#8E9EAE"/>`;
    // lamps: three in the middle and one at each top corner, four on the sill
    let g = '', hz = '';
    const lamp = (x, y, rad, glow, core = '#FF6A52') => { g += `<circle cx="${x}" cy="${y}" r="${glow}" fill="url(#g-red)"/>`; r += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#7A120C"/>`; g += `<circle cx="${x}" cy="${y}" r="${r4(rad * 0.72)}" fill="${core}"/>`; };
    [1.12, 1.3, 1.48].forEach((x) => lamp(x, 0.045, 0.028, 0.16));
    lamp(0.06, 0.045, 0.028, 0.16); lamp(wd - 0.06, 0.045, 0.028, 0.16);
    [0.36, wd - 0.36].forEach((x) => lamp(x, sy + 0.1, 0.075, 0.5));
    [0.16, wd - 0.16].forEach((x) => {
      lamp(x, sy + 0.1, 0.075, 0.3, '#B3261B');
      hz += `<circle cx="${x}" cy="${sy + 0.1}" r="1.5" fill="url(#g-red)"/><circle cx="${x}" cy="${sy + 0.1}" r=".5" fill="url(#g-red)"/><circle cx="${x}" cy="${sy + 0.1}" r=".07" fill="#FFD0C0"/>`;
    });
    // the beacon reaches the back of the trailer and lights its tape
    let bc = `<rect x="0" y="0" width="${wd}" height="${sy + 0.2}" fill="url(#g-amber-wash)"/>`;
    for (let i = 0; i < 9; i++) bc += `<rect x="${0.04 + i * 0.28}" y="${sy - 0.055}" width=".28" height=".055" fill="${i % 2 ? '#FFEFC8' : '#FF8A3A'}"/>`;
    for (let i = 0; i < 8; i++) bc += `<rect x="${0.18 + i * 0.28}" y="${sy + 0.585}" width=".28" height=".05" fill="${i % 2 ? '#FFEFC8' : '#FF8A3A'}"/>`;
    let hl = '';
    if (o.head) {
      hl += `<rect x="0" y="0" width="${wd}" height="${sy + 0.2}" fill="url(#t-headwash)"/>`;
      for (let i = 0; i < 9; i++) hl += `<rect x="${0.04 + i * 0.28}" y="${sy - 0.055}" width=".28" height=".055" fill="${i % 2 ? '#FFFFFF' : '#FF6A4A'}"/>`;
      for (let i = 0; i < 8; i++) hl += `<rect x="${0.18 + i * 0.28}" y="${sy + 0.585}" width=".28" height=".05" fill="${i % 2 ? '#FFFFFF' : '#FF6A4A'}"/>`;
      [0.42, 0.98, 1.62, 2.18].forEach((x) => { hl += `<rect x="${x - 0.017}" y=".06" width=".012" height="${sy - 0.12}" fill="#FFF8E6" opacity=".6"/>`; });
      hl += `<rect x=".14" y="${sy + 0.56}" width="${wd - 0.28}" height=".02" fill="#FFF8E6" opacity=".5"/>`;
    }
    s += c.face([-half, top, z0], [1, 0, 0], [0, -1, 0], [-1.6, -0.4, wd + 3.2, top + 1], B(r) + G(f) + G(g) + G(hl) + Lb(bc) + Lh(hz));
    // red on the snow behind the trailer
    s += G(ell(onSnow(c, 0, z0 - 1.4, 2.6), 'fill="url(#g-red)" opacity=".5"'));
    s += Lh(ell(onSnow(c, 0, z0 - 1.6, 4.2), 'fill="url(#g-red)" opacity=".75"'));
  } else {
    // seen from ahead of its back doors: the flashers show only as red thrown on the snow behind it
    s += Lh(ell(onSnow(c, sd * 0.6, z0 - 1.2, 3.6), 'fill="url(#g-red)" opacity=".8"'));
  }
  return s;
}

// the work light on its stand by the trailer wheels
function workLight(c, x = 2.35, z = 11.6) {
  const h = 1.75;
  const [X, Y] = c.P(x, h, z); const sc = c.s(z, x);
  let s = '';
  s += G(ell(onSnow(c, x - 0.5, z + 0.2, 4.4), 'fill="url(#g-pool)"'));
  s += G(`<circle cx="${X}" cy="${Y}" r="${r1(3.4 * sc)}" fill="url(#g-white)" opacity=".55"/>`);
  s += B(ln(c, [x, 0, z - 0.35], [x, h - 0.1, z], 0.035, 'stroke="#0A0D10"') + ln(c, [x - 0.4, 0, z + 0.2], [x, h - 0.6, z], 0.03, 'stroke="#0A0D10"') + ln(c, [x + 0.4, 0, z + 0.2], [x, h - 0.6, z], 0.03, 'stroke="#0A0D10"'));
  s += B(`<rect x="${r1(X - 0.17 * sc)}" y="${r1(Y - 0.1 * sc)}" width="${r1(0.34 * sc)}" height="${r1(0.2 * sc)}" rx="${r1(0.02 * sc)}" fill="#15191D"/>`);
  s += G(`<rect x="${r1(X - 0.14 * sc)}" y="${r1(Y - 0.075 * sc)}" width="${r1(0.28 * sc)}" height="${r1(0.15 * sc)}" rx="${r1(0.015 * sc)}" fill="#FFF8E8"/><circle cx="${X}" cy="${Y}" r="${r1(0.5 * sc)}" fill="url(#g-white)"/>`);
  return s;
}

// ------------------------------------------------------------------ the van
// The back of the van, drawn flat. Units are metres from the top left corner of the body.
// doors: 'closed' draws them; 'open' leaves the doorway empty for the inside to show through.
export const VAN = { w: 2.0, top: 2.62, sill: 0.42, len: 5.9, door: { x0: 0.2, x1: 1.8, y0: 0.16, y1: 2.0 } };
const BODY = 'M0 2.2V.62C0 .28 .05 .1 .2 .03H1.8C1.95 .1 2 .28 2 .62V2.2Z';

export function vanRear(o = {}) {
  const p = { hi: '#8C98A4', mid: '#66717D', lo: '#3F4852', ink: '#111920', ...(o.paint || {}) };
  const d = VAN.door;
  let base = '', glow = '', beacon = '', haz = '';
  // under the body: axle, tyres, flaps
  base += '<ellipse cx="1" cy="2.63" rx="1.3" ry=".1" fill="#000" opacity=".75"/>';
  base += '<rect x=".3" y="2.2" width="1.4" height=".2" fill="#06080A"/><ellipse cx="1" cy="2.36" rx=".15" ry=".11" fill="#0C1014"/>';
  base += '<rect x=".03" y="2.16" width=".29" height=".47" rx=".06" fill="url(#rubber)"/><rect x="1.68" y="2.16" width=".29" height=".47" rx=".06" fill="url(#rubber)"/>';
  for (let i = 0; i < 5; i++) base += `<rect x="${r3(0.062 + i * 0.052)}" y="2.3" width=".014" height=".33" fill="#000" opacity=".7"/><rect x="${r3(1.712 + i * 0.052)}" y="2.3" width=".014" height=".33" fill="#000" opacity=".7"/>`;
  base += '<rect x=".0" y="2.22" width=".34" height=".3" rx=".015" fill="#0D1115"/><rect x="1.66" y="2.22" width=".34" height=".3" rx=".015" fill="#0D1115"/>';
  base += '<rect x=".0" y="2.49" width=".34" height=".03" fill="#2A323A"/><rect x="1.66" y="2.49" width=".34" height=".03" fill="#2A323A"/>';
  base += '<ellipse cx=".47" cy="2.36" rx=".04" ry=".034" fill="#0A0D10" stroke="#4A545D" stroke-width=".012"/>';
  // the body
  base += `<path d="${BODY}" fill="url(#v-paint)"/><path d="${BODY}" fill="url(#v-round)"/>`;
  // the doorway
  if (o.doors === 'open') {
    base += `<rect x="${d.x0 - 0.035}" y="${d.y0 - 0.035}" width="${d.x1 - d.x0 + 0.07}" height="${d.y1 - d.y0 + 0.07}" rx=".09" fill="#0A0D10"/>`;
    base += `<rect class="doorway" x="${d.x0}" y="${d.y0}" width="${d.x1 - d.x0}" height="${d.y1 - d.y0}" rx=".06" fill="#000"/>`;
  } else {
    base += vanDoors(p, o);
  }
  // the corner pillars carry the lamps
  [[0.034, 0], [1.836, 1]].forEach(([x]) => {
    base += `<rect x="${x}" y=".78" width=".13" height=".84" rx=".04" fill="#1C0606"/>`;
    base += `<rect x="${x + 0.012}" y=".795" width=".106" height=".32" rx=".03" fill="#96140E"/>`;
    base += `<rect x="${x + 0.012}" y="1.13" width=".106" height=".22" rx=".02" fill="#6A3906"/>`;
    base += `<rect x="${x + 0.012}" y="1.365" width=".106" height=".24" rx=".03" fill="#59626A"/>`;
    glow += `<rect x="${x + 0.026}" y=".82" width=".078" height=".27" rx=".03" fill="#FF4A30"/><ellipse cx="${x + 0.065}" cy=".95" rx=".34" ry=".4" fill="url(#g-red)" opacity=".6"/>`;
    haz += `<rect x="${x + 0.012}" y="1.13" width=".106" height=".22" rx=".02" fill="#FFD98A"/><ellipse cx="${x + 0.065}" cy="1.24" rx=".85" ry=".85" fill="url(#g-amber)" opacity=".6"/><ellipse cx="${x + 0.065}" cy="1.24" rx=".3" ry=".3" fill="url(#g-amber)"/>`;
  });
  base += '<rect x=".87" y=".07" width=".26" height=".032" rx=".012" fill="#4A0F0C"/>';
  // the step bumper, its plate and reflectors
  base += '<rect x="-.03" y="2.08" width="2.06" height=".2" rx=".03" fill="#0F1317"/><rect x="-.03" y="2.08" width="2.06" height=".05" rx=".02" fill="#353F48"/>';
  for (let i = 0; i < 46; i++) base += `<rect x="${r3(0.0 + i * 0.044)}" y="2.088" width=".02" height=".034" fill="#000" opacity=".5" transform="skewX(-30)" transform-origin="${r3(i * 0.044)} 2.1"/>`;
  base += '<rect x=".83" y="2.125" width=".34" height=".17" rx=".012" fill="#8F9AA4"/><rect x=".845" y="2.138" width=".31" height=".144" rx=".008" fill="#A9B4BD"/>';
  base += '<rect x=".1" y="2.17" width=".13" height=".055" rx=".01" fill="#6E1410"/><rect x="1.77" y="2.17" width=".13" height=".055" rx=".01" fill="#6E1410"/>';
  glow += '<ellipse cx="1" cy="2.14" rx=".3" ry=".12" fill="url(#g-white)" opacity=".35"/>';
  // snow lying on the bumper and the roof
  base += '<path d="M0 2.085C.1 2.05 .22 2.06 .34 2.07S.56 2.04 .7 2.065 .82 2.08 .86 2.085H0ZM1.2 2.085c.1-.03 .2-.03 .32-.02s.24-.03 .36-.01 .1 .02 .14 .03H1.2Z" fill="#B4C1CE"/>';
  base += '<path d="M.19 .04C.4 0 .62 .012 .84 .008S1.3-.012 1.52 .006 1.74 .02 1.82 .04C1.6 .052 .4 .052 .19 .04Z" fill="#A4B3C1"/>';

  // the rack: uprights, a crossbar, the end of a ladder, and the beacon
  let rack = '';
  rack += '<rect x=".15" y="-.21" width=".045" height=".28" fill="#2B333B"/><rect x="1.805" y="-.21" width=".045" height=".28" fill="#2B333B"/>';
  rack += '<rect x="1.366" y="-.345" width=".034" height=".11" fill="url(#alu)"/><rect x="1.696" y="-.345" width=".034" height=".11" fill="url(#alu)"/><rect x="1.4" y="-.31" width=".296" height=".03" fill="#6F7B86"/>';
  rack += '<rect x="-.04" y="-.24" width="2.08" height=".05" rx=".01" fill="url(#steel)"/><rect x="-.05" y="-.245" width=".03" height=".06" fill="#0C1014"/><rect x="2.02" y="-.245" width=".03" height=".06" fill="#0C1014"/>';
  rack += '<path d="M.0-.238c.08-.03 .18-.03 .26-.02h.0M.66-.238c.1-.03 .16-.03 .26-.016M1.12-.238c.14-.035 .3-.03 .46-.02s.28-.02 .42 .0" fill="none" stroke="#B4C1CE" stroke-width=".022" stroke-linecap="round"/>';
  rack += '<rect x=".925" y="-.285" width=".15" height=".05" rx=".012" fill="#0B0E11"/>';
  rack += '<path d="M.942-.285V-.35C.942-.425 1.058-.425 1.058-.35V-.285Z" fill="url(#v-dome)"/><path d="M.962-.36c.004-.03 .02-.045 .04-.05" fill="none" stroke="#FFD9A0" stroke-width=".012" stroke-linecap="round" opacity=".55"/>';
  if (o.rack !== false) base += rack;
  if (o.rack !== false) beacon += '<path d="M.942-.285V-.35C.942-.425 1.058-.425 1.058-.35V-.285Z" fill="#FFE2A0"/><ellipse cx="1" cy="-.35" rx=".03" ry=".035" fill="#FFFBEF"/>';
  beacon += '<rect x="-.04" y="-.24" width="2.08" height=".05" rx=".01" fill="url(#v-rim-amber)"/><rect x="1.366" y="-.345" width=".034" height=".11" fill="#FFC864" opacity=".8"/><rect x="1.696" y="-.345" width=".034" height=".11" fill="#FFC864" opacity=".8"/>';
  beacon += `<path d="${BODY}" fill="url(#v-top-amber)"/>`;
  beacon += '<path d="M.19 .04C.4 0 .62 .012 .84 .008S1.3-.012 1.52 .006 1.74 .02 1.82 .04C1.6 .052 .4 .052 .19 .04Z" fill="#FFCF7A"/>';
  // road film: salt and slush thrown up by the two wheels, in streaks, heaviest at the corners, gone by the handle
  let film = '<g clip-path="url(#v-clip-m)">';
  film += '<rect x="0" y=".8" width="2" height="1.5" fill="url(#v-film)" filter="url(#m-streak-v)"/>';
  film += '<rect x="0" y="1.0" width="2" height="1.3" fill="url(#v-film-x)" filter="url(#m-streak-v2)"/>';
  film += '<rect x="0" y="1.55" width="2" height=".75" fill="#C6D2DD" opacity=".26" filter="url(#m-speck)"/></g>';
  return { base, film, glow, beacon, haz };
}

// the two closed doors, on the same drawing as the body
export function vanDoors(p, o = {}) {
  const d = VAN.door;
  let s = '';
  s += `<rect x="${d.x0 - 0.012}" y="${d.y0 - 0.012}" width="${d.x1 - d.x0 + 0.024}" height="${d.y1 - d.y0 + 0.024}" rx=".075" fill="#151B21"/>`;
  s += `<rect x="${d.x0}" y="${d.y0}" width="${(d.x1 - d.x0) / 2 - 0.006}" height="${d.y1 - d.y0}" rx=".06" fill="url(#v-paint)"/><rect x="1.006" y="${d.y0}" width="${(d.x1 - d.x0) / 2 - 0.006}" height="${d.y1 - d.y0}" rx=".06" fill="url(#v-paint)"/>`;
  // pressed panels
  [[0.27, 0.66], [1.07, 0.66]].forEach(([x, w]) => {
    s += `<rect x="${x}" y=".25" width="${w}" height=".8" rx=".05" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".014"/><rect x="${x + 0.008}" y=".258" width="${w}" height=".8" rx=".05" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".008"/>`;
    s += `<rect x="${x}" y="1.14" width="${w}" height=".76" rx=".05" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".014"/><rect x="${x + 0.008}" y="1.148" width="${w}" height=".76" rx=".05" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".008"/>`;
  });
  // hinges, the handle and its lock
  [0.36, 1.06, 1.8].forEach((y) => { s += `<rect x="${d.x0 - 0.03}" y="${y}" width=".055" height=".11" rx=".012" fill="#12171C"/><rect x="${d.x1 - 0.025}" y="${y}" width=".055" height=".11" rx=".012" fill="#12171C"/>`; });
  s += '<rect x="1.035" y="1.0" width=".1" height=".25" rx=".025" fill="#0D1115"/><rect x="1.052" y="1.03" width=".066" height=".15" rx=".015" fill="#232B33"/><rect x="1.058" y="1.036" width=".02" height=".138" rx=".01" fill="#4B5660"/><circle cx="1.085" cy="1.215" r=".014" fill="#59646E"/>';
  if (o.lettering !== false) {
    s += `<g transform="translate(.3 .56) scale(.001)" fill="${p.ink}" font-family="Archivo, sans-serif" style="font-stretch:78%">`;
    s += '<text font-size="255" font-weight="800" letter-spacing="-4" y="0">DK</text>';
    s += '<text font-size="118" font-weight="700" letter-spacing="1" y="132">Services</text>';
    s += '</g>';
  }
  return s;
}

const vanDefs = (p) => `
  <linearGradient id="v-paint" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.2">
    <stop offset="0" stop-color="${p.hi}"/><stop offset=".5" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.lo}"/>
  </linearGradient>
  <linearGradient id="v-round" gradientUnits="userSpaceOnUse" x1="0" x2="2" y1="0" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/>
  </linearGradient>
  <linearGradient id="v-dome" gradientUnits="userSpaceOnUse" x1=".94" x2="1.06" y1="0" y2="0">
    <stop offset="0" stop-color="#6B3A04"/><stop offset=".4" stop-color="#C87708"/><stop offset="1" stop-color="#4A2802"/>
  </linearGradient>
  <linearGradient id="v-rim-amber" gradientUnits="userSpaceOnUse" x1="0" x2="2" y1="0" y2="0">
    <stop offset="0" stop-color="#FFB02E" stop-opacity=".15"/><stop offset=".5" stop-color="#FFD27A" stop-opacity="1"/><stop offset="1" stop-color="#FFB02E" stop-opacity=".15"/>
  </linearGradient>
  <radialGradient id="v-top-amber" gradientUnits="userSpaceOnUse" cx="1" cy="-.3" r="1.5">
    <stop offset="0" stop-color="#FFBE4A" stop-opacity=".7"/><stop offset=".45" stop-color="#F59A12" stop-opacity=".22"/><stop offset="1" stop-color="#F59A12" stop-opacity="0"/>
  </radialGradient>
`;
// The side of the van, drawn flat. x runs from the back doors (0) to the nose, y down from the roof line.
// sd: -1 is the road side (fuel flap), +1 the kerb side (sliding door).
const SIDE = 'M0 2.2V.17Q0 .02 .15 0H3.72Q4.08 0 4.32 .13L5 .88Q5.1 .98 5.32 1.03L5.7 1.12Q5.88 1.17 5.9 1.4V2.2Z';
function vanSide(sd, o = {}) {
  const L = VAN.len, gnd = VAN.top;
  let base = '', film = '', glow = '', beacon = '', haz = '';
  base += '<rect x=".4" y="2.05" width="5.2" height=".4" fill="#040507"/>';
  base += `<path d="${SIDE}" fill="url(#v-side)"/><path d="${SIDE}" fill="url(#v-side-len)"/>`;
  // glass in the cab door, with a little sky in it
  base += '<path d="M4 .2H4.26Q4.34 .2 4.4 .27L4.9 .82Q4.93 .86 4.86 .86H4.04Q4 .86 4 .82Z" fill="#05070A"/>';
  glow += '<path d="M4.03 .23H4.25L4.52 .52H4.03Z" fill="#3B5A86" opacity=".3"/>';
  // seams: the cab door, then the sliding door on the kerb side or the fuel flap on the road side
  base += '<path d="M3.9 .1V1.95M5 .9V2.05" stroke="#0E1419" stroke-width=".014" fill="none"/>';
  if (sd > 0) base += '<path d="M2.2 .1V1.98M2.2 .16H3.9M2.3 1.06H3.86" stroke="#0E1419" stroke-width=".012" fill="none" opacity=".85"/><rect x="3.62" y="1.14" width=".16" height=".045" rx=".02" fill="#0C1014"/>';
  else base += '<rect x="1.75" y="1.22" width=".2" height=".22" rx=".04" fill="none" stroke="#0E1419" stroke-width=".012"/>';
  base += '<rect x="4.06" y="1.14" width=".16" height=".045" rx=".02" fill="#0C1014"/>';
  // pressed lines along the panel, a catch of sky along the shoulder and down the rear corner
  base += '<path d="M.1 1.12H3.86" stroke="#000" stroke-opacity=".3" stroke-width=".016"/><path d="M.1 1.136H3.86" stroke="#fff" stroke-opacity=".12" stroke-width=".01"/><path d="M.1 1.76H3.86" stroke="#000" stroke-opacity=".28" stroke-width=".016"/>';
  base += '<rect x=".1" y=".06" width="3.7" height=".045" fill="#fff" opacity=".1"/><rect x="0" y=".2" width=".03" height="1.85" fill="#fff" opacity=".2"/>';
  // the tail lamp wraps round the corner, the marker lamp sits low behind the wheel
  base += '<rect x="0" y=".8" width=".07" height=".8" rx=".02" fill="#5E0F0B"/><rect x=".26" y="1.57" width=".1" height=".05" rx=".01" fill="#7A3E05"/>';
  glow += '<rect x=".005" y=".82" width=".05" height=".27" rx=".02" fill="#FF4A30" opacity=".9"/><ellipse cx=".03" cy=".95" rx=".3" ry=".36" fill="url(#g-red)" opacity=".5"/>';
  haz += '<circle cx=".31" cy="1.595" r=".5" fill="url(#g-amber)" opacity=".7"/><rect x=".26" y="1.57" width=".1" height=".05" rx=".01" fill="#FFE2A0"/><rect x="0" y="1.13" width=".07" height=".22" fill="#FFD98A"/>';
  // the lamp at the nose
  base += '<path d="M5.72 1.19H5.86Q5.9 1.3 5.9 1.42H5.74Z" fill="#59626A"/>';
  if (o.head) glow += '<path d="M5.72 1.19H5.86Q5.9 1.3 5.9 1.42H5.74Z" fill="#FFF9EA"/><ellipse cx="5.88" cy="1.3" rx=".5" ry=".4" fill="url(#g-white)" opacity=".8"/>';
  // wheels in their arches, the black sill between them, the bumper ends
  [1.2, 4.75].forEach((x) => {
    base += `<path d="M${x - 0.53} 2.21A.53 .53 0 0 1 ${x + 0.53} 2.21Z" fill="#030405"/><path d="M${x - 0.53} 2.21A.53 .53 0 0 1 ${x + 0.53} 2.21" fill="none" stroke="#1B2229" stroke-width=".03"/>`;
    const w = wheel2(x, gnd - 0.37, 0.37, { rim: 0.215, holes: 5, cap: 0.28 });
    base += w.base; film += w.film;
  });
  base += '<rect x="0" y="2" width=".66" height=".2" fill="#0C1014"/><rect x="1.74" y="2" width="2.48" height=".2" fill="#0C1014"/><rect x="5.28" y="2" width=".62" height=".2" fill="#0C1014"/>';
  base += '<rect x="-.03" y="2.08" width=".1" height=".2" rx=".02" fill="#0F1317"/><rect x="5.84" y="1.86" width=".1" height=".3" rx=".03" fill="#0F1317"/>';
  // snow lying along the roof edge
  base += '<path d="M.16 .012C.8-.06 1.5-.03 2.2-.05S3.3-.02 3.74 .012V.05H.16Z" fill="#8B9BAB"/>';
  beacon += '<path d="M.16 .012C.8-.06 1.5-.03 2.2-.05S3.3-.02 3.74 .012V.05H.16Z" fill="#FFC96A" opacity=".9"/>';
  // road film: a streaked band along the sills, and a tail thrown back and up behind each wheel
  film += '<g clip-path="url(#v-side-clip)">';
  film += `<rect x="0" y="1.15" width="${L}" height="1.05" fill="url(#v-film-side)" filter="url(#m-streak-h)"/>`;
  [1.2, 4.75].forEach((x, i) => {
    film += `<path d="M${x + 0.1} 2.02L${r3(x - 1.5)} 1.7V2.4L${x + 0.1} 2.3Z" fill="url(#v-tail-${i})" filter="url(#m-streak-h)" transform="rotate(21 ${x} 2.2)"/>`;
  });
  film += `<rect x="0" y="1.5" width="${L}" height=".7" fill="#C6D2DD" opacity=".24" filter="url(#m-speck)"/></g>`;
  // the beacon on the side: a wash down from the roof edge, strongest near the back
  beacon += `<path d="${SIDE}" fill="url(#v-side-amber)"/>`;
  return { base, film, glow, beacon, haz };
}

// The nose of the van, seen from in front, in three flat pieces: the grille and bumper standing up, the bonnet
// lying nearly flat, the windscreen leaning back. x runs from the viewer's left, y down each piece, in metres.
const NOSE = { roofZ: 3.72, headZ: 4.32, headY: 2.49, cowlZ: 5.0, cowlY: 1.74, lipY: 1.45, lampY: 1.3, lampX: 0.74 };
function vanNose(o = {}) {
  const lip = NOSE.lipY;
  // grille plane: from the bonnet's lip down to the ground
  let g = '', gl = '';
  g += '<path d="M.02 .1Q.02 0 .14 0H1.86Q1.98 0 1.98 .1V1.03H.02Z" fill="url(#v-nose)"/>';
  g += '<rect x=".52" y=".05" width=".96" height=".42" rx=".05" fill="#05070A"/>';
  for (let i = 0; i < 4; i++) g += `<rect x=".56" y="${r3(0.1 + i * 0.09)}" width=".88" height=".03" fill="#232A31"/>`;
  g += '<rect x=".07" y=".04" width=".4" height=".25" rx=".05" fill="#4E5861"/><rect x="1.53" y=".04" width=".4" height=".25" rx=".05" fill="#4E5861"/>';
  g += '<rect x="-.03" y=".56" width="2.06" height=".38" rx=".06" fill="#1D242B"/><rect x=".6" y=".7" width=".8" height=".14" rx=".03" fill="#050607"/><rect x=".84" y=".59" width=".32" height=".15" rx=".012" fill="#8F9AA4"/>';
  if (o.head) {
    gl += '<rect x=".09" y=".06" width=".36" height=".21" rx=".04" fill="#FFFBF0"/><rect x="1.55" y=".06" width=".36" height=".21" rx=".04" fill="#FFFBF0"/>';
    gl += '<rect x=".06" y=".34" width=".2" height=".05" rx=".02" fill="#FFB02E"/><rect x="1.74" y=".34" width=".2" height=".05" rx=".02" fill="#FFB02E"/>';
    gl += '<rect x="0" y=".54" width="2" height=".07" fill="#FFF1CF" opacity=".3"/>';
  }
  // bonnet: lit by the sky, a crease down the middle, snow lying against the screen
  let b = '<path d="M0 0H2V.86Q2 .95 1.9 .95H.1Q0 .95 0 .86Z" fill="url(#v-bonnet)"/>';
  b += '<path d="M1 .05V.93" stroke="#000" stroke-opacity=".25" stroke-width=".014"/><path d="M0 .04C.4 .1 .7 .05 1 .09S1.6 .05 2 .04V0H0Z" fill="#9FB0C2"/>';
  // windscreen: the pillars, the glass, the wipers, a little sky caught in it
  const wl = Math.hypot(NOSE.headY - NOSE.cowlY, NOSE.cowlZ - NOSE.headZ);
  let w = `<path d="M.1 0H1.9L2 ${r3(wl)}H0Z" fill="${mix(o.paint ? o.paint.mid : '#66717D', '#000000', 0.35)}"/>`;
  w += `<path d="M.2 .06H1.8L1.9 ${r3(wl - 0.06)}H.1Z" fill="#04060A"/>`;
  w += `<path d="M.24 .1H1.1L.7 ${r3(wl - 0.12)}H.16Z" fill="#35527C" opacity=".3"/>`;
  w += `<path d="M.5 ${r3(wl - 0.07)}L.98 ${r3(wl - 0.32)}M1.2 ${r3(wl - 0.07)}L1.66 ${r3(wl - 0.3)}" stroke="#12171C" stroke-width=".022"/>`;
  return { grille: g, glow: gl, bonnet: b, screen: w, screenLen: wl };
}

const vanDefs2 = (p, o = {}) => {
  const d = VAN.door;
  return `
  <linearGradient id="v-side" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.2"><stop offset="0" stop-color="${mix(p.hi, '#000000', 0.16)}"/><stop offset=".45" stop-color="${p.side}"/><stop offset="1" stop-color="${p.sideFar}"/></linearGradient>
  <linearGradient id="v-side-len" gradientUnits="userSpaceOnUse" x1="0" x2="5.9" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>
  <linearGradient id="v-side-amber" gradientUnits="userSpaceOnUse" x1="0" x2="1.6" y1="0" y2="1.5"><stop offset="0" stop-color="#FFB84A" stop-opacity=".6"/><stop offset=".3" stop-color="#F59A12" stop-opacity=".2"/><stop offset="1" stop-color="#F59A12" stop-opacity=".04"/></linearGradient>
  <linearGradient id="v-film-side" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1.15" y2="2.2"><stop offset="0" stop-color="#AEBCCB" stop-opacity="0"/><stop offset=".45" stop-color="#AEBCCB" stop-opacity=".24"/><stop offset="1" stop-color="#C2CED9" stop-opacity=".66"/></linearGradient>
  ${[1.2, 4.75].map((x, i) => `<linearGradient id="v-tail-${i}" gradientUnits="userSpaceOnUse" x1="${x}" x2="${x - 1.5}" y1="0" y2="0"><stop offset="0" stop-color="#C6D2DD" stop-opacity=".62"/><stop offset=".5" stop-color="#B9C6D3" stop-opacity=".3"/><stop offset="1" stop-color="#AEBCCB" stop-opacity="0"/></linearGradient>`).join('')}
  <clipPath id="v-side-clip"><path d="${SIDE}"/></clipPath>
  <linearGradient id="v-film" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=".8" y2="2.2"><stop offset="0" stop-color="#AEBCCB" stop-opacity="0"/><stop offset=".5" stop-color="#AEBCCB" stop-opacity=".24"/><stop offset="1" stop-color="#C6D2DD" stop-opacity=".7"/></linearGradient>
  <linearGradient id="v-film-x" gradientUnits="userSpaceOnUse" x1="0" x2="2" y1="0" y2="0"><stop offset="0" stop-color="#C6D2DD" stop-opacity=".6"/><stop offset=".3" stop-color="#C6D2DD" stop-opacity=".05"/><stop offset=".7" stop-color="#C6D2DD" stop-opacity=".05"/><stop offset="1" stop-color="#C6D2DD" stop-opacity=".6"/></linearGradient>
  <clipPath id="v-clip-m"><path clip-rule="evenodd" d="${BODY}${o.doors === 'open' ? `M${d.x0 - 0.04} ${d.y0 - 0.04}H${d.x1 + 0.04}V${d.y1 + 0.04}H${d.x0 - 0.04}Z` : ''}"/></clipPath>
  <linearGradient id="t-side" gradientUnits="userSpaceOnUse" x1="0" x2="16.15" y1="0" y2="0"><stop offset="0" stop-color="#4A5766"/><stop offset=".3" stop-color="#323F4E"/><stop offset="1" stop-color="#182435"/></linearGradient>
  <linearGradient id="t-side-v" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.95"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
  <linearGradient id="t-frost" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.95"><stop offset="0" stop-color="#B4C2D2" stop-opacity=".5"/><stop offset=".5" stop-color="#A9B8C8" stop-opacity=".14"/><stop offset="1" stop-color="#A9B8C8" stop-opacity=".3"/></linearGradient>
  <linearGradient id="t-spray" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1.45" y2="2.95"><stop offset="0" stop-color="#AEBCCB" stop-opacity="0"/><stop offset=".6" stop-color="#B9C6D3" stop-opacity=".22"/><stop offset="1" stop-color="#C2CED9" stop-opacity=".5"/></linearGradient>
  <radialGradient id="t-headwash" gradientUnits="userSpaceOnUse" cx="1.3" cy="2.35" r="2.7"><stop offset="0" stop-color="#FFF4DA" stop-opacity=".62"/><stop offset=".45" stop-color="#FFF1CF" stop-opacity=".3"/><stop offset="1" stop-color="#FFF1CF" stop-opacity=".07"/></radialGradient>
  <linearGradient id="v-nose" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1.03"><stop offset="0" stop-color="${mix(p.mid, '#000000', 0.08)}"/><stop offset="1" stop-color="${mix(p.lo, '#000000', 0.2)}"/></linearGradient>
  <linearGradient id="v-bonnet" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2=".95"><stop offset="0" stop-color="${mix(p.hi, '#0E1D33', 0.35)}"/><stop offset="1" stop-color="${mix(p.mid, '#0E1D33', 0.3)}"/></linearGradient>
  <linearGradient id="t-rake" gradientUnits="userSpaceOnUse" x1="0" x2="5" y1="0" y2="0"><stop offset="0" stop-color="#FFF1CF" stop-opacity=".2"/><stop offset=".25" stop-color="#FFF1CF" stop-opacity=".07"/><stop offset="1" stop-color="#FFF1CF" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-trailer-frame" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.95"><stop offset="0" stop-color="#3B454F"/><stop offset="1" stop-color="#1F262D"/></linearGradient>
  <linearGradient id="g-trailer-door" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="2.95"><stop offset="0" stop-color="#58636E"/><stop offset=".6" stop-color="#434D57"/><stop offset="1" stop-color="#2C343C"/></linearGradient>
  <linearGradient id="g-caked" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="3.2"><stop offset="0" stop-color="#AEBDCB" stop-opacity=".3"/><stop offset=".6" stop-color="#B9C7D4" stop-opacity=".7"/><stop offset="1" stop-color="#C6D2DE" stop-opacity=".95"/></linearGradient>
  <linearGradient id="g-amber-wash" gradientUnits="userSpaceOnUse" x1="0" x2="2.6" y1="0" y2="0"><stop offset="0" stop-color="#FFB02E" stop-opacity=".1"/><stop offset=".6" stop-color="#FFB02E" stop-opacity=".18"/><stop offset="1" stop-color="#FFB02E" stop-opacity=".22"/></linearGradient>
`;
};

// what the headlights put on the snow ahead of the van; drawn before anything stands on it
function headPool(c, reach = 30) {
  const L = VAN.len;
  let s = '';
  [[2.0, 1.5, 0.55], [3.9, 2.2, 0.5], [6.4, 3.1, 0.36], [9.6, 4.2, 0.22], [14, 5.6, 0.13], [20, 7, 0.08]].forEach(([d, r, op]) => {
    if (d - r * 0.4 < reach) s += ell(onSnow(c, 0, L + d, r), `fill="url(#g-pool)" opacity="${op}"`);
  });
  // the drifts stand out where the light rakes across them
  const e = onSnow(c, 0, L + 5.2, 6);
  s += `<g opacity=".55"><ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="url(#g-pool)" filter="url(#drift)"/></g>`;
  return G(s);
}

// The van itself is not drawn here any more. It is a 3D model (van3d.mjs), photographed from this plate's
// camera in three lights: as it stands, by its beacon alone, and by its hazard lamps alone. What stays here is
// everything the van does to the scene: light on the snow, the beams, the beacon's glow in the falling snow.
export const BEACON = { y: VAN.top + 0.315, z: 0.38 };
export const vanJobs = [];
function van(c, o = {}) {
  const top = VAN.top, L = VAN.len;
  const sd = c.x < -1 ? -1 : c.x > 1 ? 1 : 0;
  const key = o.key || 'van';
  if (!vanJobs.some((j) => j.key === key)) vanJobs.push({ key, cam: { x: c.x, y: c.y, z: c.z, yaw: c.yaw || 0, f: c.f, ox: c.ox, oy: c.oy }, head: !!o.head, doors: o.doors === 'open' ? 'open' : 'shut' });
  const shot = (pass, cls) => `<g class="${cls}"><image href="van-${key}-${pass}.png" x="0" y="0" width="${W}" height="${H}"/></g>`;
  let s = '';
  // what the beacon and the lamps put on the snow around the van
  // close up the light on the ground would wash the picture out, so it eases off as the lens comes in
  const near = 0.34 + 0.66 * c01((c.depth(0, 0) - 3.4) / 4.6);
  s += Lb(ell(onSnow(c, 0, 1.2, 9), `fill="url(#g-amber-snow)" opacity="${0.3 * near}"`));
  s += Lb(ell(onSnow(c, 0, 0.2, 5), `fill="url(#g-amber-snow)" opacity="${0.6 * near}"`));
  s += Lb(ell(onSnow(c, sd * 2.0, 0.4, 2.6), `fill="url(#g-amber-snow)" opacity="${0.6 * near}"`));
  s += G(ell(onSnow(c, 0, 0.2, 6), `fill="url(#g-amber-snow)" opacity="${0.1 * near}"`));
  s += G(ell(onSnow(c, 0, -0.9, 1.7), 'fill="url(#g-red)" opacity=".3"'));
  s += Lh(ell(onSnow(c, 0, -1.2, 5), 'fill="url(#g-amber-snow)" opacity=".6"'));
  // the drifts catch the beacon on their near sides
  { const e = onSnow(c, 0, 0.4, 5.5); s += Lb(`<g opacity="${0.5 * near}"><ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="url(#g-amber-snow)" filter="url(#drift-a)"/></g>`); }
  // the van, then whatever shows through its open doors, then its own lights
  s += shot('base', 'B');
  if (c.z < 0) {
    if (o.inside) s += B(o.inside(c));
    if (o.spill) s += `<g class="Ls">${o.spill(c)}</g>`;
  }
  s += shot('beacon', 'Lb') + shot('haz', 'Lh');
  if (o.head) {
    // the beams in the falling snow, and the lamps themselves
    const reach = o.reach || 13;
    const fr = rng(51);
    let cones = '', dots = '', lamps = '';
    [-NOSE.lampX, NOSE.lampX].forEach((x) => {
      const [x0, y0] = c.P(x, NOSE.lampY, L + 0.05), [x1, y1] = c.P(x * 1.5, 0.9, L + reach);
      const id = `beam${x < 0 ? 'a' : 'b'}`;
      cones += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop offset="0" stop-color="#FFF6DD" stop-opacity=".55"/><stop offset=".4" stop-color="#FFF1CF" stop-opacity=".2"/><stop offset="1" stop-color="#FFF1CF" stop-opacity=".05"/></linearGradient>`;
      cones += pg(c, [[x, NOSE.lampY, L + 0.05], [x * 1.5, 2.5, L + reach], [x * 1.5, 0.02, L + reach]], `fill="url(#${id})" filter="url(#b16)"`);
      for (let i = 0; i < 90; i++) {
        const t = fr() ** 1.3, z = L + 0.4 + t * (reach - 0.6);
        const px = x * (1 + 0.5 * t) + (fr() - 0.5) * (0.3 + 1.6 * t), py = NOSE.lampY - 0.25 * t + (fr() - 0.5) * (0.2 + 1.9 * t);
        if (py < 0.03) continue;
        const [X, Y] = c.P(px, py, z);
        dots += `<circle cx="${X}" cy="${Y}" r="${r1(0.9 + fr() * 2.2)}" fill="#FFF8E6" opacity="${r3((1 - t) * (0.3 + fr() * 0.6))}"/>`;
      }
      const sc = c.s(L, x);
      lamps += `<circle cx="${x0}" cy="${y0}" r="${r1(4.4 * sc)}" fill="url(#g-white)" opacity=".5"/><circle cx="${x0}" cy="${y0}" r="${r1(1.5 * sc)}" fill="url(#g-white)"/><circle cx="${x0}" cy="${y0}" r="${r1(0.13 * sc)}" fill="#FFFFFF"/>`;
      lamps += `<path d="M${r1(x0 - 2.6 * sc)} ${y0}L${x0} ${r1(y0 - 0.02 * sc)}L${r1(x0 + 2.6 * sc)} ${y0}L${x0} ${r1(y0 + 0.02 * sc)}Z" fill="#FFF8E6" opacity=".55"/>`;
    });
    { const [ax, ay] = c.P(0, NOSE.lampY - 0.1, L + 0.2), [bx2, by2] = c.P(0, NOSE.lampY - 0.5, L + Math.min(reach, 7)); const sc = c.s(L, 0);
      const len = Math.hypot(bx2 - ax, by2 - ay), ang = (Math.atan2(by2 - ay, bx2 - ax) * 180) / Math.PI;
      cones += `<ellipse cx="${r1((ax + bx2) / 2)}" cy="${r1((ay + by2) / 2)}" rx="${r1(len * 0.62)}" ry="${r1(0.75 * sc)}" transform="rotate(${r1(ang)} ${r1((ax + bx2) / 2)} ${r1((ay + by2) / 2)})" fill="url(#g-white)" opacity=".34"/>`; }
    s += G(cones + dots + lamps);
  }
  // the beacon's glow: a hot core, a halo, and a veil of lit snow in the air round it
  const vs = c.s(BEACON.z, 0);
  const [bx, by] = c.P(0, BEACON.y, BEACON.z);
  s += Lb(`<circle cx="${bx}" cy="${by}" r="${r1(2.2 * vs)}" fill="url(#g-amber)" opacity=".2"/><circle cx="${bx}" cy="${by}" r="${r1(1.05 * vs)}" fill="url(#g-amber)" opacity=".85"/><circle cx="${bx}" cy="${by}" r="${r1(0.3 * vs)}" fill="url(#g-amber)"/>`);
  s += Lb(`<path d="M${r1(bx - 0.8 * vs)} ${by}L${bx} ${r1(by - 0.011 * vs)}L${r1(bx + 0.8 * vs)} ${by}L${bx} ${r1(by + 0.011 * vs)}Z" fill="#FFE2A0" opacity=".45"/>`);
  const fr = rng(77);
  let flakes = '';
  for (let i = 0; i < 210; i++) {
    const a = fr() * Math.PI * 2, d = (0.12 + fr() ** 1.6 * 3.6) * vs;
    flakes += `<circle cx="${r1(bx + Math.cos(a) * d)}" cy="${r1(by + Math.sin(a) * d * 0.82)}" r="${r1(0.8 + fr() * 2.4)}" fill="#FFDFA0" opacity="${r3(Math.max(0.06, (1 - d / (3.8 * vs)) * (0.3 + fr() * 0.7)))}"/>`;
  }
  s += Lb(flakes);
  return s;
}

// ------------------------------------------------------------------ one outdoor plate
// o.rig: draw the truck. o.vanOpts: passed to the van. o.vanZ: slide the van along the shoulder.
// Returns the drawing (a stack of svgs) and the points the page needs, in percent of the plate.
export function outdoor(cam, o = {}) {
  const c = camera(cam);
  const vo = o.vanOpts || {};
  const cv = o.vanZ ? c.at(o.vanZ) : c;
  const p = { hi: '#8C98A4', mid: '#66717D', lo: '#3F4852', side: '#4A5562', sideFar: '#2A333D', ink: '#111920', ...(vo.paint || {}) };
  const defs = `<defs>${sharedDefs()}${vanDefs(p)}${vanDefs2(p, vo)}
    <linearGradient id="g-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#172C4C"/><stop offset=".3" stop-color="#162943"/><stop offset="1" stop-color="#1B2E48"/></linearGradient>
    <linearGradient id="g-road" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c.oy}" y2="${H}"><stop offset="0" stop-color="#0E1929"/><stop offset=".18" stop-color="#080E18"/><stop offset="1" stop-color="#070B11"/></linearGradient>
    <linearGradient id="g-snow" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c.oy}" y2="${H}"><stop offset="0" stop-color="#172A46"/><stop offset=".3" stop-color="#20344F"/><stop offset="1" stop-color="#2B405C"/></linearGradient>
    <linearGradient id="g-bank" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c.oy}" y2="${H}"><stop offset="0" stop-color="#132238"/><stop offset="1" stop-color="#1B2C44"/></linearGradient>
    ${c.yaw === 0 ? `<clipPath id="i-door"><rect x="${VAN.door.x0}" y="${VAN.door.y0}" width="${VAN.door.x1 - VAN.door.x0}" height="${VAN.door.y1 - VAN.door.y0}" rx=".06" transform="${c.front(0, -1, VAN.top)}"/></clipPath>` : ''}
    ${o.extraDefs || ''}
    <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
  </defs>`;
  let s = place(c, o);
  if (vo.head) s += headPool(cv, vo.reach || 30);
  if (o.rig !== false) s += rig(c, { head: !!vo.head });
  if (o.rig !== false && o.workLight !== false) s += workLight(c);
  s += van(cv, { ...vo, paint: p });
  // lamps smeared down the packed road towards the lens
  if (o.reflect) {
    const smear = (cam, x, y, z, grad, rx, ry, op) => { const [X, Y] = cam.P(x, -y, z); return `<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${ry}" fill="url(#${grad})" opacity="${op}"/>`; };
    s += G(smear(cv, -NOSE.lampX, NOSE.lampY, VAN.len, 'g-white', 30, 170, 0.5) + smear(cv, NOSE.lampX, NOSE.lampY, VAN.len, 'g-white', 26, 150, 0.36));
    s += Lb(smear(cv, 0, BEACON.y, BEACON.z, 'g-amber', 34, 230, 0.6));
    s += Lh(smear(c, -1.14, 1.25, TR.z0, 'g-red', 40, 170, 0.7));
    s += G(smear(c, -1.14, 1.25, TR.z0, 'g-red', 26, 120, 0.3));
  }
  // haze low over the ground, snow in the air, and the corners falling off
  s += G(`<rect x="0" y="${c.oy - 90}" width="${W}" height="220" fill="#16294A" opacity=".42" filter="url(#b40)"/>`);
  const fr = rng(9);
  let flakes = '';
  for (let i = 0; i < 170; i++) { const big = fr() < 0.16; flakes += `<circle cx="${r1(fr() * W)}" cy="${r1(fr() * H)}" r="${r1(big ? 3 + fr() * 5 : 0.8 + fr() * 1.8)}" fill="#DCE6EE" opacity="${r3(big ? 0.05 + fr() * 0.08 : 0.12 + fr() * 0.4)}"${big ? ' filter="url(#b2)"' : ''}/>`; }
  s += G(flakes);
  s += G(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  const html = `<div class="plate">${OPEN}${defs}${s}</svg></div>`;
  const pct = ([x, y]) => [r3((x / W) * 100), r3((y / H) * 100)];
  const rt = cv.P(0, VAN.top, 0), rb = cv.P(0, 0, 0);
  return {
    html,
    points: {
      vanish: pct([c.ox, c.oy]),
      beacon: pct(cv.P(0, BEACON.y, BEACON.z)),
      rear: { tl: pct(cv.P(-1, VAN.top, 0)), br: pct(cv.P(1, 0, 0)) },
      rearC: pct([(rt[0] + rb[0]) / 2, (rt[1] + rb[1]) / 2]),
      rearH: r3(((rb[1] - rt[1]) / H) * 100),
      door: { tl: pct(cv.P(-1 + VAN.door.x0, VAN.top - VAN.door.y0, 0)), br: pct(cv.P(-1 + VAN.door.x1, VAN.top - VAN.door.y1, 0)) },
      pxPerM: r3((cv.s(0, 0) / W) * 100),
      camDist: r3(cv.depth(0, 0)),
    },
  };
}

export const CAMS = {
  // the hero: back and to the kerb side of the van, turned towards it, the trailer ahead
  a: { x: 5.6, y: 1.8, z: -7.6, yaw: -40.6, f: 2600, ox: 1200, oy: 720, fogAt: 90 },
  // the doors: standing at the back of the van, a step to the right of its centre line, square on
  b: { x: 0.45, y: 1.45, z: -3.4, f: 1530, ox: 1702.5, oy: 780, fogAt: 70 },
  // the call: from across the highway, square to the shoulder. The trailer's back end on the left, the van
  // pulling in on the right with its headlights on the trailer doors.
  c: { x: -12.5, y: 1.5, z: 6.5, yaw: 95, f: 1880, ox: 1200, oy: 880, fogAt: 90 },
  // the close: the hero's side again, further back and a little higher, the truck gone
  z: { x: 7.2, y: 2.2, z: -11.5, yaw: -40.7, f: 2500, ox: 1200, oy: 790, fogAt: 110 },
};
