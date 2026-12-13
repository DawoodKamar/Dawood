// The inside of the van, seen through the open back doors, and the inner faces of the two doors.
// Same model and camera rules as scene.mjs. The doorway is x -0.8..0.8, y 0.62..2.46 at z = 0.
import { VAN, rng } from './scene.mjs';

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;

const BIN = {
  y: ['#E0B332', '#A8801A', '#6E540F'],
  b: ['#3A70AE', '#27507F', '#183352'],
  r: ['#C6443A', '#8F2B24', '#5C1B17'],
  k: ['#3A4046', '#24292E', '#14171A'],
};

export const interiorDefs = () => `
  <linearGradient id="i-wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8E897C"/><stop offset=".5" stop-color="#6F6B61"/><stop offset="1" stop-color="#45423C"/></linearGradient>
  <linearGradient id="i-ceil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4A4740"/><stop offset="1" stop-color="#8C8676"/></linearGradient>
  <linearGradient id="i-floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3B3934"/><stop offset=".5" stop-color="#26262A"/><stop offset="1" stop-color="#131417"/></linearGradient>
  <linearGradient id="i-post" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#C9CCC8"/><stop offset=".5" stop-color="#8F9493"/><stop offset="1" stop-color="#4C5052"/></linearGradient>
  <linearGradient id="i-steel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#A9AEAD"/><stop offset=".12" stop-color="#8A908F"/><stop offset="1" stop-color="#565B5D"/></linearGradient>
  <linearGradient id="i-red" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C8473C"/><stop offset=".15" stop-color="#A9362D"/><stop offset="1" stop-color="#6B1F1A"/></linearGradient>
  <linearGradient id="i-can" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  <radialGradient id="i-lamp"><stop offset="0" stop-color="#FFF4DA" stop-opacity=".95"/><stop offset=".25" stop-color="#FFE3AC" stop-opacity=".45"/><stop offset="1" stop-color="#FFD890" stop-opacity="0"/></radialGradient>
  <radialGradient id="i-shade" cx=".5" cy=".18" r=".95"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#050302" stop-opacity=".45"/><stop offset="1" stop-color="#050302" stop-opacity=".78"/></radialGradient>
  <linearGradient id="i-spill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE0A8" stop-opacity=".75"/><stop offset="1" stop-color="#FFD890" stop-opacity="0"/></linearGradient>
  <linearGradient id="d-skin" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#B5B0A2"/><stop offset=".6" stop-color="#989487"/><stop offset="1" stop-color="#6E6A60"/></linearGradient>
  <linearGradient id="d-well" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5E5B53"/><stop offset=".2" stop-color="#7A766B"/><stop offset="1" stop-color="#8A8678"/></linearGradient>
  <linearGradient id="d-chrome" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6F7578"/><stop offset=".3" stop-color="#F2F3EE"/><stop offset=".6" stop-color="#A4A9AA"/><stop offset="1" stop-color="#4A4F52"/></linearGradient>
`;

