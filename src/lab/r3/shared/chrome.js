// Shared chrome for every /lab/r3/ route. No dependencies, so it costs almost nothing on first load.
//
// - onPage(name, init): run init when <body data-page="name"> is on screen; init may return a cleanup
// - the door: a link with data-door tears the present open. Its window freezes and slips, the page splits along the
//   window's centre line, and the room stands behind it with its place-and-time stamp. The Back control, Escape and
//   the browser's own Back close the present again onto the same row of the front page the visitor left from,
//   "Today, Switzerland".
// - every other navigation gets a short, quiet dissolve; reduced motion gets a crossfade through the room's ground
// - the shared sound switch and the phone menu
// See README.md.
import { navigate } from 'astro:transitions/client';

const html = document.documentElement;
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IN_OUT = 'cubic-bezier(0.76, 0, 0.24, 1)';
const QUIET = 'cubic-bezier(0.33, 0, 0.15, 1)';
const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';

// ---------------------------------------------------------------- page lifecycle
const registry = [];
function run(entry) {
  const b = document.body;
  if (!b || b.dataset.page !== entry.name || entry.body === b) return;
  entry.body = b;
  try {
    const c = entry.init();
    entry.cleanup = typeof c === 'function' ? c : null;
  } catch (err) {
    console.error(err);
  }
}
/** Run init() whenever a page with <body data-page={name}> is shown. Return a function from init to clean up before the next swap. */
export function onPage(name, init) {
  const entry = { name, init, cleanup: null, body: null };
  registry.push(entry);
  if (document.readyState !== 'loading') run(entry);
  return entry;
}
document.addEventListener('astro:page-load', () => {
  syncSound();
  watchBand();
  registry.forEach(run);
});
document.addEventListener('astro:before-swap', (e) => {
  closeMenu(false);
  hideStamp(0);
  // the swap re-adds every <link rel=preload> of the new page; drop the ones this page has already fetched (shared
  // fonts, a room's plates), so the browser doesn't preload them again and warn that they went unused
  e.newDocument?.head.querySelectorAll('link[rel="preload"]').forEach((l) => {
    try { if (performance.getEntriesByName(new URL(l.getAttribute('href'), location.href).href).length) l.remove(); } catch (err) { /* keep it */ }
  });
  registry.forEach((e) => {
    if (e.cleanup) { try { e.cleanup(); } catch (err) { console.error(err); } }
    e.cleanup = null;
    e.body = null;
  });
});

// how the current page was reached: 'load' (first load or reload), 'push', 'replace' or 'traverse' (back/forward)
let navType = 'load';
let arrivedBy = '';
export const navigationType = () => navType;
/** 'door' when this page was opened through a door, 'back' when a door closed into it, '' otherwise */
export const arrival = () => arrivedBy;

/**
 * Put the scroll back where it belongs after you change the page height (pins, spacers).
 * Back/forward and reload: the saved position. A #hash: that element. Otherwise nothing.
 */
export function restoreScroll(scrollTo = (y) => window.scrollTo(0, y)) {
  const st = history.state;
  if ((navType === 'traverse' || navType === 'load') && st && typeof st.scrollY === 'number' && st.scrollY > 0) {
    scrollTo(st.scrollY);
    return;
  }
  if (location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) scrollTo(t.getBoundingClientRect().top + window.scrollY);
  }
}

// ---------------------------------------------------------------- sound (off by default, one switch for the whole site)
let audio = null;
let soundOn = false;
try { soundOn = sessionStorage.getItem('r3-sound') === '1'; } catch (e) { /* storage blocked */ }
function ctx() {
  if (audio) return audio;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audio = new AC();
  return audio;
}
function syncSound() {
  // one fixed label; aria-pressed carries the state
  document.querySelectorAll('[data-r3-sound]').forEach((b) => b.setAttribute('aria-pressed', String(soundOn)));
}
export const sound = {
  get on() { return soundOn; },
  set(v) {
    soundOn = !!v;
    try { sessionStorage.setItem('r3-sound', soundOn ? '1' : '0'); } catch (e) { /* storage blocked */ }
    if (soundOn) ctx()?.resume();
    syncSound();
    document.dispatchEvent(new CustomEvent('r3:sound', { detail: { on: soundOn } }));
  },
  /** The shared AudioContext, or null. Only make sound while sound.on is true. */
  get context() { return soundOn ? ctx() : null; },
};
document.addEventListener('click', (e) => {
  const b = e.target instanceof Element && e.target.closest('[data-r3-sound]');
  if (b) sound.set(!soundOn);
});
// the past: a short swell of room tone with a low note under it
function soundPast() {
  const c = sound.context;
  if (!c) return;
  const t = c.currentTime;
  const len = Math.floor(c.sampleRate * 1.1);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource();
  n.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'lowpass'; bp.frequency.setValueAtTime(380, t); bp.frequency.exponentialRampToValueAtTime(1400, t + 0.5);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
  n.connect(bp).connect(g).connect(c.destination);
  n.start(t); n.stop(t + 1.1);
  const o = c.createOscillator(); const og = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(82, t + 0.9);
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.07, t + 0.3); og.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
  o.connect(og).connect(c.destination);
  o.start(t); o.stop(t + 1.05);
}
// the present: two clean, high notes
function soundPresent() {
  const c = sound.context;
  if (!c) return;
  const t = c.currentTime;
  [1318.5, 1975.5].forEach((f, i) => {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i * 0.07);
    g.gain.exponentialRampToValueAtTime(0.045, t + i * 0.07 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.45);
    o.connect(g).connect(c.destination);
    o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.5);
  });
}

