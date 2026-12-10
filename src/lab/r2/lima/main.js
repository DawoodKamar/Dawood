import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { CustomBounce } from 'gsap/CustomBounce';
import Lenis from 'lenis';
import { createFluid } from './fluid.js';
import { createCover } from './transition.js';
import { sound } from './sound.js';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase, CustomBounce);
CustomBounce.create('settle', { strength: 0.22, squash: 1.6, squashID: 'settle-squash' });

const html = document.documentElement;
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => RM.matches;
const FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
const mobile = () => window.innerWidth < 760;
const BASE = '/lab/r2/lima';

let lenis = null;
let fluid = null;
let fluidTried = false;
let cover = null;
let ctx = null;
let page = '';
let scrollFactor = 1;
let lastScroll = window.scrollY;
let textScroll0 = 0;
let covering = false;
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const reveal = { a: 1, b: 1 };
let resizeTimer = 0;
const cleanups = [];

// ---------------------------------------------------------------- scroll
function setupLenis() {
  if (reduced() || lenis) return;
  lenis = new Lenis({ lerp: 0.105, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
}
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((time) => {
  if (lenis) lenis.raf(time * 1000);
  tick();
});

// ---------------------------------------------------------------- water
function ensureFluid() {
  if (fluid || fluidTried) return fluid;
  fluidTried = true;
  if (html.classList.contains('no-gl')) return null;
  const c = document.getElementById('water');
  try {
    fluid = createFluid(c, { mobile: mobile() || !FINE.matches, inkUrl: `${BASE}/gen/ink-flood.webp` });
  } catch (e) {
    fluid = null;
  }
  if (!fluid) html.classList.add('no-gl');
  return fluid;
}

function tick() {
  const y = window.scrollY;
  const dy = y - lastScroll;
  lastScroll = y;
  if (fluid && fluid.state.running) {
    if (dy) {
      fluid.scroll(dy * scrollFactor);
      fluid.inkScroll(dy);
      // fast scrolling drags the water along with the page
      if (scrollFactor > 0 && Math.abs(dy) > 3) {
        const v = gsap.utils.clamp(-80, 80, dy);
        fluid.stir(window.innerWidth * (0.2 + Math.random() * 0.6), window.innerHeight * (0.3 + Math.random() * 0.4), 0, -v, { force: 2.2, radius: 0.6 });
      }
    }
    fluid.setTextOffset((y - textScroll0) / fluid.canvas.clientHeight);
    fluid.frame();
  }
  if (cover && covering) cover.draw();
  tuckNav(dy, y);
  moveCursor();
}

let navEl = null;
let tuckAcc = 0;
function tuckNav(dy, y) {
  if (!navEl || !navEl.isConnected) navEl = document.querySelector('.nav');
  if (!navEl) return;
  navEl.classList.toggle('is-scrolled', y > 120);
  if (!dy) return;
  tuckAcc = Math.sign(dy) === Math.sign(tuckAcc) ? tuckAcc + dy : dy;
  if (y < 120) navEl.classList.remove('is-tucked');
  else if (tuckAcc > 40) navEl.classList.add('is-tucked');
  else if (tuckAcc < -40) navEl.classList.remove('is-tucked');
}

document.addEventListener('visibilitychange', () => {
  if (!fluid) return;
  if (document.hidden) fluid.stop();
  else if (page === 'home' && !reduced()) fluid.start();
});

// the hero name is drawn into the water: we paint it into a texture at the exact place the DOM puts it
const tc = document.createElement('canvas');
const tctx = tc.getContext('2d');
const WEIGHTS = [150, 400, 760];
const CH = ['#ff0000', '#00ff00', '#0000ff'];
function drawText() {
  if (!fluid) return;
  const lines = document.querySelectorAll('.hn-line');
  if (!lines.length) { fluid.clearText(); return; }
  const cw = fluid.canvas.clientWidth;
  const W = fluid.canvas.width, H = fluid.canvas.height;
  if (!W || !H || !cw) return;
  const k = W / cw;
  if (tc.width !== W || tc.height !== H) { tc.width = W; tc.height = H; }
  tctx.globalCompositeOperation = 'source-over';
  tctx.fillStyle = '#000';
  tctx.fillRect(0, 0, W, H);
  tctx.globalCompositeOperation = 'lighter';
  tctx.textBaseline = 'alphabetic';
  const prog = [reveal.a, reveal.b];
  const hasLS = 'letterSpacing' in tctx;
  lines.forEach((ln, i) => {
    const r = ln.getBoundingClientRect();
    const cs = getComputedStyle(ln);
    const fs = parseFloat(cs.fontSize) * k;
    const ls = (parseFloat(cs.letterSpacing) || 0) * k;
    const text = ln.textContent.trim();
    const domW = cs.fontWeight;
    // glyph centres as the DOM sets them
    tctx.font = `${domW} ${fs}px Switzer`;
    if (hasLS) tctx.letterSpacing = `${ls}px`;
    const m = tctx.measureText(text);
    const asc = m.fontBoundingBoxAscent ?? fs * 0.82;
    const desc = m.fontBoundingBoxDescent ?? fs * 0.2;
    const centres = [];
    let prev = 0;
    for (let c = 0; c < text.length; c++) {
      const x1 = tctx.measureText(text.slice(0, c + 1)).width;
      centres.push((prev + x1 - (hasLS ? ls : 0)) / 2);
      prev = x1;
    }
    const lh = r.height * k;
    const base = r.top * k + (lh - (asc + desc)) / 2 + asc;
    const p = prog[i] ?? 1;
    const dy = (1 - p) * lh * 1.15;
    const x0 = r.left * k;
    tctx.save();
    tctx.beginPath();
    tctx.rect(0, r.top * k - lh * 0.1, W, lh * 1.2);
    tctx.clip();
    WEIGHTS.forEach((w, wi) => {
      tctx.fillStyle = CH[wi];
      if (wi === 0) {
        tctx.font = `${domW} ${fs}px Switzer`;
        if (hasLS) tctx.letterSpacing = `${ls}px`;
        tctx.fillText(text, x0, base + dy);
        return;
      }
      tctx.font = `${w} ${fs}px Switzer`;
      if (hasLS) tctx.letterSpacing = '0px';
      for (let c = 0; c < text.length; c++) {
        const gw = tctx.measureText(text[c]).width;
        tctx.fillText(text[c], x0 + centres[c] - gw / 2, base + dy);
      }
    });
    tctx.restore();
  });
  tctx.globalCompositeOperation = 'source-over';
  textScroll0 = window.scrollY;
  fluid.setText(tc, 0);
}

function dropAt(x, y, size = 1, o = {}) {
  if (!fluid) return;
  fluid.drop(x, y, { size, ...o });
  sound.drop(size);
}

// ---------------------------------------------------------------- cursor
const cursorEl = document.querySelector('.cursor');
const cLabel = cursorEl?.querySelector('.c-label');
const cpos = { x: pointer.x, y: pointer.y };
let cState = '';
if (FINE.matches) html.classList.add('has-cursor');

function setCursor(state, label = '') {
  if (!cursorEl) return;
  if (state === cState && cLabel.textContent === label) return;
  cState = state;
  cursorEl.dataset.state = state;
  if (label) cLabel.textContent = label;
}
function moveCursor() {
  if (!cursorEl || !FINE.matches) return;
  cpos.x += (pointer.x - cpos.x) * 0.28;
  cpos.y += (pointer.y - cpos.y) * 0.28;
  cursorEl.style.transform = `translate3d(${cpos.x}px, ${cpos.y}px, 0)`;
  movePeek();
}
const isWater = (el) => !!el && !el.closest('a, button, input, textarea, select, label, .rx, [data-nodrop]');

document.addEventListener('pointerover', (e) => {
  const t = e.target.closest?.('[data-cursor]');
  if (t) {
    const s = t.dataset.cursor;
    setCursor(s, s === 'see' ? 'See it' : '');
  } else if (page === 'home' && fluid && !reduced() && isWater(e.target)) {
    setCursor('drop', 'Add a drop');
  } else setCursor('');
});

window.addEventListener('pointermove', (e) => {
  const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
  pointer.x = e.clientX; pointer.y = e.clientY;
  if (e.pointerType === 'mouse' && fluid && fluid.state.running && !reduced() && (dx || dy)) {
    fluid.stir(e.clientX, e.clientY, dx, dy, { force: 6, radius: 0.06 });
  }
}, { passive: true });

window.addEventListener('pointerdown', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY;
  cursorEl?.classList.add('is-down');
  if (e.button !== 0 || page !== 'home' || !fluid || !fluid.state.running || reduced()) return;
  if (!isWater(e.target)) return;
  dropAt(e.clientX, e.clientY, 0.75 + Math.random() * 0.35);
});
window.addEventListener('pointerup', () => cursorEl?.classList.remove('is-down'));

// magnetic buttons
function magnetic(root) {
  if (!FINE.matches) return;
  root.querySelectorAll('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    const strength = el.classList.contains('ppt-cv') ? 0.35 : 0.25;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
  });
}

