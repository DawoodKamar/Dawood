// Two more plates: the diagnosis (an air-brake chamber under a trailer, drawn fully lit; the room adds
// the dark and the flashlight) and the wheel for the torque beat (everything that does not move).
import { rng } from './scene.mjs';

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;

// ------------------------------------------------------------------ the diagnosis
export const DW = 2000, DH = 1250;
// where the flashlight ends up, and the air line it follows to get there, in percent of the plate
export const DIAG = { rest: [52, 40.5], path: [[14, 20.5], [30, 22.5], [42.5, 26.5], [52, 40.5]] };

export function diagnosis() {
  const cy = 610;                 // the chamber's axis
  const cyl = (id, y0, y1, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const defs = `<defs>
    ${cyl('c-black', 455, 765, [[0, '#0C0E11'], [0.1, '#23282E'], [0.3, '#59616A'], [0.37, '#8A939C'], [0.46, '#434A52'], [0.72, '#1D2126'], [0.93, '#0A0C0E'], [1, '#232C35']])}
    ${cyl('c-band', 445, 775, [[0, '#2B3036'], [0.1, '#6A737C'], [0.3, '#D5DBE0'], [0.38, '#F3F6F8'], [0.5, '#8E979F'], [0.8, '#3A4148'], [1, '#4A5560']])}
    ${cyl('c-alu', 470, 750, [[0, '#30353B'], [0.1, '#7A838B'], [0.32, '#C9D0D6'], [0.4, '#E2E7EB'], [0.55, '#8A939B'], [0.85, '#3E454C'], [1, '#56626D']])}
    ${cyl('c-rod', 598, 622, [[0, '#5A6269'], [0.3, '#F1F4F6'], [0.6, '#8E979F'], [1, '#2B3036']])}
    ${cyl('c-axle', 815, 985, [[0, '#0B0D10'], [0.12, '#23282E'], [0.34, '#5F6770'], [0.42, '#737C85'], [0.6, '#2F353B'], [0.9, '#0B0D10'], [1, '#232C35']])}
    ${cyl('c-cam', 838, 884, [[0, '#15181C'], [0.3, '#8B949C'], [0.5, '#4B525A'], [1, '#0D0F12']])}
    ${cyl('c-rail', 40, 210, [[0, '#1A1E23'], [0.5, '#2E343B'], [0.82, '#3C434B'], [0.86, '#7A838B'], [0.9, '#2A3037'], [1, '#0C0E11']])}
    <linearGradient id="c-hose" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3A4047"/><stop offset=".4" stop-color="#15181B"/><stop offset="1" stop-color="#050607"/></linearGradient>
    <linearGradient id="c-brass" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6E5216"/><stop offset=".35" stop-color="#E8C766"/><stop offset=".6" stop-color="#B08A2E"/><stop offset="1" stop-color="#4A360C"/></linearGradient>
    <linearGradient id="c-plate" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8A939B"/><stop offset=".4" stop-color="#4B525A"/><stop offset="1" stop-color="#1F2327"/></linearGradient>
    <linearGradient id="c-slack" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8E979F"/><stop offset=".35" stop-color="#5A626A"/><stop offset="1" stop-color="#22262B"/></linearGradient>
    <radialGradient id="c-tyre" gradientUnits="userSpaceOnUse" cx="2330" cy="900" r="700"><stop offset=".55" stop-color="#060708"/><stop offset=".78" stop-color="#1D2227"/><stop offset=".9" stop-color="#101316"/><stop offset="1" stop-color="#050607"/></radialGradient>
    <radialGradient id="c-drum" gradientUnits="userSpaceOnUse" cx="2330" cy="900" r="440"><stop offset=".7" stop-color="#2A1D17"/><stop offset=".9" stop-color="#6B4632"/><stop offset=".96" stop-color="#8A5C40"/><stop offset="1" stop-color="#3A2A22"/></radialGradient>
    <linearGradient id="c-bag" gradientUnits="userSpaceOnUse" x1="250" x2="540" y1="0" y2="0"><stop offset="0" stop-color="#050607"/><stop offset=".3" stop-color="#2A2F35"/><stop offset=".45" stop-color="#3D444C"/><stop offset=".75" stop-color="#121518"/><stop offset="1" stop-color="#050607"/></linearGradient>
    <linearGradient id="c-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3B4856"/><stop offset="1" stop-color="#66778A"/></linearGradient>
    <linearGradient id="c-ice" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E6EEF5" stop-opacity=".95"/><stop offset="1" stop-color="#BFD3E6" stop-opacity=".35"/></linearGradient>
    <filter id="d-b3"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="d-b12" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="d-salt" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".05 .03" numOctaves="4" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.2 0 0 0 -1.35" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/>
    </filter>
    <filter id="d-speck" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".5 .4" numOctaves="2" seed="9" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  6 0 0 0 -3.3" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/>
    </filter>
    <filter id="d-frost" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".21 .17" numOctaves="3" seed="27" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .93  0 0 0 0 .96  0 0 0 0 1  4.4 0 0 0 -1.75" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <radialGradient id="c-bloom"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="c-jet" gradientUnits="userSpaceOnUse" x1="952" y1="358" x2="800" y2="214"><stop offset="0" stop-color="#EAF2F8" stop-opacity=".8"/><stop offset=".5" stop-color="#DCE8F2" stop-opacity=".3"/><stop offset="1" stop-color="#DCE8F2" stop-opacity="0"/></linearGradient>
    <filter id="d-rust" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="4" seed="14" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .25  0 0 0 0 .1  3 0 0 0 -1.4" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <clipPath id="c-cans"><path d="M932 ${cy - 152}H772C682 ${cy - 152} 664 ${cy - 80} 664 ${cy}S682 ${cy + 152} 772 ${cy + 152}H932Z"/><rect x="932" y="${cy - 164}" width="148" height="328"/><path d="M1080 ${cy - 152}H1168C1204 ${cy - 152} 1208 ${cy - 120} 1208 ${cy - 96}V${cy + 96}C1208 ${cy + 120} 1204 ${cy + 152} 1168 ${cy + 152}H1080Z"/></clipPath>
    <linearGradient id="c-under" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${cy}" y2="${cy + 152}"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <filter id="d-rag" x="-5%" y="-40%" width="110%" height="180%">
      <feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>`;
  let s = `<rect width="${DW}" height="${DH}" fill="#15191E"/>`;
  // the underside of the trailer floor, cross-members running away, and the frame rail
  s += '<rect x="0" y="0" width="2000" height="330" fill="#0E1114"/>';
  for (let i = 0; i < 9; i++) s += `<rect x="${i * 250 - 60}" y="0" width="70" height="${300 - (i % 2) * 20}" fill="#1B2026"/><rect x="${i * 250 - 60}" y="0" width="10" height="${300 - (i % 2) * 20}" fill="#3B434B"/>`;
  s += '<rect x="0" y="40" width="2000" height="170" fill="url(#c-rail)"/>';
  for (let i = 0; i < 14; i++) s += `<circle cx="${70 + i * 150}" cy="86" r="9" fill="#0B0D10"/><circle cx="${70 + i * 150}" cy="84" r="6" fill="#4B525A"/>`;
  // an air tank further along the rail
  s += '<rect x="1320" y="232" width="720" height="150" rx="75" fill="url(#c-rail)"/><rect x="1500" y="225" width="26" height="165" fill="#2A3037"/><rect x="1800" y="225" width="26" height="165" fill="#2A3037"/>';
  // far side: the other wheel end, lost in the dark
  s += '<rect x="0" y="330" width="2000" height="750" fill="#0C0F13"/>';
  s += '<ellipse cx="620" cy="1010" rx="900" ry="120" fill="#232D38" filter="url(#d-b12)"/>';
  // the ground: packed snow and the ruts of the wheels
  s += `<rect x="0" y="1065" width="2000" height="185" fill="url(#c-ground)"/>`;
  s += '<path d="M0 1065c200-18 420 8 640-4s480-16 700 0 420 10 660-2v26H0z" fill="#8FA1B2" filter="url(#d-rag)"/>';
  s += '<rect x="0" y="1080" width="2000" height="170" fill="#fff" opacity=".3" filter="url(#d-speck)"/>';
  for (let i = 0; i < 26; i++) s += `<rect x="${1520 + i * 20}" y="1120" width="9" height="130" fill="#3F4C5A" opacity=".5" transform="skewX(-14)"/>`;

  // the axle, with the hanger and the air spring at the far left
  s += '<rect x="120" y="190" width="170" height="330" fill="#101317"/><rect x="120" y="190" width="14" height="330" fill="#343B43"/>';
  s += '<path d="M150 470L1500 850V960L150 600Z" fill="#14181C"/><path d="M150 470L1500 850V866L150 486Z" fill="#434B53"/>';
  s += '<rect x="262" y="330" width="270" height="34" rx="8" fill="#3B434B"/>';
  for (let i = 0; i < 3; i++) s += `<rect x="${250 - i * 4}" y="${364 + i * 108}" width="${294 + i * 8}" height="112" rx="52" fill="url(#c-bag)"/><rect x="${262}" y="${466 + i * 108}" width="270" height="10" fill="#050607"/>`;
  s += '<rect x="230" y="690" width="340" height="40" rx="6" fill="#2A3037"/>';
  s += '<rect x="-40" y="815" width="1960" height="170" fill="url(#c-axle)"/>';
  s += '<rect x="-40" y="840" width="1960" height="145" fill="#8A4A22" filter="url(#d-rust)" opacity=".22"/>';
  // the wheel end at the right: tyre, dust shield, drum
  s += '<circle cx="2330" cy="900" r="700" fill="url(#c-tyre)"/>';
  [660, 620, 575].forEach((r) => { s += `<circle cx="2330" cy="900" r="${r}" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="3"/>`; });
  s += '<circle cx="2330" cy="900" r="470" fill="#22272C"/><circle cx="2330" cy="900" r="470" fill="none" stroke="#59616A" stroke-width="5"/><circle cx="2330" cy="900" r="440" fill="url(#c-drum)"/>';
  // the camshaft tube running to the brake, and the bracket that carries the chamber
  s += '<rect x="1460" y="838" width="460" height="46" fill="url(#c-cam)"/>';
  s += '<path d="M1206 430h30v330l60 70v40h-120v-40l30-46z" fill="url(#c-plate)"/><path d="M1206 430h8v330h-8z" fill="#C9D0D6" opacity=".6"/>';

  // ---- the chamber, back to front: spring brake, band, body, band, service side
  // air lines first, so they pass behind the cans where they should
  const hose = (d) => `<path d="${d}" fill="none" stroke="#050607" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#262B31" stroke-width="27" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7C8690" stroke-width="5" stroke-linecap="round" transform="translate(-3 -8)" opacity=".85"/>`;
  s += hose('M986 440C986 340 880 300 720 288S440 262 250 252 60 250 -40 248');
  s += hose('M1022 440C1040 330 1150 300 1300 300S1560 318 1700 300 1900 262 2040 250');
  // spring brake can, with its domed end
  s += `<path d="M932 ${cy - 152}H772C682 ${cy - 152} 664 ${cy - 80} 664 ${cy}S682 ${cy + 152} 772 ${cy + 152}H932Z" fill="url(#c-black)"/>`;
  s += `<path d="M772 ${cy - 152}C700 ${cy - 120} 690 ${cy - 60} 690 ${cy}S700 ${cy + 120} 772 ${cy + 152}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5"/>`;
  s += `<rect x="648" y="${cy - 26}" width="24" height="52" rx="8" fill="#1C2025"/><rect x="640" y="${cy - 14}" width="14" height="28" rx="5" fill="#3B434B"/>`;
  s += `<rect x="830" y="${cy - 150}" width="8" height="300" fill="#000" opacity=".25"/>`;
  // clamp bands
  [[932, 36], [1044, 36]].forEach(([x, w]) => {
    s += `<rect x="${x}" y="${cy - 164}" width="${w}" height="328" rx="8" fill="url(#c-band)"/>`;
    s += `<rect x="${x - 4}" y="${cy - 196}" width="${w + 8}" height="40" rx="5" fill="#8E979F"/><rect x="${x - 16}" y="${cy - 186}" width="${w + 32}" height="18" rx="4" fill="#4B525A"/><rect x="${x + w + 10}" y="${cy - 192}" width="16" height="30" rx="3" fill="#C9D0D6"/>`;
  });
  // the middle body with its two ports
  s += `<rect x="968" y="${cy - 140}" width="76" height="280" fill="url(#c-alu)"/>`;
  [986, 1022].forEach((x) => {
    s += `<rect x="${x - 20}" y="${cy - 160}" width="40" height="30" rx="4" fill="#8A939B"/><rect x="${x - 16}" y="${cy - 196}" width="32" height="40" rx="4" fill="url(#c-brass)"/><rect x="${x - 20}" y="${cy - 182}" width="40" height="12" fill="#6E5216" opacity=".6"/>`;
  });
  // service side
  s += `<path d="M1080 ${cy - 152}H1168C1204 ${cy - 152} 1208 ${cy - 120} 1208 ${cy - 96}V${cy + 96}C1208 ${cy + 120} 1204 ${cy + 152} 1168 ${cy + 152}H1080Z" fill="url(#c-black)"/>`;
  // the mounting nuts on the bracket
  [cy - 84, cy + 84].forEach((y) => { s += `<path d="M1238 ${y - 22}h26l10 22-10 22h-26z" fill="#8E979F"/><path d="M1238 ${y - 22}h26l10 22h-36z" fill="#D5DBE0"/><rect x="1272" y="${y - 9}" width="22" height="18" rx="3" fill="#6A737C"/>`; });
  // push rod, lock nut, clevis and its pin
  s += `<rect x="1236" y="${cy - 12}" width="170" height="24" fill="url(#c-rod)"/>`;
  s += `<path d="M1352 ${cy - 22}h34v44h-34z" fill="#8E979F"/><path d="M1352 ${cy - 22}h34v14h-34z" fill="#E2E7EB"/>`;
  s += `<path d="M1398 ${cy - 30}h78q12 0 12 12v36q0 12-12 12h-78z" fill="#565E66"/><path d="M1398 ${cy - 30}h78q12 0 12 12v6h-90z" fill="#A9B2BA"/>`;
  // the slack adjuster, hanging from the clevis pin down to the camshaft
  s += `<path d="M1420 ${cy - 4}C1420 ${cy - 34} 1482 ${cy - 34} 1482 ${cy - 4}L1528 836C1560 880 1530 930 1478 930S1400 886 1424 836Z" fill="url(#c-slack)"/>`;
  s += `<path d="M1400 ${cy - 34}h70a22 22 0 0 1 22 22v24a22 22 0 0 1 -22 22h-70z" fill="#4E565E"/><path d="M1400 ${cy - 34}h70a22 22 0 0 1 22 22v2h-92z" fill="#AEB7BF"/><path d="M1400 ${cy + 24}h78a22 22 0 0 1 -8 10h-70z" fill="#000" opacity=".35"/>`;
  s += `<circle cx="1456" cy="${cy}" r="17" fill="#2B3036"/><circle cx="1456" cy="${cy}" r="14" fill="#C3CBD2"/><path d="M1446 ${cy - 6}a12 12 0 0 1 16 -4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M1466 ${cy + 4}a12 12 0 0 1 -14 8" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" opacity=".3"/>`;
  s += '<circle cx="1478" cy="866" r="40" fill="#22262B"/><circle cx="1478" cy="866" r="30" fill="#8E979F"/>';
  for (let i = 0; i < 14; i++) s += `<rect x="1476" y="838" width="4" height="12" fill="#22262B" transform="rotate(${i * 25.7} 1478 866)"/>`;
  s += '<circle cx="1478" cy="866" r="12" fill="#3B434B"/><path d="M1520 772h30l10 18-10 18h-30z" fill="#A9B2BA"/><rect x="1500" y="700" width="14" height="22" rx="4" fill="#B08A2E"/>';

  // ---- winter on all of it: salt film, rust at the seams, packed snow and ice
  s += `<g clip-path="url(#c-cans)"><rect x="664" y="${cy - 164}" width="544" height="328" fill="#D9DEE2" opacity=".12" filter="url(#d-salt)"/><rect x="664" y="${cy + 30}" width="544" height="134" fill="#8A4A22" filter="url(#d-rust)" opacity=".4"/><rect x="664" y="${cy}" width="544" height="164" fill="url(#c-under)"/></g>`;
  s += `<rect x="0" y="330" width="2000" height="740" fill="#DDE5EC" opacity=".14" filter="url(#d-speck)"/>`;
  // snow lying on top of the cans, the bracket and the axle
  s += `<path d="M700 ${cy - 128}C760 ${cy - 176} 860 ${cy - 172} 930 ${cy - 170}V${cy - 150}H772C740 ${cy - 150} 716 ${cy - 140} 700 ${cy - 128}Z" fill="#DCE6EE" filter="url(#d-rag)"/>`;
  s += `<path d="M1082 ${cy - 154}c30-16 70-14 100-4 16 6 22 14 24 24h-124z" fill="#DCE6EE" filter="url(#d-rag)"/>`;
  s += '<path d="M60 818c60-16 150-14 230-4v12H60zM560 816c40-12 90-10 130 0v12H560zM1560 814c70-16 170-12 250 2v12h-250z" fill="#C9D6E2" filter="url(#d-rag)" opacity=".9"/>';
  s += '<path d="M250 332c80-20 200-18 290-2v14H250z" fill="#C9D6E2" filter="url(#d-rag)"/>';
  // ---- the fault: the line to the spring brake has split just above its fitting. Escaping air has frosted
  // the hose, the fittings and the top of the chamber, and a thin jet still blows up and away from the split.
  const fx = 959, fy = 365, fa = 48.6;
  s += `<path d="M952 358C900 318 850 268 800 214C846 276 898 330 946 368Z" fill="url(#c-jet)" filter="url(#d-b3)"/>`;
  s += `<path d="M954 356C930 300 880 250 820 226C872 264 920 316 948 366Z" fill="#EAF2F8" opacity=".2" filter="url(#d-b12)"/>`;
  s += `<g transform="rotate(${fa} ${fx} ${fy})">`;
  s += `<rect x="${fx - 150}" y="${fy - 20}" width="260" height="40" rx="20" fill="url(#c-bloom)" filter="url(#d-frost)"/>`;
  s += `<rect x="${fx - 70}" y="${fy - 21}" width="130" height="42" rx="20" fill="#F2F7FB" opacity=".5" filter="url(#d-frost)"/>`;
  // the split itself: a dark mouth along the hose with the cord showing at its lips
  s += `<path d="M${fx - 36} ${fy}C${fx - 22} ${fy - 11} ${fx - 8} ${fy - 4} ${fx + 2} ${fy - 9}S${fx + 26} ${fy - 7} ${fx + 36} ${fy + 1}C${fx + 22} ${fy + 9} ${fx + 9} ${fy + 4} ${fx} ${fy + 9}S${fx - 24} ${fy + 8} ${fx - 36} ${fy}Z" fill="#010202"/>`;
  s += `<path d="M${fx - 32} ${fy - 2}C${fx - 20} ${fy - 11} ${fx - 8} ${fy - 5} ${fx + 2} ${fy - 10}S${fx + 24} ${fy - 8} ${fx + 33} ${fy}" fill="none" stroke="#D2BE94" stroke-width="2.2" opacity=".9"/>`;
  for (let i = 0; i < 7; i++) s += `<path d="M${fx - 26 + i * 9} ${fy - 6 + (i % 2) * 2}l${3 + (i % 3)} ${9 + (i % 2) * 3}" stroke="#A8966C" stroke-width="1.3" opacity=".75"/>`;
  s += '</g>';
  // frost thrown onto the two fittings, the band and the tops of the cans
  s += `<ellipse cx="1000" cy="${cy - 176}" rx="150" ry="52" fill="url(#c-bloom)" filter="url(#d-frost)"/>`;
  s += `<g clip-path="url(#c-cans)"><ellipse cx="985" cy="${cy - 150}" rx="210" ry="100" fill="url(#c-bloom)" filter="url(#d-frost)" opacity=".8"/></g>`;
  const fr = rng(57);
  for (let i = 0; i < 46; i++) { const a = fr() * Math.PI * 2, d = 14 + fr() ** 1.5 * 150; s += `<circle cx="${r1(fx + Math.cos(a) * d - 40 * fr())}" cy="${r1(fy + Math.sin(a) * d * 0.8 - 30 * fr())}" r="${r1(0.8 + fr() * 2)}" fill="#F4F8FB" opacity="${r3(0.2 + fr() * 0.6)}"/>`; }

  // ice: a lip along the bottom of the cans, and icicles where the water gathers, none of them alike
  const ir = rng(31);
  const under = (x) => ((x > 928 && x < 972) || (x > 1040 && x < 1084) ? cy + 164 : cy + 151);
  s += `<path d="M770 ${cy + 149}C820 ${cy + 158} 880 ${cy + 152} 930 ${cy + 162}S1010 ${cy + 150} 1044 ${cy + 164}S1120 ${cy + 152} 1172 ${cy + 148}V${cy + 144}H770Z" fill="#DCE8F2" opacity=".75" filter="url(#d-rag)"/>`;
  const ice = (x, y, len, w, lean) => `<path d="M${r1(x - w)} ${y}C${r1(x - w * 0.7)} ${r1(y + len * 0.45)} ${r1(x - w * 0.2 + lean * 0.5)} ${r1(y + len * 0.8)} ${r1(x + lean)} ${r1(y + len)}C${r1(x + w * 0.3 + lean * 0.5)} ${r1(y + len * 0.75)} ${r1(x + w * 0.8)} ${r1(y + len * 0.4)} ${r1(x + w)} ${y}Z" fill="url(#c-ice)"/><path d="M${r1(x - w * 0.35)} ${y + 3}L${r1(x + lean * 0.8)} ${r1(y + len * 0.74)}" stroke="#fff" stroke-width="${len > 60 ? 2 : 1.2}" opacity=".7" stroke-linecap="round"/>`;
  [[792, 3, 70], [846, 2, 40], [948, 6, 150], [1002, 2, 46], [1066, 4, 112], [1150, 2, 54]].forEach(([gx, n, big]) => {
    for (let i = 0; i < n; i++) {
      const x = gx + (i ? (ir() - 0.5) * 62 : 0), len = i ? 10 + ir() * big * 0.42 : big * (0.8 + ir() * 0.3), w = i ? 2.5 + ir() * 4 : 6 + big * 0.045;
      s += ice(x, under(x), len, w, (ir() - 0.5) * 7);
    }
  });
  [[1212, 96, 9], [1232, 30, 4], [1262, 58, 6], [1284, 18, 3]].forEach(([x, len, w]) => { s += ice(x, 866, len, w, (ir() - 0.5) * 5); });
  // a slow drip of meltwater has frozen under the chamber
  s += '<ellipse cx="940" cy="1078" rx="150" ry="14" fill="#E6EEF5" opacity=".8"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${DW} ${DH}" width="${DW}" height="${DH}">${defs}${s}</svg>`;
  return { svg, w: DW, h: DH };
}

// ------------------------------------------------------------------ the wheel
// 1000 units across the tyre, drawn on a -90..1090 box like the overlay the room animates on top.
export const WHEEL = { r: 143, size: 1600, box: [-90, -90, 1180, 1180] };

export function wheel() {
  const nuts = Array.from({ length: 10 }, (_, k) => { const a = ((-90 + k * 36) * Math.PI) / 180; return [r1(500 + WHEEL.r * Math.cos(a)), r1(500 + WHEEL.r * Math.sin(a))]; });
  const holes = Array.from({ length: 5 }, (_, i) => -90 + 36 + i * 72);
  const defs = `<defs>
    <radialGradient id="w-tyre" gradientUnits="userSpaceOnUse" cx="500" cy="500" r="494"><stop offset=".62" stop-color="#0C0F12"/><stop offset=".74" stop-color="#262C33"/><stop offset=".86" stop-color="#2E353D"/><stop offset=".95" stop-color="#161A1E"/><stop offset="1" stop-color="#07090B"/></radialGradient>
    <linearGradient id="w-lit" gradientUnits="userSpaceOnUse" x1="150" y1="100" x2="850" y2="900"><stop offset="0" stop-color="#F4F3EC"/><stop offset=".45" stop-color="#B9BDBB"/><stop offset="1" stop-color="#4F565B"/></linearGradient>
    <linearGradient id="w-lit-in" gradientUnits="userSpaceOnUse" x1="850" y1="900" x2="150" y2="100"><stop offset="0" stop-color="#E4E4DC"/><stop offset=".5" stop-color="#9BA1A1"/><stop offset="1" stop-color="#454C51"/></linearGradient>
    <radialGradient id="w-dish" gradientUnits="userSpaceOnUse" cx="500" cy="500" r="304"><stop offset=".64" stop-color="#000" stop-opacity=".0"/><stop offset=".7" stop-color="#000" stop-opacity=".42"/><stop offset=".84" stop-color="#000" stop-opacity=".1"/><stop offset=".95" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
    <radialGradient id="w-hub" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#E6EAEC"/><stop offset=".5" stop-color="#9AA3A9"/><stop offset="1" stop-color="#454E55"/></radialGradient>
    <radialGradient id="w-glass" cx="40%" cy="34%" r="70%"><stop offset="0" stop-color="#B25A18"/><stop offset=".7" stop-color="#3A1B0A"/><stop offset="1" stop-color="#0C0705"/></radialGradient>
    <radialGradient id="w-seat" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#B9BDBA"/><stop offset=".8" stop-color="#9A9F9E"/><stop offset="1" stop-color="#5C6367"/></radialGradient>
    <radialGradient id="w-lamp" gradientUnits="userSpaceOnUse" cx="250" cy="170" r="900"><stop offset="0" stop-color="#FFF1D2" stop-opacity=".5"/><stop offset=".4" stop-color="#FFE6B8" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="w-fall" gradientUnits="userSpaceOnUse" cx="300" cy="220" r="1000"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#02040A" stop-opacity=".55"/></radialGradient>
    <radialGradient id="w-edge" gradientUnits="userSpaceOnUse" cx="500" cy="500" r="760"><stop offset=".82" stop-color="#0B0F14" stop-opacity="0"/><stop offset="1" stop-color="#0B0F14" stop-opacity="1"/></radialGradient>
    <linearGradient id="w-saltfade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="520" y2="960"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <linearGradient id="w-snow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F1F5F8"/><stop offset="1" stop-color="#9FB0C0"/></linearGradient>
    <filter id="w-b4"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="w-b9" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="w-rust" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".05 .012" numOctaves="4" seed="8" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .48  0 0 0 0 .22  0 0 0 0 .08  3.4 0 0 0 -1.5" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="w-grit" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="2" seed="2" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -2.05" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="w-salt" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="4" seed="19" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .86  0 0 0 0 .9  0 0 0 0 .93  2.6 0 0 0 -1.1" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="w-rag" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="6" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <clipPath id="w-disc"><circle cx="500" cy="500" r="322"/></clipPath>
  </defs>`;
  let s = '<rect x="-90" y="-90" width="1180" height="1180" fill="#0B0F14"/>';
  // the tyre: sidewall rings, shoulder blocks, salt low down
  s += '<circle cx="500" cy="500" r="494" fill="url(#w-tyre)"/>';
  for (let i = 0; i < 72; i++) s += `<rect x="496" y="8" width="10" height="26" rx="2" fill="#000" opacity=".55" transform="rotate(${i * 5} 500 500)"/>`;
  [470, 446, 408, 352].forEach((r, i) => { s += `<circle cx="500" cy="500" r="${r}" fill="none" stroke="#fff" stroke-opacity="${i === 2 ? 0.1 : 0.05}" stroke-width="${i === 2 ? 5 : 2}"/>`; });
  s += '<path d="M150 190A494 494 0 0 1 720 60" fill="none" stroke="#C9D3DA" stroke-opacity=".2" stroke-width="16" filter="url(#w-b9)"/>';
  s += '<circle cx="500" cy="500" r="486" fill="url(#w-saltfade)" filter="url(#w-salt)" opacity=".3"/><circle cx="500" cy="500" r="338" fill="#0B0D0F"/>';
  // the rim and the disc: white-painted steel
  s += '<circle cx="500" cy="500" r="330" fill="url(#w-lit-in)"/><circle cx="500" cy="500" r="318" fill="#23282C"/><circle cx="500" cy="500" r="310" fill="url(#w-lit)"/>';
  s += '<circle cx="500" cy="500" r="304" fill="url(#w-dish)"/>';
  // hand holes, with the drum dark behind them and rust running down from each
  holes.forEach((a) => {
    s += `<g transform="rotate(${a} 500 500)"><rect x="696" y="462" width="74" height="76" rx="34" fill="#4A5157"/><rect x="701" y="466" width="66" height="68" rx="31" fill="#070809"/><rect x="712" y="474" width="40" height="52" rx="20" fill="#2A1D17" opacity=".7"/></g>`;
  });
  s += '<g clip-path="url(#w-disc)">';
  holes.forEach((a) => {
    const r = (a * Math.PI) / 180, x = 500 + 733 * 0.32 * Math.cos(r) * 3.125 * 0.32 / 0.32, y = 500 + 233 * Math.sin(r);
    const hx = 500 + 233 * Math.cos(r);
    s += `<rect x="${r1(hx - 30)}" y="${r1(y + 20)}" width="60" height="150" fill="#7A4420" filter="url(#w-rust)" opacity=".5"/>`;
    void x;
  });
  s += '</g>';
  // the mounting face and the ten seats the nuts pull down onto
  s += '<circle cx="500" cy="500" r="202" fill="#3B4247"/><circle cx="500" cy="500" r="198" fill="url(#w-lit)"/><circle cx="500" cy="500" r="198" fill="#000" opacity=".1"/>';
  nuts.forEach(([x, y]) => {
    s += `<rect x="${x - 26}" y="${y + 8}" width="52" height="110" fill="#7A4420" filter="url(#w-rust)" opacity=".36"/>`;
  });
  nuts.forEach(([x, y]) => {
    s += `<ellipse cx="${x + 7}" cy="${y + 10}" rx="32" ry="31" fill="#000" opacity=".5" filter="url(#w-b4)"/><circle cx="${x}" cy="${y}" r="29" fill="#2A2F33"/><circle cx="${x}" cy="${y}" r="27" fill="url(#w-seat)"/>`;
  });
  // the hub cap with its sight glass
  s += '<ellipse cx="508" cy="512" rx="108" ry="106" fill="#000" opacity=".5" filter="url(#w-b9)"/><circle cx="500" cy="500" r="104" fill="url(#w-hub)" stroke="#161B20" stroke-width="2"/>';
  for (let i = 0; i < 6; i++) { const a = ((i * 60 + 30) * Math.PI) / 180; s += `<circle cx="${r1(500 + 89 * Math.cos(a))}" cy="${r1(500 + 89 * Math.sin(a))}" r="7" fill="#3C454C" stroke="#161B20" stroke-width="1"/><circle cx="${r1(499 + 89 * Math.cos(a))}" cy="${r1(498.500 + 89 * Math.sin(a))}" r="3" fill="#9AA3A9"/>`; }
  s += '<circle cx="500" cy="500" r="72" fill="#8A949B" stroke="#2C343B" stroke-width="2"/><circle cx="500" cy="500" r="36" fill="url(#w-glass)" stroke="#1B2126" stroke-width="3"/><path d="M480 484a26 26 0 0 1 30-8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>';
  // grit over the steel, a salt haze low on the disc
  s += '<circle cx="500" cy="500" r="330" fill="#000" filter="url(#w-grit)" opacity=".16"/>';
  s += '<path d="M190 560A322 322 0 0 0 810 560L790 700Q500 860 210 700Z" fill="#fff" filter="url(#w-salt)" opacity=".5" clip-path="url(#w-disc)"/>';
  // highlights where the lamp catches the rim
  s += '<path d="M222 340A322 322 0 0 1 560 184" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75" filter="url(#w-b4)"/><path d="M300 300A280 280 0 0 1 470 222" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35" filter="url(#w-b4)"/>';
  // snow packed on top of the tyre and caught on the rim
  const sp = (deg, r) => `${r1(500 + r * Math.cos((deg * Math.PI) / 180))} ${r1(500 + r * Math.sin((deg * Math.PI) / 180))}`;
  s += `<path d="M${sp(-136, 496)} A440 440 0 0 1 ${sp(-44, 496)} A496 496 0 0 0 ${sp(-136, 496)}Z" fill="url(#w-snow)" filter="url(#w-rag)"/>`;
  s += `<path d="M${sp(-118, 331)} A300 300 0 0 1 ${sp(-66, 331)} A331 331 0 0 0 ${sp(-118, 331)}Z" fill="url(#w-snow)" filter="url(#w-rag)" opacity=".9"/>`;
  s += `<path d="M${sp(60, 331)} A300 300 0 0 1 ${sp(118, 331)} A331 331 0 0 0 ${sp(60, 331)}Z" fill="#AEBDCB" filter="url(#w-rag)" opacity=".8"/>`;
  // the lamp, the fall-off, and the edges going to the night
  s += '<rect x="-90" y="-90" width="1180" height="1180" fill="url(#w-lamp)"/><rect x="-90" y="-90" width="1180" height="1180" fill="url(#w-fall)"/><rect x="-90" y="-90" width="1180" height="1180" fill="url(#w-edge)"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WHEEL.box.join(' ')}" width="${WHEEL.size}" height="${WHEEL.size}">${defs}${s}</svg>`;
  return { svg, w: WHEEL.size, h: WHEEL.size };
}