// ---------------------------------------------------------------- the pills follow the band under them
// A room sets --scrim on <body> to the colour of the band at the top of the screen (hazmat changes it per band,
// chemistry when it floods). The pills take that colour; here we pick the ink that reads best on it, so a dark band
// gets light pills. body[data-band] is 'dark' or 'light' while --scrim is set, and absent otherwise.
let paint = null;
function rgbOf(c) {
  paint = paint || document.createElement('canvas').getContext('2d');
  if (!paint || !c) return null;
  paint.fillStyle = '#010203';
  paint.fillStyle = c;
  const v = String(paint.fillStyle);
  if (v === '#010203') return null;
  if (v[0] === '#') return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
  const m = v.match(/[\d.]+/g);
  if (!m || (m.length > 3 && parseFloat(m[3]) < 0.2)) return null;
  return m.slice(0, 3).map(Number);
}
const lum = (rgb) => {
  const [r, g, b] = rgb.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function syncBand() {
  const b = document.body;
  if (!b) return;
  const rgb = rgbOf(getComputedStyle(b).getPropertyValue('--scrim').trim());
  if (!rgb) { if (b.dataset.band) delete b.dataset.band; return; }
  const L = lum(rgb);
  // light ink #F1F2EE (L 0.88) against dark ink #15181F (L 0.009)
  const band = (0.93 / (L + 0.05)) > ((L + 0.05) / 0.059) ? 'dark' : 'light';
  if (b.dataset.band !== band) b.dataset.band = band;
}
let bandObs = null;
function watchBand() {
  bandObs?.disconnect();
  if (!document.body || typeof MutationObserver === 'undefined') return;
  bandObs = new MutationObserver(syncBand);
  bandObs.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  syncBand();
}

// ---------------------------------------------------------------- the time layer: tint, grain, light
const TONES = { warm: '#E8C394', cold: '#AFC6E0', faded: '#D8CCB8' };
const toneColor = (v) => TONES[v] || v || TONES.faded;
function arrivalLook(body) {
  const ds = body?.dataset || {};
  if (!ds.arrivalStamp && !ds.arrivalTone) return null;
  return {
    stamp: ds.arrivalStamp || '',
    tone: toneColor(ds.arrivalTone),
    grain: ds.arrivalGrain ? Math.max(0, Math.min(1, parseFloat(ds.arrivalGrain))) : 0.6,
    settle: ds.arrivalSettle ? Math.max(0, Math.min(1, parseFloat(ds.arrivalSettle))) : 0,
  };
}
const el = (id) => document.getElementById(id);
const tint = () => document.querySelector('.r3-tint');
const grain = () => document.querySelector('.r3-grain');
const flash = () => document.querySelector('.r3-flash');
function stopAll(...nodes) { nodes.forEach((n) => n?.getAnimations().forEach((a) => a.cancel())); }
const finished = (a) => (a ? a.finished.catch(() => {}) : Promise.resolve());

function timeTo(level, tone, ms, easing = QUIET) {
  const t = tint(), g = grain();
  if (!t || !g) return Promise.resolve();
  if (tone) html.style.setProperty('--r3-tone', tone);
  const t0 = parseFloat(getComputedStyle(t).opacity) || 0;
  const g0 = parseFloat(getComputedStyle(g).opacity) || 0;
  stopAll(t, g);
  t.style.opacity = String(t0); g.style.opacity = String(g0);
  const on = level.tint > 0.001 || level.grain > 0.001;
  if (on) { t.classList.add('is-on'); g.classList.add('is-on'); }
  const a = t.animate([{ opacity: t0 }, { opacity: level.tint }], { duration: ms, easing, fill: 'forwards' });
  g.animate([{ opacity: g0 }, { opacity: level.grain }], { duration: ms, easing, fill: 'forwards' });
  return finished(a).then(() => {
    t.style.opacity = String(level.tint); g.style.opacity = String(level.grain);
    stopAll(t, g);
    if (!on) { t.classList.remove('is-on'); g.classList.remove('is-on'); }
  });
}
// The stamp shows once on arrival, holds, then fades. It also goes at once when the visitor
// scrolls 80px, opens another door, or the page swaps.
let stampTimer = 0;
let stampGen = 0;
let stampY = 0;
let stampAt = 0;
function hideStamp(ms = 0) {
  const s = el('r3-stamp');
  clearTimeout(stampTimer);
  const gen = ++stampGen;
  if (!s) return;
  if (!ms || !s.classList.contains('is-on')) {
    stopAll(s);
    s.classList.remove('is-on');
    return;
  }
  const o = parseFloat(getComputedStyle(s).opacity) || 0;
  stopAll(s);
  finished(s.animate([{ opacity: o }, { opacity: 0 }], { duration: ms, easing: QUIET, fill: 'forwards' })).then(() => {
    if (gen !== stampGen) return;
    s.classList.remove('is-on');
    stopAll(s);
  });
}
function showStamp(text, kind) {
  const s = el('r3-stamp');
  if (!s || !text) return;
  hideStamp(0);
  const gen = stampGen;
  s.querySelector('.r3-stamp-text').textContent = text;
  s.dataset.kind = kind;
  s.classList.add('is-on');
  stampY = window.scrollY;
  stampAt = performance.now();
  // a stamp is printed, not faded: it comes on in two hard steps, like the front page's stamps
  s.animate(reduced()
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, easing: 'steps(1, end)' }, { opacity: 1, offset: 0.34, easing: 'steps(1, end)' }, { opacity: 0.35, offset: 0.62, easing: 'steps(1, end)' }, { opacity: 1 }],
  reduced() ? { duration: 300, easing: QUIET, fill: 'forwards' } : { duration: 150, fill: 'forwards' });
  stampTimer = setTimeout(() => { if (gen === stampGen) hideStamp(900); }, 2800);
}
// the top scrim behind the fixed pills comes in once the page has moved; the stamp leaves on the first real scroll
let scrolled = false;
function onScroll() {
  const y = window.scrollY;
  const on = y > 24;
  if (on !== scrolled) { scrolled = on; html.classList.toggle('r3-scrolled', on); }
  const s = el('r3-stamp');
  if (!s || !s.classList.contains('is-on')) return;
  // pages may restore their scroll just after arrival: measure from where things settled
  if (performance.now() - stampAt < 450) { stampY = y; return; }
  if (Math.abs(y - stampY) > 80) hideStamp(320);
}
window.addEventListener('scroll', onScroll, { passive: true });
document.addEventListener('astro:page-load', () => { scrolled = false; onScroll(); });