// ---------------------------------------------------------------- sound toggle
function syncSound() {
  document.querySelectorAll('[data-sound]').forEach((b) => {
    b.setAttribute('aria-pressed', String(sound.on));
    const l = b.querySelector('.snd-label');
    if (l) l.textContent = sound.on ? 'Sound on' : 'Sound off';
  });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-sound]');
  if (!b) return;
  sound.set(!sound.on);
  sound.remember();
  syncSound();
  if (sound.on) sound.drop(0.8);
});
sound.restore();

// same-page anchors scroll smoothly instead of jumping
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href*="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const url = new URL(a.href, location.href);
  if (url.pathname !== location.pathname || !url.hash) return;
  const target = document.querySelector(url.hash);
  if (!target) return;
  e.preventDefault();
  history.replaceState(history.state, '', url.hash);
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}, true);

// ---------------------------------------------------------------- page transitions
const coverCanvas = document.getElementById('cover');
const coverLabel = document.querySelector('.cover-label');
function labelFor(path) {
  if (path.includes('/cv')) return 'Curriculum vitae';
  return 'Dawood Kamar';
}
function coverIn(to) {
  return new Promise((resolve) => {
    if (!cover) cover = createCover(coverCanvas);
    if (!cover) { resolve(); return; }
    cover.setCenter(pointer.x, pointer.y);
    cover.state.cover = 0;
    cover.state.drain = 0;
    covering = true;
    coverCanvas.classList.add('is-on');
    lenis?.stop();
    sound.drop(1.3);
    coverLabel.textContent = labelFor(to.pathname);
    gsap.timeline({ onComplete: resolve })
      .to(cover.state, { cover: 1, duration: 0.95, ease: 'power2.in' })
      .fromTo(coverLabel, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, 0.55);
  });
}
function coverOut() {
  if (!cover || !covering) return;
  gsap.timeline({
    onComplete: () => { covering = false; coverCanvas.classList.remove('is-on'); cover.state.cover = 0; },
  })
    .to(coverLabel, { opacity: 0, y: -24, duration: 0.45, ease: 'power2.in' }, 0.1)
    .to(cover.state, { drain: 1, duration: 1.25, ease: 'power2.inOut' }, 0.15);
}