// one open-fronted parts bin, drawn flat: x, y is its top left, w by h
const bin = (x, y, w, h, tone, seed) => {
  const [hi, mid, lo] = BIN[tone];
  const r = rng(seed);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".008" fill="${lo}"/>`;
  s += `<rect x="${r3(x + 0.008)}" y="${r3(y + 0.006)}" width="${r3(w - 0.016)}" height="${r3(h * 0.42)}" fill="#0C0B09"/>`;
  // what is in it: a few bright edges catching the lamp
  for (let i = 0; i < 5; i++) s += `<rect x="${r3(x + 0.02 + r() * (w - 0.06))}" y="${r3(y + h * 0.2 + r() * h * 0.16)}" width="${r3(0.014 + r() * 0.03)}" height=".008" fill="#C9C3B0" opacity="${r3(0.25 + r() * 0.5)}" transform="rotate(${Math.round(r() * 50 - 25)} ${r3(x + w / 2)} ${r3(y + h * 0.3)})"/>`;
  s += `<path d="M${x} ${r3(y + h * 0.42)}h${w}v${r3(h * 0.58)}h${-w}z" fill="${mid}"/>`;
  s += `<path d="M${x} ${r3(y + h * 0.42)}h${w}v${r3(h * 0.1)}h${-w}z" fill="${hi}"/>`;
  s += `<rect x="${r3(x + w * 0.28)}" y="${r3(y + h * 0.62)}" width="${r3(w * 0.44)}" height="${r3(h * 0.2)}" rx=".004" fill="#E9E5D8"/>`;
  s += `<rect x="${r3(x + w * 0.33)}" y="${r3(y + h * 0.69)}" width="${r3(w * 0.24)}" height=".006" fill="#26282A" opacity=".7"/>`;
  return s;
};

export function interior(c) {
  const q = (a, attrs) => `<polygon points="${a.map((p) => c.P(...p).join(',')).join(' ')}" ${attrs}/>`;
  const L = -0.88, R = 0.88, FL = 0.62, CE = 2.5, ZB = 3.3;
  const fx = (z, x0, y0) => c.front(z, x0, y0);
  let s = '';

  // ---- the bulkhead behind the seats
  let b = `<rect x="0" y="0" width="${R - L}" height="${CE - FL}" fill="url(#i-wall)"/>`;
  b += '<rect x=".44" y=".2" width=".9" height=".46" rx=".02" fill="#17191B"/>';
  for (let i = 1; i < 12; i++) b += `<rect x="${r3(0.44 + i * 0.075)}" y=".2" width=".006" height=".46" fill="#5E5B53"/>`;
  for (let i = 1; i < 6; i++) b += `<rect x=".44" y="${r3(0.2 + i * 0.077)}" width=".9" height=".006" fill="#5E5B53"/>`;
  b += '<rect x=".4" y=".74" width=".98" height=".03" fill="#3E3C37"/>';
  // an air line coiled on a hook, and a high-visibility vest
  [0.19, 0.155, 0.12].forEach((r, i) => { b += `<circle cx=".68" cy="1.06" r="${r}" fill="none" stroke="${['#2F67AA', '#27578F', '#1F4572'][i]}" stroke-width=".032"/>`; });
  b += '<rect x=".655" y=".8" width=".05" height=".1" rx=".01" fill="#2A2C2E"/><path d="M.8 1.2c.05 .1 .04 .22 .0 .3" fill="none" stroke="#27578F" stroke-width=".026" stroke-linecap="round"/><rect x=".775" y="1.49" width=".05" height=".07" rx=".008" fill="#B8973A"/>';
  b += '<path d="M.96 .84l.1-.05q.07 .1 .14 0l.1 .05 -.02 .56h-.3z" fill="#C9D43A"/><path d="M1.06 .79q.07 .16 .14 0l.03 .015q-.1 .26 -.2 0z" fill="#7C8420"/>';
  b += '<rect x=".975" y="1.05" width=".295" height=".05" fill="#D8DCD6"/><rect x=".978" y="1.2" width=".29" height=".05" fill="#D8DCD6"/><rect x="1.108" y=".9" width=".018" height=".5" fill="#E2782A"/>';
  s += `<g transform="${fx(ZB, L, CE)}">${b}</g>`;

  // ---- ceiling with the work lamp, floor with its rubber mat, the left wall
  s += q([[L, CE, 0], [R, CE, 0], [R, CE, ZB], [L, CE, ZB]], 'fill="url(#i-ceil)"');
  [0.8, 1.6, 2.4].forEach((z) => { s += q([[L, CE - 0.005, z], [R, CE - 0.005, z], [R, CE - 0.005, z + 0.06], [L, CE - 0.005, z + 0.06]], 'fill="#3A3832"'); });
  s += q([[L, FL, 0], [R, FL, 0], [R, FL, ZB], [L, FL, ZB]], 'fill="url(#i-floor)"');
  for (let x = -0.42; x <= 0.43; x += 0.07) s += q([[x, FL + 0.002, 0.22], [x + 0.012, FL + 0.002, 0.22], [x + 0.012, FL + 0.002, ZB], [x, FL + 0.002, ZB]], 'fill="#000" opacity=".4"');
  s += q([[L, FL + 0.003, 0], [R, FL + 0.003, 0], [R, FL + 0.003, 0.2], [L, FL + 0.003, 0.2]], 'fill="url(#i-steel)"');
  for (let x = -0.78; x < 0.8; x += 0.06) s += q([[x, FL + 0.005, 0.04], [x + 0.03, FL + 0.005, 0.04], [x + 0.045, FL + 0.005, 0.16], [x + 0.015, FL + 0.005, 0.16]], 'fill="#fff" opacity=".22"');
  s += q([[L, FL, 0], [L, CE, 0], [L, CE, ZB], [L, FL, ZB]], 'fill="#5F5B52"');
  // a crate against the bulkhead
  s += `<g transform="${fx(ZB - 0.36, -0.2, FL + 0.3)}"><rect x="0" y="0" width=".4" height=".3" rx=".012" fill="#1D2023"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${r3(0.03 + i * 0.072)}" y=".04" width=".045" height=".1" fill="#0A0B0C"/><rect x="${r3(0.03 + i * 0.072)}" y=".17" width=".045" height=".1" fill="#0A0B0C"/>`).join('')}<rect x="0" y="0" width=".4" height=".028" fill="#3A3F44"/></g>`;

  // ---- shelving down the left wall, seen along its face: far end first
  const FX = -0.46;
  const levels = [1.12, 1.52, 1.9, 2.24];
  const tones = ['y', 'b', 'y', 'r', 'b', 'y', 'k', 'r', 'b', 'y'];
  // the dark of the shelves behind everything
  s += q([[FX, FL, 0.3], [FX, 2.46, 0.3], [FX, 2.46, 3.08], [FX, FL, 3.08]], 'fill="#14130F"');
  // floor level: totes at the far end, drawers at the near end
  [[2.42, 3.02], [1.78, 2.38]].forEach(([z0, z1]) => {
    s += q([[FX, FL + 0.02, z0], [FX, FL + 0.44, z0], [FX, FL + 0.44, z1], [FX, FL + 0.02, z1]], 'fill="#1F2327"');
    s += q([[FX, FL + 0.36, z0 - 0.01], [FX, FL + 0.45, z0 - 0.01], [FX, FL + 0.45, z1 + 0.01], [FX, FL + 0.36, z1 + 0.01]], 'fill="#C29A22"');
  });
  s += q([[FX, FL + 0.01, 0.34], [FX, FL + 0.47, 0.34], [FX, FL + 0.47, 1.72], [FX, FL + 0.01, 1.72]], 'fill="#3B4044"');
  for (let col = 0; col < 2; col++) for (let row = 0; row < 4; row++) {
    const z0 = 0.37 + col * 0.68, z1 = z0 + 0.64, y0 = FL + 0.03 + row * 0.11;
    s += q([[FX - 0.002, y0, z0], [FX - 0.002, y0 + 0.095, z0], [FX - 0.002, y0 + 0.095, z1], [FX - 0.002, y0, z1]], `fill="${row === 3 ? '#9EA4A5' : '#8A908F'}"`);
    s += q([[FX - 0.004, y0 + 0.06, z0 + 0.08], [FX - 0.004, y0 + 0.078, z0 + 0.08], [FX - 0.004, y0 + 0.078, z1 - 0.08], [FX - 0.004, y0 + 0.06, z1 - 0.08]], 'fill="#17191B"');
  }
  // the bin shelves
  levels.forEach((y, li) => {
    const h = li === 3 ? 0.17 : li === 2 ? 0.2 : 0.24;
    let k = li * 3;
    for (let z = 2.78; z > 0.32; z -= 0.3, k++) {
      const [hi, mid, lo] = BIN[li === 3 ? 'k' : tones[k % tones.length]];
      const z1 = z + 0.27;
      s += q([[FX, y + 0.03, z], [FX, y + 0.03 + h, z], [FX, y + 0.03 + h, z1], [FX, y + 0.03, z1]], `fill="${mid}"`);
      s += q([[FX, y + 0.03 + h * 0.62, z + 0.012], [FX, y + 0.03 + h, z + 0.012], [FX, y + 0.03 + h, z1 - 0.012], [FX, y + 0.03 + h * 0.62, z1 - 0.012]], 'fill="#0C0B09"');
      s += q([[FX, y + 0.03 + h * 0.5, z], [FX, y + 0.03 + h * 0.62, z], [FX, y + 0.03 + h * 0.62, z1], [FX, y + 0.03 + h * 0.5, z1]], `fill="${hi}"`);
      s += q([[FX - 0.002, y + 0.03 + h * 0.14, z + 0.07], [FX - 0.002, y + 0.03 + h * 0.36, z + 0.07], [FX - 0.002, y + 0.03 + h * 0.36, z1 - 0.07], [FX - 0.002, y + 0.03 + h * 0.14, z1 - 0.07]], `fill="${li === 3 ? '#C29A22' : '#E9E5D8'}"`);
      s += q([[FX, y + 0.03, z1], [FX, y + 0.03 + h, z1], [FX, y + 0.03 + h, z1 + 0.03], [FX, y + 0.03, z1 + 0.03]], `fill="${lo}" opacity=".5"`);
    }
    s += q([[FX - 0.004, y, 0.3], [FX - 0.004, y + 0.035, 0.3], [FX - 0.004, y + 0.035, 3.08], [FX - 0.004, y, 3.08]], 'fill="url(#i-steel)"');
  });
  [3.05, 2.14, 1.22].forEach((z) => { s += q([[FX - 0.006, FL, z], [FX - 0.006, 2.46, z], [FX - 0.006, 2.46, z + 0.045], [FX - 0.006, FL, z + 0.045]], 'fill="#9EA3A1"'); });

  // ---- the end of the left shelving faces the doors: a rack of bins over two drawers
  let e = '<rect x="0" y="0" width=".42" height="1.84" fill="#1B1C1D"/>';
  e += '<rect x=".04" y=".03" width=".34" height=".2" rx=".015" fill="#23262A"/><rect x=".04" y=".03" width=".34" height=".05" rx=".015" fill="#353A3F"/><rect x=".09" y=".1" width=".05" height=".07" rx=".008" fill="#D2A62A"/><rect x=".28" y=".1" width=".05" height=".07" rx=".008" fill="#D2A62A"/><rect x=".17" y=".05" width=".08" height=".02" rx=".01" fill="#0C0D0E"/>';
  const rows = [['y', 'y'], ['b', 'r'], ['y', 'b'], ['r', 'y'], ['b', 'k']];
  rows.forEach((row, i) => {
    const y = 0.265 + i * 0.205;
    e += `<rect x=".03" y="${r3(y + 0.19)}" width=".36" height=".016" fill="url(#i-steel)"/>`;
    row.forEach((t, j) => { e += bin(r3(0.04 + j * 0.172), y, 0.166, 0.188, t, i * 7 + j + 2); });
  });
  [[1.3, 0.26], [1.575, 0.265]].forEach(([y, h]) => {
    e += `<rect x=".035" y="${y}" width=".35" height="${h}" rx=".008" fill="url(#i-steel)"/><rect x=".035" y="${y}" width=".35" height=".012" fill="#D8DAD4" opacity=".55"/>`;
    e += `<rect x=".075" y="${r3(y + 0.05)}" width=".27" height=".03" rx=".012" fill="#101214"/><rect x=".075" y="${r3(y + 0.05)}" width=".27" height=".008" rx=".004" fill="#4B5054"/>`;
    e += `<rect x=".16" y="${r3(y + 0.13)}" width=".1" height=".05" rx=".004" fill="#E9E5D8"/><rect x=".175" y="${r3(y + 0.15)}" width=".055" height=".006" fill="#26282A" opacity=".7"/>`;
  });
  e += '<rect x="0" y="0" width=".035" height="1.84" fill="url(#i-post)"/><rect x=".385" y="0" width=".035" height="1.84" fill="url(#i-post)"/>';
  for (let i = 0; i < 18; i++) e += `<circle cx=".0175" cy="${r3(0.06 + i * 0.1)}" r=".006" fill="#2A2C2E"/><circle cx=".4025" cy="${r3(0.06 + i * 0.1)}" r=".006" fill="#2A2C2E"/>`;
  s += `<g transform="${fx(0.3, L, 2.46)}">${e}</g>`;

  // ---- the right side by the doors: aerosols, a hose reel, a red cabinet
  let g = '<rect x="0" y="0" width=".42" height="1.84" fill="#1B1C1D"/>';
  const cans = [['#D9D6CB', '#B0362B'], ['#2F5F96', '#E9E5D8'], ['#1C1E20', '#D2A62A'], ['#D9D6CB', '#2F5F96'], ['#C8473C', '#1C1E20']];
  cans.forEach(([body, cap], i) => {
    const x = 0.05 + i * 0.066;
    g += `<rect x="${r3(x)}" y=".13" width=".056" height=".2" rx=".006" fill="${body}"/><rect x="${r3(x)}" y=".19" width=".056" height=".07" fill="${cap}" opacity=".85"/><rect x="${r3(x + 0.012)}" y=".095" width=".032" height=".04" rx=".006" fill="${cap}"/><rect x="${r3(x)}" y=".13" width=".056" height=".2" rx=".006" fill="url(#i-can)"/>`;
  });
  g += '<rect x=".03" y=".3" width=".36" height=".045" fill="url(#i-steel)"/><rect x=".03" y=".25" width=".36" height=".012" fill="#8A908F"/>';
  // the hose reel
  g += '<rect x=".06" y=".42" width=".3" height=".04" fill="#33373A"/><rect x=".19" y=".42" width=".04" height=".2" fill="#33373A"/>';
  g += '<circle cx=".21" cy=".8" r=".235" fill="#1A1B1C"/>';
  [0.215, 0.185, 0.155, 0.125].forEach((r, i) => { g += `<circle cx=".21" cy=".8" r="${r}" fill="none" stroke="${['#E0762A', '#C4601C', '#D46A22', '#A84F16'][i]}" stroke-width=".03"/>`; });
  g += '<circle cx=".21" cy=".8" r=".235" fill="none" stroke="#9EA4A5" stroke-width=".016"/><circle cx=".21" cy=".8" r=".1" fill="#6F7578"/>';
  for (let i = 0; i < 6; i++) g += `<rect x=".2" y=".57" width=".02" height=".23" fill="#8A908F" transform="rotate(${i * 60} .21 .8)"/>`;
  g += '<circle cx=".21" cy=".8" r=".045" fill="#C9CCC8"/><circle cx=".21" cy=".8" r=".018" fill="#2A2C2E"/>';
  g += '<path d="M.37 .9c.04 .1 .03 .2 -.02 .26" fill="none" stroke="#D46A22" stroke-width=".03" stroke-linecap="round"/><rect x=".325" y="1.14" width=".05" height=".08" rx=".008" fill="#B8973A"/><rect x=".335" y="1.21" width=".03" height=".05" fill="#8A908F"/>';
  // the cabinet
  g += '<rect x=".03" y="1.3" width=".36" height=".54" rx=".01" fill="url(#i-red)"/><rect x=".03" y="1.3" width=".36" height=".02" fill="#E0685C"/>';
  [1.34, 1.47, 1.6, 1.72].forEach((y, i) => { g += `<rect x=".05" y="${y}" width=".32" height="${i > 1 ? 0.1 : 0.11}" rx=".006" fill="#000" opacity=".16"/><rect x=".08" y="${r3(y + 0.025)}" width=".26" height=".022" rx=".008" fill="#D9D6CB"/><rect x=".08" y="${r3(y + 0.04)}" width=".26" height=".008" fill="#000" opacity=".4"/>`; });
  g += '<rect x="0" y="0" width=".035" height="1.84" fill="url(#i-post)"/>';
  s += `<g transform="${fx(0.3, 0.46, 2.46)}">${g}</g>`;

  // ---- the lamp, and how its light falls off into the corners
  const [dx0, dy0] = c.P(-0.8, 2.46, 0), [dx1, dy1] = c.P(0.8, 0.62, 0);
  const lamp = [[-0.07, CE - 0.012, 0.55], [0.07, CE - 0.012, 0.55], [0.07, CE - 0.012, 2.7], [-0.07, CE - 0.012, 2.7]];
  s += `<rect x="${dx0}" y="${dy0}" width="${r1(dx1 - dx0)}" height="${r1(dy1 - dy0)}" fill="url(#i-shade)"/>`;
  const [lx, ly] = c.P(0, CE, 1.5);
  s += `<ellipse cx="${lx}" cy="${ly}" rx="${r1(0.9 * c.s(0.8))}" ry="${r1(0.42 * c.s(0.8))}" fill="url(#i-lamp)"/>`;
  s += q(lamp, 'fill="#FFF9EA"');
  s += q(lamp, 'fill="#FFF3D0" filter="url(#b6)"');
  return `<g clip-path="url(#i-door)">${s}</g>`;
}