// ---------------------------------------------------------------- the door: the present tears open
// In: the page freezes, the window's tint clears to its photograph and two slices of it slip sideways (the same tear
// as the front page's windows), then the present page itself splits along the window's centre line. Behind it, standing
// still, is the room's first screen. The room's title sets in and the place stamp appears.
// Back: the present closes in from the top and the bottom to the window's centre line, a hairline holds, and the window
// refills with its glimpse. Only that row moves.
// The split is the browser's own view transition: the old page is a snapshot whose clip opens (tokens.css names it
// r3-page and puts it on top); the new page is live underneath. Reduced motion, and browsers without view transitions,
// get a calm crossfade through the room's ground.
const KEY = 'r3-door';
const remember = (v) => { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
const recall = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };

const VT = typeof document.startViewTransition === 'function';
const OLD = '::view-transition-old(r3-page)';
const TEAR = 120;   // the freeze and the slipped slices
const SPLIT = 340;  // the present opens
const LEAD = 90;    // the title starts setting in this long before the split is fully open
const SET = 320;    // the room's title sets in (tokens.css r3-set, 60 ms per --set-i)
const CLOSE = 360;  // the present closes
const HOLD = 150;   // the hairline holds
const REFILL = 260; // the window refills
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const door = () => el('r3-door');
let closing = null; // the row a door closes into: { id, row, img, ground, tone }
let pending = null; // the crossfade: what the overlay does once the new page is in ('door' | 'close' | 'fade')
let look = null;    // the arrival look of the page being entered
let trip = null;    // the tear under way: { kind: 'in' | 'out', link, yc, closing, row, g }