document.addEventListener('astro:before-preparation', (e) => {
  if (reduced()) return;
  const orig = e.loader;
  const to = e.to;
  e.loader = async () => {
    await Promise.all([coverIn(to), orig()]);
  };
});
document.addEventListener('astro:before-swap', () => {
  teardown();
});
document.addEventListener('astro:page-load', () => {
  init();
  if (covering) coverOut();
});

// ---------------------------------------------------------------- page lifecycle
function teardown() {
  if (ctx) { ctx.revert(); ctx = null; }
  while (cleanups.length) cleanups.pop()();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  hidePeek(true);
  setCursor('');
  scrollFactor = 1;
  if (fluid) { fluid.setFlood(0); fluid.clearText(); }
}

function init() {
  page = document.body.dataset.page || '';
  setupLenis();
  syncSound();
  lastScroll = window.scrollY;
  if (lenis) { lenis.start(); lenis.resize(); }
  ctx = gsap.context(() => {
    if (page === 'home') initHome();
    else initCv();
    magnetic(document);
  });
  // with pinned sections in place, arrive at the right anchor
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    if (location.hash) {
      const t = document.querySelector(location.hash);
      if (t) {
        if (lenis) lenis.scrollTo(t, { immediate: true, force: true });
        else t.scrollIntoView();
      }
    }
  });
}