// what the open doorway lets out: light on the bumper, on the snow, and into the air
export function spill(c) {
  const q = (a, attrs) => `<polygon points="${a.map((p) => c.P(...p).join(',')).join(' ')}" ${attrs}/>`;
  const [x, y] = c.P(0, 1.5, 0);
  let s = '';
  s += q([[-0.82, 0, -0.25], [0.82, 0, -0.25], [1.7, 0, -1.8], [-1.7, 0, -1.8]], 'fill="url(#i-spill)" filter="url(#b16)"');
  s += q([[-0.84, 0.54, -0.02], [0.84, 0.54, -0.02], [0.84, 0.49, -0.02], [-0.84, 0.49, -0.02]], 'fill="#FFE8BC" opacity=".4"');
  s += `<ellipse cx="${x}" cy="${y}" rx="${r1(1.9 * c.s(0))}" ry="${r1(1.7 * c.s(0))}" fill="url(#i-lamp)" opacity=".22"/>`;
  return s;
}

// ------------------------------------------------------------------ the inside of a door
// Drawn flat, in metres, 0.8 wide and 1.84 tall, as you see it standing inside the open doorway.
// side 'l' is the driver's side door (its hinge is at the right of this drawing), 'r' the other.
export function doorInside(side) {
  const w = 0.794, h = 1.84;
  let s = `<rect x="0" y="0" width="${w}" height="${h}" rx=".055" fill="#0E0F10"/>`;
  s += `<rect x=".022" y=".022" width="${w - 0.044}" height="${h - 0.044}" rx=".04" fill="url(#d-skin)"/>`;
  // two pressed wells with something useful hung in each
  s += `<rect x=".07" y=".09" width="${w - 0.14}" height=".78" rx=".04" fill="url(#d-well)"/><rect x=".07" y=".98" width="${w - 0.14}" height=".76" rx=".04" fill="url(#d-well)"/>`;
  s += `<rect x=".07" y=".09" width="${w - 0.14}" height=".78" rx=".04" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".008"/><rect x=".07" y=".98" width="${w - 0.14}" height=".76" rx=".04" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".008"/>`;
  // the latch rod down the free edge
  const lx = side === 'l' ? 0.04 : w - 0.058;
  s += `<rect x="${lx}" y=".05" width=".018" height="${h - 0.1}" rx=".009" fill="url(#d-chrome)"/><rect x="${r3(lx - 0.012)}" y=".9" width=".042" height=".07" rx=".008" fill="#1C1E20"/>`;
  if (side === 'l') {
    // a rail of combination wrenches, biggest to smallest
    s += '<rect x=".11" y=".16" width=".58" height=".04" rx=".006" fill="#1C1E20"/><rect x=".11" y=".165" width=".58" height=".008" fill="#4B5054"/>';
    for (let i = 0; i < 9; i++) {
      const x = 0.15 + i * 0.061, len = 0.56 - i * 0.042, wd = 0.03 - i * 0.0016;
      s += `<rect x="${r3(x - wd * 0.3)}" y=".2" width="${r3(wd * 0.6)}" height="${r3(len)}" rx=".005" fill="url(#d-chrome)"/>`;
      s += `<circle cx="${r3(x)}" cy=".2" r="${r3(wd * 0.72)}" fill="url(#d-chrome)"/><circle cx="${r3(x)}" cy=".2" r="${r3(wd * 0.36)}" fill="#55524B"/>`;
      s += `<path d="M${r3(x - wd * 0.7)} ${r3(0.2 + len + wd * 0.9)}v${r3(-wd * 1.1)}q${r3(wd * 0.7)} ${r3(-wd * 0.7)} ${r3(wd * 1.4)} 0v${r3(wd * 1.1)}h${r3(-wd * 0.42)}v${r3(-wd * 0.8)}h${r3(-wd * 0.56)}v${r3(wd * 0.8)}z" fill="url(#d-chrome)"/>`;
    }
    // below: a breaker bar and a pry bar in clips, and a roll of shop towel
    s += '<rect x=".14" y="1.08" width=".028" height=".58" rx=".012" fill="url(#d-chrome)"/><rect x=".128" y="1.52" width=".052" height=".15" rx=".02" fill="#1C1E20"/><rect x=".118" y="1.06" width=".072" height=".05" rx=".01" fill="#8A908F"/>';
    s += '<path d="M.25 1.08h.024v.5l.03 .07h-.03l-.024-.05z" fill="#B0362B"/>';
    s += '<rect x=".12" y="1.2" width=".19" height=".024" rx=".008" fill="#1C1E20"/><rect x=".12" y="1.44" width=".19" height=".024" rx=".008" fill="#1C1E20"/>';
    s += '<rect x=".4" y="1.12" width=".26" height=".03" rx=".01" fill="#1C1E20"/><rect x=".43" y="1.15" width=".2" height=".24" rx=".02" fill="#E4E0D2"/><rect x=".43" y="1.15" width=".2" height=".24" rx=".02" fill="url(#i-can)" opacity=".5"/><path d="M.5 1.39v.12h.13v-.12" fill="#DAD6C8"/>';
    s += '<rect x=".4" y="1.5" width=".27" height=".17" rx=".012" fill="#2F5F96"/><rect x=".4" y="1.5" width=".27" height=".035" rx=".012" fill="#4A7FBA"/><rect x=".5" y="1.56" width=".07" height=".02" rx=".006" fill="#12161A"/>';
  } else {
    // a clipboard with the work order on it, paint markers, a flashlight
    s += '<rect x=".13" y=".17" width=".3" height=".42" rx=".012" fill="#4A3A26"/><rect x=".145" y=".2" width=".27" height=".375" fill="#F1EDE0"/><rect x=".215" y=".15" width=".13" height=".05" rx=".01" fill="#A4A9AA"/>';
    s += '<rect x=".165" y=".225" width=".13" height=".018" fill="#1C1E20"/>';
    for (let i = 0; i < 7; i++) s += `<rect x=".165" y="${r3(0.275 + i * 0.04)}" width="${i % 3 === 2 ? 0.16 : 0.23}" height=".005" fill="#55524B" opacity=".7"/>`;
    s += '<path d="M.3 .54c.02-.02 .03 .02 .05 0s.03-.02 .05 0" fill="none" stroke="#1F3F8F" stroke-width=".006"/>';
    s += '<rect x=".49" y=".3" width=".19" height=".13" rx=".012" fill="#1C1E20"/>';
    ['#E0B332', '#E0B332', '#E9E5D8', '#C6443A'].forEach((col, i) => { s += `<rect x="${r3(0.505 + i * 0.043)}" y=".2" width=".03" height=".16" rx=".008" fill="${col}"/><rect x="${r3(0.505 + i * 0.043)}" y=".2" width=".03" height=".045" rx=".008" fill="#1C1E20"/>`; });
    s += '<rect x=".5" y=".5" width=".05" height=".28" rx=".018" fill="#1C1E20"/><rect x=".49" y=".47" width=".07" height=".07" rx=".012" fill="#33373A"/><rect x=".497" y=".476" width=".056" height=".02" rx=".008" fill="#FFF3D0"/><rect x=".485" y=".6" width=".08" height=".03" rx=".008" fill="#8A908F"/><rect x=".485" y=".7" width=".08" height=".03" rx=".008" fill="#8A908F"/>';
    // below: a first aid box and an extinguisher
    s += '<rect x=".13" y="1.1" width=".27" height=".22" rx=".015" fill="#2E7D4A"/><rect x=".13" y="1.1" width=".27" height=".03" rx=".015" fill="#4AA068"/><path d="M.245 1.165h.04v.045h.045v.04h-.045v.045h-.04v-.045h-.045v-.04h.045z" fill="#F1EDE0"/>';
    s += '<rect x=".5" y="1.16" width=".13" height=".42" rx=".03" fill="url(#i-red)"/><rect x=".5" y="1.16" width=".13" height=".42" rx=".03" fill="url(#i-can)" opacity=".6"/><rect x=".54" y="1.09" width=".05" height=".08" rx=".008" fill="#1C1E20"/><rect x=".53" y="1.06" width=".1" height=".035" rx=".01" fill="#33373A"/><circle cx=".6" cy="1.13" r=".022" fill="#E9E5D8" stroke="#1C1E20" stroke-width=".006"/>';
    s += '<path d="M.52 1.1c-.06 .06 -.07 .22 -.04 .34" fill="none" stroke="#141516" stroke-width=".022" stroke-linecap="round"/><rect x=".49" y="1.28" width=".15" height=".026" rx=".006" fill="#8A908F"/><rect x=".49" y="1.48" width=".15" height=".026" rx=".006" fill="#8A908F"/><rect x=".52" y="1.36" width=".09" height=".07" fill="#E9E5D8" opacity=".85"/>';
  }
  // the warm lamp reaches the inside of an open door from the hinge side
  s += `<rect x="0" y="0" width="${w}" height="${h}" rx=".055" fill="url(#d-light-${side})"/>`;
  const defs = `<defs>${interiorDefs()}
    <linearGradient id="d-light-l" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#FFE3AC" stop-opacity=".22"/><stop offset=".5" stop-color="#FFE3AC" stop-opacity="0"/><stop offset="1" stop-color="#050302" stop-opacity=".45"/></linearGradient>
    <linearGradient id="d-light-r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FFE3AC" stop-opacity=".22"/><stop offset=".5" stop-color="#FFE3AC" stop-opacity="0"/><stop offset="1" stop-color="#050302" stop-opacity=".45"/></linearGradient>
  </defs>`;
  const W = Math.round(w * 450), H = Math.round(h * 450);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${W}" height="${H}">${defs}${s}</svg>`, w: W, h: H };
}

export const DOORWAY = { x0: -1 + VAN.door.x0, x1: -1 + VAN.door.x1, y0: VAN.top - VAN.door.y0, y1: VAN.top - VAN.door.y1 };