function rectOf(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
function glimpseFor(link) {
  const row = link.closest('[data-door-row]');
  const g = link.querySelector('[data-door-glimpse]') || row?.querySelector('[data-door-glimpse]');
  return g && g.getBoundingClientRect().width > 2 ? g : link;
}
// the window's picture exactly as it is framed: its <img> by the box it is painted in (the page's own crop, offsets
// and scale included), else the window's background, else the door's data-door-img centred
function pictureOf(g, link) {
  const gr = rectOf(g);
  const img = g.querySelector('img');
  if (img && img.getBoundingClientRect().width > 2 && (img.currentSrc || img.src)) {
    const ir = rectOf(img);
    const cs = getComputedStyle(img);
    const fit = cs.objectFit;
    return {
      url: img.currentSrc || img.src,
      box: { x: ir.x - gr.x, y: ir.y - gr.y, w: ir.w, h: ir.h },
      size: fit === 'cover' || fit === 'contain' ? fit : fit === 'none' ? 'auto' : '100% 100%',
      pos: cs.objectPosition || '50% 50%',
    };
  }
  const cs = getComputedStyle(g);
  const m = cs.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
  if (m) return { url: m[1], box: { x: 0, y: 0, w: gr.w, h: gr.h }, size: cs.backgroundSize, pos: cs.backgroundPosition };
  return { url: link.dataset.doorImg || '', box: { x: 0, y: 0, w: gr.w, h: gr.h }, size: 'cover', pos: '50% 50%' };
}

// the overlay's parts, made on first use (the overlay persists across swaps, so they are made once per visit)
function parts() {
  const d = door();
  if (!d) return null;
  if (!d.r3) {
    const mk = (cls, tag = 'div') => { const n = document.createElement(tag); n.className = cls; return n; };
    d.replaceChildren();
    const win = mk('r3-door-win');
    const pics = [mk('r3-door-pic')];
    const slices = [0, 1].map(() => { const s = mk('r3-door-slice'); const p = mk('r3-door-pic'); s.append(p); pics.push(p); return s; });
    win.append(pics[0], ...slices);
    const edges = [mk('r3-door-edge', 'i'), mk('r3-door-edge', 'i')];
    d.append(win, ...edges);
    d.r3 = { d, win, pics, slices, edges };
  }
  return d.r3;
}
function resetDoor(p) {
  stopAll(p.d, p.win, ...p.slices, ...p.edges);
  p.win.classList.remove('is-on');
  p.edges.forEach((e) => { e.classList.remove('is-on'); e.style.transform = ''; });
  p.d.style.opacity = '';
}
function hideDoor() {
  const p = parts();
  if (!p) return;
  resetDoor(p);
  p.d.classList.remove('is-on');
}

// 0 to 120 ms: the freeze. The window's photograph, untinted, laid exactly over the window; two slices of it step
// sideways at about 25 fps, then it holds clean until the room is ready to stand behind the split.
const SLIP = [
  [[18, 70, -14], [74, 12, 9]],
  [[58, 31, 10], [8, 84, -12]],
  [[40, 54, -5], null],
];
function tear(link, g) {
  hideStamp(0);
  const row = link.closest('[data-door-row]');
  link.dataset.doorState = 'opening';
  if (row) row.dataset.doorState = 'opening';
  const p = parts();
  if (!p || g === link) return wait(TEAR);
  resetDoor(p);
  const r = rectOf(g);
  const pic = pictureOf(g, link);
  p.d.style.setProperty('--door-ground', 'transparent');
  Object.assign(p.win.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
  p.pics.forEach((n) => Object.assign(n.style, {
    backgroundImage: pic.url ? `url("${pic.url}")` : 'none', backgroundSize: pic.size, backgroundPosition: pic.pos,
    left: `${pic.box.x}px`, top: `${pic.box.y}px`, width: `${pic.box.w}px`, height: `${pic.box.h}px`,
  }));
  p.win.classList.add('is-on');
  p.d.classList.add('is-on');
  p.slices.forEach((s, i) => {
    const kf = SLIP.map((st, k) => {
      const b = st[i];
      return { offset: k / SLIP.length, easing: 'steps(1, end)', opacity: b ? 1 : 0, clipPath: b ? `inset(${b[0]}% 0% ${b[1]}% 0%)` : 'inset(0% 0% 100% 0%)', transform: `translateX(${b ? b[2] : 0}px)` };
    });
    kf.push({ offset: 1, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', transform: 'translateX(0px)' });
    s.animate(kf, { duration: TEAR, fill: 'both' });
  });
  return wait(TEAR);
}

// before the split, the room's first picture and its fonts are in memory, so it stands complete behind the present
function warmUp(doc, extra = [], cap = 700) {
  const jobs = [];
  const seen = new Set();
  const image = (src) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    const im = new Image();
    im.decoding = 'async';
    im.src = new URL(src, location.href).href;
    jobs.push(im.decode().catch(() => {}));
  };
  extra.forEach(image);
  if (doc) {
    doc.head.querySelectorAll('link[rel="preload"][as="image"]').forEach((l) => image(l.getAttribute('href')));
    doc.querySelectorAll('img[fetchpriority="high"]').forEach((i) => image(i.getAttribute('src')));
    doc.head.querySelectorAll('link[rel="preload"][as="font"]').forEach((l) => {
      const href = new URL(l.getAttribute('href') || '', location.href).href;
      if (performance.getEntriesByName(href).length) return;
      const c = document.createElement('link');
      c.rel = 'preload'; c.as = 'font'; c.type = l.type || 'font/woff2'; c.crossOrigin = 'anonymous'; c.href = href;
      jobs.push(new Promise((res) => { c.onload = res; c.onerror = res; }));
      document.head.append(c);
    });
  }
  return Promise.race([Promise.all(jobs), wait(cap)]);
}

// The view transition is ready a moment before the new page's scripts run (astro:page-load), and the clip is drawn
// on the main thread. So the split starts paused, which holds the present frozen, and plays two frames after those
// scripts have run: their first work never stalls the tear.
function whenSettled(t, go) {
  let done = false;
  const start = () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(go)); };
  if (t.loaded) start();
  else { t.onload = start; setTimeout(start, 900); }
}
function hold(anims, t, then) {
  anims.forEach((x) => x.pause());
  whenSettled(t, () => {
    if (trip !== t) return;
    anims.forEach((x) => x.play());
    if (then) anims[0].ready.then(then, () => {});
  });
}

// About 120 to 500 ms: the present splits along the window's centre line, top clipping up and bottom clipping down,
// each with a hard 1px ink edge. The room stands still behind it.
function splitOpen(t) {
  if (trip !== t) return;
  const H = window.innerHeight;
  const y = Math.round(Math.max(0, Math.min(H, t.yc)));
  const slit = (a, b) => `polygon(0% 0px, 100% 0px, 100% ${a}px, 0% ${a}px, 0% ${b}px, 100% ${b}px, 100% ${H}px, 0% ${H}px)`;
  const o = { duration: SPLIT, easing: IN_OUT, fill: 'forwards' };
  const a = html.animate([{ clipPath: slit(y, y) }, { clipPath: slit(0, H) }], { ...o, pseudoElement: OLD });
  const anims = [a];
  const p = parts();
  if (p) {
    p.d.classList.add('is-on');
    const [top, bot] = p.edges;
    top.classList.add('is-on'); bot.classList.add('is-on');
    anims.push(top.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0px)' }], o));
    anims.push(bot.animate([{ transform: `translateY(${y - 1}px)` }, { transform: `translateY(${H - 1}px)` }], o));
  }
  hold(anims, t, () => setTimeout(() => setIn(t), SPLIT - LEAD));
  finished(a).then(() => arrive(t));
}
// About 450 to 900 ms: the room's title sets in and the place stamp appears. It starts in the split's last frames
// (the room behind is live), so the title is set well inside the budget.
function setIn(t) {
  if (trip !== t || t.set) return;
  t.set = true;
  html.setAttribute('data-r3-arrive', 'set');
  document.dispatchEvent(new CustomEvent('r3:door-reveal', { detail: { door: true } }));
  settleLook(false);
  setTimeout(() => {
    if (html.getAttribute('data-r3-arrive') === 'set') html.removeAttribute('data-r3-arrive');
    document.dispatchEvent(new CustomEvent('r3:door-revealed', { detail: { door: true } }));
  }, SET + 80);
}
function arrive(t) {
  if (trip !== t) return;
  setIn(t);
  trip = null;
  hideDoor();
  html.removeAttribute('data-r3-trip');
}

// back: the present closes in from the top and the bottom onto the window's centre line, where a hairline holds
// The window is measured once the front page's own scripts have run (they may still move it), so until then a
// paused placeholder keeps the room's picture up.
function closeIn(t) {
  if (trip !== t) return;
  const keep = html.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 1000, pseudoElement: OLD });
  keep.pause();
  whenSettled(t, () => {
    if (trip !== t) { keep.cancel(); return; }
    const H = window.innerHeight;
    const r = t.g ? rectOf(t.g) : null;
    t.r = r;
    const y = Math.round(Math.max(1, Math.min(H - 1, r ? r.y + r.h / 2 : H / 2)));
    const o = { duration: CLOSE, easing: IN_OUT, fill: 'forwards' };
    const a = html.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: `inset(${y}px 0px ${H - y + 1}px 0px)` }], { ...o, pseudoElement: OLD });
    keep.cancel();
    const p = parts();
    if (p) {
      p.d.classList.add('is-on');
      const [top, bot] = p.edges;
      top.classList.add('is-on'); bot.classList.add('is-on');
      top.animate([{ transform: 'translateY(-1px)' }, { transform: `translateY(${y - 1}px)` }], o);
      bot.animate([{ transform: `translateY(${H}px)` }, { transform: `translateY(${y - 1}px)` }], o);
    }
    finished(a).then(() => wait(HOLD)).then(() => refill(t));
  });
}
// then the window refills from that line with its glimpse, "Today, Switzerland" shows, and the keyboard lands on the door
function refill(t) {
  if (trip !== t) return;
  showStamp('Today, Switzerland', 'today');
  soundPresent();
  const p = parts();
  if (p) {
    const [top, bot] = p.edges;
    bot.classList.remove('is-on');
    const r = t.r;
    const W = window.innerWidth;
    const side = r ? `inset(0px ${Math.max(0, W - r.x - r.w).toFixed(1)}px 0px ${Math.max(0, r.x).toFixed(1)}px)` : 'inset(0px 0px 0px 0px)';
    top.animate([
      { clipPath: 'inset(0px 0px 0px 0px)', opacity: 1 },
      { clipPath: side, opacity: 1, offset: 0.4 },
      { clipPath: side, opacity: 0, offset: 0.7 },
      { clipPath: side, opacity: 0 },
    ], { duration: REFILL, easing: QUIET, fill: 'forwards' });
  }
  if (t.g) t.fill = t.g.animate([{ clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }], { duration: REFILL, easing: OUT, fill: 'forwards' });
  wait(REFILL).then(() => land(t));
}
function land(t) {
  if (trip !== t) return;
  trip = null;
  hideDoor();
  html.removeAttribute('data-r3-trip');
  if (t.g) { t.fill?.cancel(); t.g.style.clipPath = ''; }
  const s = el('r3-stamp');
  if (!s?.classList.contains('is-on') || s.dataset.kind !== 'today') { showStamp('Today, Switzerland', 'today'); }
  if (t.row) {
    delete t.row.dataset.doorState;
    focusDoor(t.row);
    t.row.dispatchEvent(new CustomEvent('r3:door-closed', { bubbles: true }));
  }
}