// ---------------------------------------------------------------- home
function landPoint() {
  const tip = document.querySelector('.burette--hero .bu-glass');
  const r = tip.getBoundingClientRect();
  // the burette is hidden in the reduced-motion version: fall back to where it would hang
  const x = r.width ? r.left + r.width / 2 : window.innerWidth * (mobile() ? 0.66 : 0.64);
  // phones: the name sits mid-screen and the drop lands in the middle of the second line
  const l2 = mobile() && document.querySelector('.hn-line--2');
  const y = l2 ? l2.getBoundingClientRect().top + l2.offsetHeight * 0.42 : window.innerHeight * 0.33;
  return { x, y, fall: y - r.bottom };
}

function initHome() {
  const f = ensureFluid();
  const canvas = document.getElementById('water');
  canvas.style.visibility = '';
  if (f) {
    f.params.densityDissipation = 0.12;
    f.clearDye();
    f.setFlood(0);
  }

  const first = html.classList.contains('intro');
  const ready = Promise.all(WEIGHTS.map((w) => document.fonts.load(`${w} 100px Switzer`))).catch(() => {}).then(() => document.fonts.ready);

  if (!f) {
    html.classList.remove('intro');
  } else if (reduced()) {
    html.classList.remove('intro');
    ready.then(() => {
      reveal.a = reveal.b = 1;
      drawText();
      const p = landPoint();
      f.drop(p.x, p.y, { size: 1.3, satellites: 4 });
      f.drop(p.x - window.innerWidth * 0.05, p.y + window.innerHeight * 0.1, { size: 0.7 });
      f.presimulate(150, 1 / 60);
    });
  } else {
    f.start();
    heroIntro(first, ready);
  }

  initSplits();
  initRows();
  initEndpoint();
  initProcedure();
  initFooter();

  // redraw the name in the water when the layout changes
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!fluid) return;
      fluid.resize();
      drawText();
      if (reduced()) fluid.renderOnce();
    }, 120);
  };
  window.addEventListener('resize', onResize);
  cleanups.push(() => window.removeEventListener('resize', onResize));
}