// the crossfade (reduced motion, no view transitions, and every ordinary navigation)
function fadeIn(ground, ms = 220) {
  hideStamp(0);
  const p = parts();
  if (!p) return Promise.resolve();
  resetDoor(p);
  p.d.style.setProperty('--door-ground', ground || getComputedStyle(document.body).backgroundColor);
  p.d.classList.add('is-on');
  return finished(p.d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: QUIET, fill: 'forwards' }));
}
// after a door closes into its row, the keyboard lands on that row's door. The door is marked as landed until it
// loses focus, so the row doesn't treat this as the visitor opening it (it stays in today's light).
function focusDoor(row) {
  const a = row?.querySelector('a[data-door]');
  if (!a) return;
  a.setAttribute('data-landed', '');
  a.addEventListener('blur', () => a.removeAttribute('data-landed'), { once: true });
  a.focus({ preventScroll: true });
  if (document.activeElement !== a) a.removeAttribute('data-landed');
}
function reveal() {
  const p = parts();
  const kind = pending;
  pending = null;
  const rm = reduced();
  const today = arrivedBy === 'back' || (!look && arrivedBy !== 'door');
  if (!p || !p.d.classList.contains('is-on')) {
    if (look) settleLook(rm);
    return;
  }
  p.d.getAnimations().forEach((a) => { try { a.commitStyles(); } catch (e) { /* not rendered */ } a.cancel(); });
  let row = null;
  if (kind === 'close' && closing) {
    row = document.getElementById(closing.row);
    closing = null;
    timeTo({ tint: 0, grain: 0 }, null, 1);
    showStamp('Today, Switzerland', 'today');
    soundPresent();
    row?.dispatchEvent(new CustomEvent('r3:door-closing', { bubbles: true }));
  } else {
    document.dispatchEvent(new CustomEvent('r3:door-reveal', { detail: { door: kind === 'door' } }));
  }
  const a = p.d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: kind === 'fade' ? 340 : 300, easing: QUIET, fill: 'forwards' });
  if (look) settleLook(rm);
  else if (today && kind !== 'door') timeTo({ tint: 0, grain: 0 }, null, 200);
  finished(a).then(() => {
    hideDoor();
    if (row) { focusDoor(row); row.dispatchEvent(new CustomEvent('r3:door-closed', { bubbles: true })); }
    else document.dispatchEvent(new CustomEvent('r3:door-revealed', { detail: { door: kind === 'door' } }));
  });
}

// on arrival in the past: the stamp, and the light the experience keeps
// a reload or a deep link that opens partway down the page: the stamp would sit over the middle of the story
function openedDown() {
  if (arrivedBy === 'door') return false;
  const st = history.state || {};
  const saved = (navType === 'load' || navType === 'traverse') && typeof st.scrollY === 'number' ? st.scrollY : 0;
  return Math.max(window.scrollY, saved) > 80 || (!!location.hash && window.scrollY > 0);
}
function settleLook(rm) {
  const l = look;
  look = null;
  if (!l) return;
  if (!openedDown()) showStamp(l.stamp, 'past');
  timeTo({ tint: 0.5 * l.settle, grain: l.grain * l.settle }, l.tone, rm ? 1 : 400);
}
// the room's own light, at once: it stands still behind the present while the present opens
function lookNow(l) {
  const t = tint(), g = grain();
  if (!t || !g) return;
  stopAll(t, g);
  const level = l ? { tint: 0.5 * l.settle, grain: l.grain * l.settle } : { tint: 0, grain: 0 };
  if (l?.tone) html.style.setProperty('--r3-tone', l.tone);
  t.style.opacity = String(level.tint); g.style.opacity = String(level.grain);
  const on = level.tint > 0.001 || level.grain > 0.001;
  [t, g].forEach((n) => n.classList.toggle('is-on', on));
}