function heroIntro(first, ready) {
  const bu = document.querySelector('.burette--hero');
  const drop = bu.querySelector('.bu-drop');
  const fades = ['.hero-foot > *', '.hero-hint', '.nav'];
  reveal.a = 0; reveal.b = 0;
  gsap.set(fades, { autoAlpha: 0, y: 26 });
  gsap.set(bu, { yPercent: -112, y: 0, visibility: 'visible' });
  gsap.set(drop, { scale: 0, y: 0, autoAlpha: 1 });
  html.classList.remove('intro');

  // arriving already scrolled (reload, back button): no drop, the hero is simply there when you scroll up
  if (window.scrollY > window.innerHeight * 0.5) {
    reveal.a = 1; reveal.b = 1;
    gsap.set(fades, { autoAlpha: 1, clearProps: 'transform' });
    gsap.set(bu, { visibility: 'hidden' });
    document.querySelector('.nav')?.classList.add('is-tucked');
    ready.then(drawText);
    return;
  }

  ready.then(() => {
    drawText();
    const tl = gsap.timeline({ delay: first ? 0.25 : 0.05 });
    tl.to(bu, { yPercent: 0, duration: first ? 1.0 : 0.6, ease: 'expo.out' })
      .to(drop, { scale: 0.55, duration: first ? 0.7 : 0.3, ease: 'power2.out' }, '<0.35')
      .to(drop, { scale: 1, duration: first ? 0.9 : 0.35, ease: 'power1.inOut' })
      .to(drop, { scaleY: 1.12, scaleX: 0.94, duration: 0.16, ease: 'power1.in' })
      .to(drop, { y: () => landPoint().fall, scaleY: 1.2, scaleX: 0.88, duration: 0.46, ease: 'power2.in' })
      .add(() => {
        const q = landPoint();
        gsap.set(drop, { autoAlpha: 0 });
        dropAt(q.x, q.y, mobile() ? 1.0 : 1.3, { satellites: 2 });
      })
      .to(reveal, { a: 1, duration: 1.4, ease: 'expo.out', onUpdate: drawText }, '<')
      .to(reveal, { b: 1, duration: 1.4, ease: 'expo.out', onUpdate: drawText }, '<0.14')
      .to(fades, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out' }, '<0.25')
      .add(() => {
        // a second, smaller drop so the bloom is not a single shape
        const q = landPoint();
        dropAt(q.x + window.innerWidth * (mobile() ? 0.08 : 0.05), q.y + window.innerHeight * 0.02, 0.62, { satellites: 1 });
      }, '<0.5')
      .to(bu, { yPercent: -112, duration: 1.1, ease: 'expo.inOut' }, '<0.4')
      .add(() => {
        try { sessionStorage.setItem('lima-intro', '1'); } catch (e) { /* storage blocked */ }
        gsap.set(fades, { clearProps: 'transform' });
      });
  });
}

// line reveals for headings
function initSplits() {
  if (reduced()) return;
  document.querySelectorAll('.rx-title, .proc-title').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 105,
          duration: 1.2,
          stagger: 0.09,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 82%', toggleActions: 'play none none none' },
        });
      },
    });
  });
}