// the front page a visitor left from, so Back, Escape and the browser's Back all return to it (and to their row)
const closingFrom = (link) => ({ id: link.dataset.back, row: link.dataset.row, img: link.dataset.doorImg, ground: link.dataset.doorGround, tone: link.dataset.doorTone });
const backHref = (link, rec = recall()) => (rec?.from && link.dataset.row ? `${rec.from}#${link.dataset.row}` : link.href);
function syncBackLinks() {
  const rec = recall();
  if (!rec?.from) return;
  document.querySelectorAll('a[data-back]').forEach((a) => { a.href = backHref(a, rec); });
}

const samePath = (a, b) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');
document.addEventListener('astro:before-preparation', (e) => {
  navType = e.navigationType || 'push';
  arrivedBy = '';
  trip = null;
  html.removeAttribute('data-r3-trip');
  html.removeAttribute('data-r3-arrive');
  const src = e.sourceElement instanceof Element ? e.sourceElement : null;
  const link = src?.closest('a[data-door]');
  const samePage = samePath(e.to.pathname, e.from.pathname);
  // the browser's or the phone's own Back from an experience: a return trip if the page it lands on holds the row
  let maybe = null;
  if (!link && !closing && !samePage && navType === 'traverse') {
    const back = document.querySelector('a[data-back]');
    if (back) maybe = closingFrom(back);
  }
  if (link) {
    const st = history.state || {};
    const prev = recall();
    // through "Next experience" the visitor is still out from the same front page
    const from = document.body?.dataset.experience ? (prev?.from || '') : location.pathname;
    remember({ id: link.dataset.door, row: link.closest('[data-door-row]')?.id || '', index: st.index ?? null, y: window.scrollY, from });
    arrivedBy = 'door';
  } else if (closing) {
    arrivedBy = 'back';
  }
  if (samePage) return;
  const rm = reduced();
  const tearing = VT && !rm;
  const orig = e.loader;
  let anim = () => Promise.resolve();
  let extra = [];
  if (link && tearing) {
    const g = glimpseFor(link);
    const r = rectOf(g);
    trip = { kind: 'in', link, yc: r.y + r.h / 2 };
    soundPast();
    anim = () => tear(link, g);
  } else if (closing && tearing) {
    trip = { kind: 'out', closing };
    extra = [closing.img];
  } else if (maybe && tearing) {
    extra = [maybe.img];
  } else {
    pending = link ? 'door' : (closing || maybe) ? 'close' : 'fade';
    // through a door, fade through that room's own ground, so a dark room never flashes pale first
    const ground = link?.dataset.doorGround || (closing || maybe)?.ground;
    anim = () => fadeIn(ground, rm ? 200 : 220);
  }
  const mine = trip;
  e.loader = async () => {
    await Promise.all([anim(), orig().then(() => {
      const nd = e.newDocument;
      if (maybe && !closing) {
        if (nd?.getElementById(maybe.row)?.hasAttribute('data-door-row')) {
          closing = maybe;
          arrivedBy = 'back';
          if (tearing) trip = { kind: 'out', closing };
        } else if (pending === 'close') pending = 'fade';
      }
      look = arrivalLook(nd?.body);
      if (trip && trip === mine && trip.kind === 'in') return warmUp(nd);
      if (trip?.kind === 'out') return warmUp(null, extra, 500);
      return undefined;
    })]);
    // the page is ready: from here the old page is captured as one picture, named for the split
    if (trip && !e.signal?.aborted) html.setAttribute('data-r3-trip', trip.kind);
  };
});
document.addEventListener('astro:before-swap', (e) => {
  const t = trip;
  if (!t) return;
  const vt = e.viewTransition;
  // the present has been captured: what the overlay shows from here on belongs to the new page
  const p = parts();
  if (p) { resetDoor(p); p.d.style.setProperty('--door-ground', 'transparent'); }
  const run = () => (t.kind === 'in' ? splitOpen(t) : closeIn(t));
  const skip = () => (t.kind === 'in' ? arrive(t) : land(t));
  if (vt?.ready && VT) vt.ready.then(run, skip);
  else setTimeout(skip, 0);
});
document.addEventListener('astro:after-swap', () => {
  const t = trip;
  if (!t) return;
  // the swap replaced <html>'s attributes: name it again before the new page is captured
  html.setAttribute('data-r3-trip', t.kind);
  if (t.kind === 'in') {
    html.setAttribute('data-r3-arrive', 'hold');
    lookNow(look);
    return;
  }
  lookNow(null);
  hideStamp(0);
  t.closing = t.closing || closing;
  closing = null;
  const row = t.closing ? document.getElementById(t.closing.row) : null;
  t.row = row;
  t.g = row ? (row.querySelector('[data-door-glimpse]') || row) : null;
  if (t.g) t.g.style.clipPath = 'inset(50% 0% 50% 0%)';
  if (row) row.dataset.doorState = 'closing';
});
document.addEventListener('astro:page-load', () => {
  // first load or reload of an experience: its look, without the trip
  if (navType === 'load' && !look) look = arrivalLook(document.body);
  syncBackLinks();
  warmed.clear();
  if (trip) {
    // the tear runs from the view transition; the row hears that its door is closing
    if (trip.kind === 'out' && trip.row) trip.row.dispatchEvent(new CustomEvent('r3:door-closing', { bubbles: true }));
    // the new page's scripts have run (this listener comes after the pages' own): the split may play
    trip.loaded = true;
    trip.onload?.();
    return;
  }
  // arriving on a row by its anchor: the keyboard starts on that row's door (a closing door does this when it lands)
  if (pending !== 'close' && location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t?.matches('[data-door-row]')) requestAnimationFrame(() => focusDoor(t));
  }
  requestAnimationFrame(reveal);
});

// the room behind a door is fetched as soon as the visitor shows interest in it, so the freeze is never held long
const warmed = new Set();
function warmDoor(e) {
  const t = e.target instanceof Element ? e.target : null;
  const a = t?.closest('a[data-door]') || t?.closest('[data-door-row]')?.querySelector('a[data-door]');
  if (!a?.href) return;
  const u = a.href.split('#')[0];
  if (warmed.has(u) || samePath(new URL(u).pathname, location.pathname)) return;
  warmed.add(u);
  const l = document.createElement('link');
  l.rel = 'prefetch'; l.href = u;
  document.head.append(l);
}
document.addEventListener('pointerover', warmDoor, { passive: true });
document.addEventListener('focusin', warmDoor);
document.addEventListener('touchstart', warmDoor, { passive: true });

// Back to the front page: step back through history when that front page is the previous entry, so the browser's
// own saved scroll position comes back; otherwise go to the row on the front page the visitor came from
function goBack(link) {
  const rec = recall();
  const st = history.state || {};
  closing = closingFrom(link);
  // history.back() only when the visitor came into this room from its own row, one entry ago.
  // After "Next experience" the entry before is another room (its record has no row), so go to the row by its anchor.
  const fromRow = rec && rec.id === closing.id && rec.row && rec.row === closing.row;
  if (fromRow && typeof st.index === 'number' && rec.index === st.index - 1) history.back();
  else navigate(backHref(link, rec));
}
document.addEventListener('click', (e) => {
  const link = e.target instanceof Element && e.target.closest('a[data-back]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  goBack(link);
}, true);

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  if (menuOpen()) { e.preventDefault(); closeMenu(true); return; }
  const link = document.querySelector('a[data-back]');
  if (!link) return;
  if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"], dialog[open]')) return;
  e.preventDefault();
  goBack(link);
});

// ---------------------------------------------------------------- phone menu
const panel = () => el('r3-panel');
const menuOpen = () => !!panel()?.classList.contains('is-open');
// while the panel is open, everything else on the page is inert, so focus can't wander behind it
let inerted = [];
function setBehind(on) {
  inerted.forEach((n) => { n.inert = false; });
  inerted = [];
  if (!on) return;
  const p = panel();
  [...document.body.children].forEach((n) => {
    if (n === p || n.inert || n.tagName === 'SCRIPT' || n.contains(p)) return;
    n.inert = true;
    inerted.push(n);
  });
}
function openMenu() {
  const p = panel();
  if (!p) return;
  p.inert = false;
  setBehind(true);
  p.classList.add('is-open');
  document.querySelector('[data-menu]')?.setAttribute('aria-expanded', 'true');
  html.style.overflow = 'hidden';
  p.querySelector('a')?.focus({ preventScroll: true });
}
function closeMenu(focusButton) {
  const p = panel();
  if (!p || !p.classList.contains('is-open')) return;
  p.classList.remove('is-open');
  p.inert = true;
  setBehind(false);
  html.style.overflow = '';
  const b = document.querySelector('[data-menu]');
  b?.setAttribute('aria-expanded', 'false');
  if (focusButton) b?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  if (t.closest('[data-menu]')) openMenu();
  else if (t.closest('[data-menu-close]')) closeMenu(true);
  else if (t.closest('.r3-panel a')) closeMenu(false);
});
syncSound();