// ---------------------------------------------------------------- conversions
const peek = document.querySelector('.peek');
const peekIn = peek?.querySelector('.peek-in');
const peekImg = peek?.querySelector('img');
const peekTint = peek?.querySelector('.peek-tint');
const peekCap = peek?.querySelector('.peek-cap');
const pk = { x: 0, y: 0, on: false, rot: 0, row: null };
// the print develops over the reaction arrow, where a chemist writes the conditions, so it never hides what went in or came out
function peekTarget() {
  const w = peek.offsetWidth, h = peek.offsetHeight;
  const a = (pk.row?.querySelector('.rx-arrow') || pk.row)?.getBoundingClientRect();
  const cx = a ? a.left + a.width / 2 : pointer.x;
  const cy = a ? a.top + a.height / 2 : pointer.y;
  const vw = document.documentElement.clientWidth;
  return {
    x: gsap.utils.clamp(16, vw - w - 16, cx - w / 2 + (pointer.x - cx) * 0.035),
    y: gsap.utils.clamp(16, window.innerHeight - h - 16, cy - h / 2 + (pointer.y - cy) * 0.25),
  };
}
function showPeek(row) {
  if (!peek || !row.dataset.img) return;
  if (peekImg.getAttribute('src') !== row.dataset.img) peekImg.src = row.dataset.img;
  peekCap.textContent = row.dataset.cap || '';
  pk.row = row;
  if (!pk.on) { const t = peekTarget(); pk.x = t.x; pk.y = t.y + 40; }
  pk.on = true;
  gsap.killTweensOf([peekIn, peekTint, peekImg]);
  gsap.set(peek, { autoAlpha: 1 });
  gsap.fromTo(peekIn, { clipPath: 'circle(0% at 50% 70%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.9, ease: 'expo.out' });
  gsap.fromTo(peekTint, { opacity: 1 }, { opacity: 0, duration: 1.1, delay: 0.1, ease: 'power2.out' });
  gsap.fromTo(peekImg, { scale: 1.18, filter: 'grayscale(1) contrast(1.2)' }, { scale: 1, filter: 'grayscale(0) contrast(1)', duration: 1.2, ease: 'expo.out' });
}
function hidePeek(now = false) {
  if (!peek) return;
  pk.on = false;
  gsap.killTweensOf([peekIn, peekTint, peekImg]);
  if (now) { gsap.set(peek, { autoAlpha: 0 }); return; }
  gsap.to(peekIn, { clipPath: 'circle(0% at 50% 30%)', duration: 0.45, ease: 'power2.in', onComplete: () => gsap.set(peek, { autoAlpha: 0 }) });
}
function movePeek() {
  if (!peek || !pk.on) return;
  const { x: tx, y: ty } = peekTarget();
  const k = 1 - Math.pow(0.88, gsap.ticker.deltaRatio(60));
  const nx = pk.x + (tx - pk.x) * k;
  const ny = pk.y + (ty - pk.y) * k;
  pk.rot += (gsap.utils.clamp(-8, 8, (nx - pk.x) * 0.25) - pk.rot) * 0.15;
  pk.x = nx; pk.y = ny;
  peek.style.transform = `translate3d(${pk.x}px, ${pk.y}px, 0) rotate(${pk.rot}deg)`;
}

function initRows() {
  const list = document.querySelector('.rx-list');
  if (!list) return;
  const rows = gsap.utils.toArray('.rx');
  rows.forEach((row) => {
    const inn = row.querySelector('.rx-in');
    const out = row.querySelector('.rx-out');
    const shaft = row.querySelector('.rx-shaft');
    const head = row.querySelector('.rx-head-l');
    const notes = row.querySelectorAll('.rx-cond, .rx-cat');
    const meta = row.querySelector('.rx-meta');
    const fig = row.querySelector('.rx-fig');

    if (!reduced()) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 86%', toggleActions: 'play none none none' } });
      tl.from(inn, { opacity: 0, x: -24, duration: 0.9, ease: 'expo.out' })
        .from(shaft, { scaleX: 0, duration: 0.8, ease: 'expo.inOut' }, 0.1)
        .from(head, { opacity: 0, x: -10, duration: 0.4, ease: 'power2.out' }, 0.72)
        .from(notes, { opacity: 0, y: (i) => (i ? -8 : 8), duration: 0.6, ease: 'power2.out' }, 0.45)
        // the product precipitates: it comes out of solution, thin to heavy
        .fromTo(out, { '--w': 100, opacity: 0, filter: 'blur(8px)' }, { '--w': 720, opacity: 1, filter: 'blur(0px)', duration: 1.3, ease: 'expo.out' }, 0.62)
        .from(meta, { opacity: 0, duration: 0.6 }, 0.9);
      if (fig && mobile()) {
        gsap.fromTo(fig, { clipPath: 'circle(0% at 50% 50%)' }, {
          clipPath: 'circle(75% at 50% 50%)', duration: 1.2, ease: 'expo.out',
          scrollTrigger: { trigger: fig, start: 'top 85%', toggleActions: 'play none none none' },
        });
      }
    }

    if (FINE.matches) {
      row.addEventListener('pointerenter', () => {
        list.classList.add('is-hovering');
        row.classList.add('is-hot');
        if (row.dataset.img) showPeek(row);
        if (!reduced()) gsap.to(out, { '--w': 860, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
      });
      row.addEventListener('pointerleave', () => {
        list.classList.remove('is-hovering');
        row.classList.remove('is-hot');
        if (row.dataset.img) hidePeek();
        if (!reduced()) gsap.to(out, { '--w': 720, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
      });
    }
  });
}

// ---------------------------------------------------------------- the endpoint
function initEndpoint() {
  const sec = document.getElementById('endpoint');
  if (!sec) return;
  const pin = sec.querySelector('.ep-pin');
  const val = sec.querySelector('.ep-val');
  const num = sec.querySelector('.ep-num');
  const bu = sec.querySelector('.burette--ep');
  const bdrop = bu.querySelector('.bu-drop');
  const tip = bu.querySelector('.bu-glass');
  const readings = sec.querySelectorAll('.ep-readings li');
  const tracked = [...sec.querySelectorAll('[data-flood-track]'), document.querySelector('.nav'), cursorEl, bu];
  const values = ['0.6', '2.4', '5.1'];
  const weights = [100, 430, 900];
  let idx = -1;
  let lastP = 0;
  let swelled = false;
  const impact = { x: 0, y: 0 };

  function setReading(i, animate) {
    if (i === idx) return;
    idx = i;
    readings.forEach((li, j) => { li.classList.toggle('is-on', j === i); li.classList.toggle('is-past', j < i); });
    gsap.to(num, { '--w': weights[i], duration: animate ? 1.4 : 0, ease: 'expo.out', overwrite: 'auto' });
    if (animate) gsap.to(val, { duration: 0.7, scrambleText: { text: values[i], chars: '0123456789', speed: 0.9, revealDelay: 0.15 }, overwrite: 'auto' });
    else val.textContent = values[i];
  }

  if (reduced() || !fluid) {
    setReading(2, false);
    readings.forEach((li) => li.classList.add('is-past'));
    return;
  }
  setReading(0, false);

  function impactPoint() {
    const r = tip.getBoundingClientRect();
    impact.x = r.left + r.width / 2;
    impact.y = mobile() ? window.innerHeight * 0.46 : window.innerHeight * 0.52;
    return impact;
  }
  impactPoint();

  function fall(size, onLand) {
    const p = impactPoint();
    const tr = tip.getBoundingClientRect();
    gsap.killTweensOf(bdrop);
    gsap.timeline()
      .fromTo(bdrop, { scale: 0, y: 0, autoAlpha: 1 }, { scale: size * 0.7, duration: 0.3, ease: 'power2.out' })
      .to(bdrop, { y: p.y - tr.bottom, scaleY: size * 0.8, scaleX: size * 0.6, duration: 0.38, ease: 'power2.in' })
      .add(() => {
        gsap.set(bdrop, { autoAlpha: 0 });
        dropAt(p.x, p.y, size * (mobile() ? 0.9 : 1.1), { amount: 0.8 + size * 0.3, satellites: 1 });
        if (onLand) onLand();
      });
  }

  function wet(f) {
    const H = window.innerHeight, W = window.innerWidth;
    const aspect = W / H;
    const reach = f * (1.35 * Math.max(aspect, 1) + 0.3) * H - 0.12 * H;
    tracked.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = el === cursorEl ? pointer.x : r.left + r.width / 2;
      const cy = el === cursorEl ? pointer.y : r.top + Math.min(r.height / 2, 60);
      const d = Math.hypot((cx - impact.x), cy - impact.y);
      el.classList.toggle('is-wet', f > 0 && d < reach);
    });
    document.body.classList.toggle('is-flooded', f > 0.5);
  }

  function apply(p, withDrops, dir) {
    fluid.params.densityDissipation = p < 0.6 ? 0.75 : 0.6;
    if (withDrops && dir > 0) {
      [0.08, 0.16, 0.38, 0.47].forEach((d) => { if (lastP < d && p >= d) fall(0.6); });
      if (lastP < 0.27 && p >= 0.27) fall(0.9, () => setReading(1, true));
      if (lastP < 0.58 && p >= 0.58) fall(1.25, () => { setReading(2, true); if (!swelled) { sound.swell(); swelled = true; } });
    } else {
      setReading(p < 0.27 ? 0 : p < 0.58 ? 1 : 2, withDrops);
      if (p < 0.58) swelled = false;
    }
    const fl = gsap.utils.clamp(0, 1, (p - 0.6) / 0.3);
    const e = gsap.parseEase('power1.inOut')(fl);
    fluid.setFlood(e, impact.x, impact.y);
    wet(e);
    lastP = p;
  }

  // apply state after ScrollTrigger has finished refreshing, never inside the refresh
  let syncQueued = false;
  function syncLater(self) {
    if (syncQueued) return;
    syncQueued = true;
    requestAnimationFrame(() => { syncQueued = false; impactPoint(); apply(self.progress, false, 0); });
  }

  ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    end: () => '+=' + window.innerHeight * 3.4,
    pin,
    anticipatePin: 1,
    onToggle(self) {
      scrollFactor = self.isActive ? 0 : 1;
    },
    onUpdate(self) { apply(self.progress, true, self.direction); },
    // arriving below the endpoint (reload, a #method link) must find the water already pink
    onRefresh(self) { syncLater(self); },
    onLeave() { fluid.setFlood(1, impact.x, impact.y); wet(1); },
    onLeaveBack() { fluid.setFlood(0); wet(0); },
  });
}

// ---------------------------------------------------------------- procedure
function initProcedure() {
  const gates = document.querySelector('.gates');
  if (!gates || reduced()) return;
  const drop = gates.querySelector('.gate-drop');
  const items = gates.querySelectorAll('.gate');
  ScrollTrigger.create({
    trigger: gates,
    start: 'top 62%',
    end: 'bottom 52%',
    scrub: 0.5,
    onUpdate(self) {
      const h = gates.offsetHeight;
      const y = self.progress * (h + 4);
      gsap.set(drop, { y });
      items.forEach((g) => {
        const passed = y + 14 >= g.offsetTop;
        if (passed && !g.classList.contains('is-passed')) sound.tick();
        g.classList.toggle('is-passed', passed);
      });
    },
  });
}

// ---------------------------------------------------------------- footer: the precipitate
function initFooter() {
  const name = document.querySelector('.ppt-name');
  if (!name) return;
  document.querySelector('[data-clear]')?.addEventListener('click', () => {
    const done = () => {
      if (!fluid || reduced()) return;
      const p = landPoint();
      setTimeout(() => dropAt(p.x, p.y, 1.2, { satellites: 4 }), 250);
    };
    if (lenis) lenis.scrollTo(0, { duration: 2.6, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: done });
    else { window.scrollTo(0, 0); done(); }
    document.getElementById('hero-name')?.setAttribute('tabindex', '-1');
    document.getElementById('hero-name')?.focus({ preventScroll: true });
  });
  if (reduced()) return;
  const split = SplitText.create(name, { type: 'chars', charsClass: 'ppt-c' });
  gsap.set(split.chars, { display: 'inline-block' });
  gsap.from(split.chars, {
    y: () => -gsap.utils.random(window.innerHeight * 0.5, window.innerHeight * 1.1),
    rotation: () => gsap.utils.random(-70, 70),
    opacity: 0,
    duration: 1.5,
    ease: 'settle',
    stagger: { each: 0.06, from: 'random' },
    scrollTrigger: { trigger: '.ppt', start: 'top 40%', toggleActions: 'play none none none' },
  });
  gsap.from('.ppt-cv', {
    scale: 0.6, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.ppt', start: 'top 55%', toggleActions: 'play none none none' },
  });
}

// ---------------------------------------------------------------- cv
function initCv() {
  if (fluid) { fluid.stop(); fluid.clearDye(); }
  html.classList.remove('intro');
  document.body.classList.remove('is-flooded');
  document.querySelector('.nav')?.classList.remove('is-wet');
  cursorEl?.classList.remove('is-wet');
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  if (reduced()) return;
  const name = document.querySelector('.cv-name');
  if (name) {
    SplitText.create(name, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out', delay: covering ? 0.55 : 0.1 });
      },
    });
  }
  gsap.from('.cv-path li', { opacity: 0, x: -14, duration: 0.8, stagger: 0.07, ease: 'expo.out', delay: covering ? 0.8 : 0.3 });
}
