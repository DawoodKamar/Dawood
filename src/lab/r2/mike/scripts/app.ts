// Class 9: motion system. One script for every page, re-initialised on each
// client-side navigation. Everything here upgrades a page that is complete without it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import type { GL } from './placard';

gsap.registerPlugin(ScrollTrigger, SplitText);

const html = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const motion = !calm;
const BASE = '/lab/r2/mike';

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

// ---------------------------------------------------------------- flags
// The router replaces <html> attributes on navigation, so state classes are kept here and re-applied.
const flags = new Set<string>(['js', 'is-booted']);
let grainUrl = '';
function flag(name: string, on = true) {
  if (on) flags.add(name);
  else flags.delete(name);
  html.classList.toggle(name, on);
}
function restoreFlags() {
  flags.forEach((f) => html.classList.add(f));
  if (grainUrl) html.style.setProperty('--grain', grainUrl);
}
if (calm) flag('calm');
if (motion) flag('motion');
if (fine) flag('fine');

function makeGrain() {
  const n = 220;
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(n, n);
  // black specks with their own alpha: the same result as a multiplied grey grain,
  // without asking the compositor for a blend mode over the whole page
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 0;
    img.data[i + 3] = Math.round(Math.random() * 0.53 * 0.16 * 255);
  }
  ctx.putImageData(img, 0, 0);
  grainUrl = `url(${cv.toDataURL('image/png')})`;
  html.style.setProperty('--grain', grainUrl);
}

// ---------------------------------------------------------------- pointer + cursor
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, vx: 0, has: false };
const cursorEl = $('[data-cursor-el]');
const cursorLabel = $('[data-cursor-label]');
let cursorX: ((v: number) => void) | null = null;
let cursorY: ((v: number) => void) | null = null;

// what the cursor says depends on what is under it
function cursorOver(t: Element | null) {
  if (!cursorEl || !t || !t.closest) return;
  const labelled = t.closest<HTMLElement>('[data-cursor]');
  const pen = t.closest('[data-sign-pad]');
  const lens = html.classList.contains('gl') ? t.closest('[data-portrait]') : null;
  cursorEl.classList.toggle('is-label', !!labelled);
  cursorEl.classList.toggle('is-pen', !!pen);
  cursorEl.classList.toggle('is-lens', !!lens);
  if (labelled && cursorLabel) cursorLabel.textContent = labelled.dataset.cursor || '';
}
// the page moves under a still pointer while scrolling, so hover is re-read on scroll
const hoverHooks = new Set<(el: Element | null) => void>();
let hoverAt = 0;
function resyncHover() {
  if (!fine || !pointer.has) return;
  const now = performance.now();
  if (now - hoverAt < 110) return;
  hoverAt = now;
  const el = document.elementFromPoint(pointer.x, pointer.y);
  cursorOver(el);
  hoverHooks.forEach((fn) => fn(el));
}

function initCursor() {
  if (!fine || calm || !cursorEl) return;
  flag('cursor-on');
  cursorX = gsap.quickTo(cursorEl, 'x', { duration: 0.22, ease: 'power3.out' });
  cursorY = gsap.quickTo(cursorEl, 'y', { duration: 0.22, ease: 'power3.out' });
  gsap.set(cursorEl, { x: pointer.x, y: pointer.y });
  cursorEl.classList.add('is-hidden');

  document.addEventListener('mouseover', (e) => cursorOver(e.target as Element));
  document.addEventListener('mousedown', () => cursorEl.classList.add('is-down'));
  document.addEventListener('mouseup', () => cursorEl.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => cursorEl.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => cursorEl.classList.remove('is-hidden'));
}

window.addEventListener(
  'pointermove',
  (e) => {
    pointer.vx = e.clientX - pointer.x;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.has = true;
    if (e.pointerType === 'mouse') {
      cursorX?.(e.clientX);
      cursorY?.(e.clientY);
      cursorEl?.classList.remove('is-hidden');
      gl?.setPointer(e.clientX, e.clientY);
    }
  },
  { passive: true },
);

// ---------------------------------------------------------------- sound (off by default)
let soundOn = false;
let actx: AudioContext | null = null;
function clack(strength = 1) {
  if (!soundOn) return;
  try {
    actx ??= new AudioContext();
    const ctx = actx;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.5 * strength;
    out.connect(ctx.destination);
    // plate hitting plate: a short filtered noise burst
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1900;
    bp.Q.value = 0.9;
    src.connect(bp).connect(out);
    src.start(t);
    // the thump of the holder
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.11);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.16);
    // a little ring from the aluminium
    for (const f of [2310, 3470]) {
      const r = ctx.createOscillator();
      const rg = ctx.createGain();
      r.type = 'triangle';
      r.frequency.value = f;
      rg.gain.setValueAtTime(0.06, t);
      rg.gain.exponentialRampToValueAtTime(0.0005, t + 0.2);
      r.connect(rg).connect(out);
      r.start(t);
      r.stop(t + 0.22);
    }
  } catch {
    /* audio is optional */
  }
}
function bindSound() {
  const btn = $<HTMLButtonElement>('[data-sound]');
  if (!btn) return;
  const paint = () => {
    btn.setAttribute('aria-pressed', String(soundOn));
    const l = $('[data-sound-label]', btn);
    if (l) l.textContent = soundOn ? 'Sound on' : 'Sound off';
  };
  paint();
  btn.addEventListener('click', () => {
    soundOn = !soundOn;
    paint();
    if (soundOn) {
      clack(0.8);
      gl?.slam(2);
    }
  });
}

// ---------------------------------------------------------------- veil (preloader + transitions)
const veil = $('[data-veil]');
const veilBg = $('[data-veil-bg]');
const veilMark = $('[data-veil-mark]');
const veilText = $('[data-veil-text]');

const holePath = (cx: number, cy: number, r: number) =>
  `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${cx}px ${cy - r}px, ${cx - r}px ${cy}px, ${cx}px ${cy + r}px, ${cx + r}px ${cy}px, ${cx}px ${cy - r}px)`;
const coverPath = (cx: number, cy: number, r: number) =>
  `polygon(${cx}px ${cy - r}px, ${cx + r}px ${cy}px, ${cx}px ${cy + r}px, ${cx - r}px ${cy}px)`;
const reach = (cx: number, cy: number) => Math.max(cx, window.innerWidth - cx) + Math.max(cy, window.innerHeight - cy) + 8;

function veilShow(on: boolean) {
  if (veil) veil.style.visibility = on ? 'visible' : 'hidden';
}

function firstAnchorRect() {
  const a = $('[data-placard-anchor]');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) return null;
  return r;
}

// ---------------------------------------------------------------- GL (lazy)
let gl: GL | null = null;
let glTried = false;
async function loadGL(onStep: () => void) {
  if (gl || glTried || calm) return gl;
  glTried = true;
  const canvas = $<HTMLCanvasElement>('[data-gl]');
  if (!canvas) return null;
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
    const mod = await import('./placard');
    onStep();
    flag('gl');
    gl = mod.createGL(canvas);
    gl.preload([0]);
    gl.onFlip(() => clack());
    onStep();
    window.addEventListener('resize', () => gl?.resize());
    let last = performance.now();
    gsap.ticker.add((time) => {
      const now = performance.now();
      gl?.update(time, now - last);
      last = now;
    });
    // optional wear map from the generated set; the painted wear stays if it is missing
    const wearSrc = canvas.dataset.wear;
    if (wearSrc) {
      const wear = new Image();
      wear.onload = () => gl?.setWear(wear);
      wear.onerror = () => {};
      wear.src = wearSrc;
    }
  } catch (err) {
    console.warn('placard: WebGL unavailable, using the static placard', err);
    flag('gl', false);
    gl = null;
  }
  return gl;
}

// ---------------------------------------------------------------- page lifecycle
let lenis: Lenis | null = null;
let killers: (() => void)[] = [];
let firstLoad = true;
let heroIntro: (() => gsap.core.Timeline) | null = null;

function teardown() {
  killers.forEach((k) => k());
  killers = [];
  ScrollTrigger.getAll().forEach((t) => t.kill());
  lenis?.destroy();
  lenis = null;
  heroIntro = null;
}

function setupLenis() {
  if (calm) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, syncTouch: false });
  lenis.on('scroll', (e: any) => {
    ScrollTrigger.update();
    gl?.addScrollVel(e.velocity || 0);
    // going down, the nav keeps only the CV button; going up, it all comes back
    resyncHover();
    if (Math.abs(e.velocity) > 0.4) nav()?.classList.toggle('is-tucked', e.direction === 1 && e.scroll > window.innerHeight * 0.5);
  });
  const raf = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(raf);
  killers.push(() => gsap.ticker.remove(raf));
  gsap.ticker.lagSmoothing(0);

  $$('a[data-scrollto]').forEach((a) => {
    const on = (e: Event) => {
      const id = a.getAttribute('href');
      const target = id ? $(id) : null;
      if (!target) return;
      e.preventDefault();
      lenis?.scrollTo(target, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    a.addEventListener('click', on);
  });
}

// nav colour follows whatever stock is under it
const nav = () => $('[data-nav]');
function setNavInk(ink: string | undefined) {
  const n = nav();
  if (n) n.dataset.ink = ink === 'light' ? 'light' : 'dark';
}
function setupNavInk() {
  setNavInk($('main > [data-ink]')?.dataset.ink);
  if (!('IntersectionObserver' in window)) return;
  $$('main > [data-ink]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (self) => self.isActive && setNavInk(sec.dataset.ink),
    });
  });
}

function setupMagnetic() {
  if (!fine || calm) return;
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.32);
      y((e.clientY - (r.top + r.height / 2)) * 0.32);
    });
    el.addEventListener('mouseleave', () => {
      x(0);
      y(0);
    });
  });
}

function splitChars(el: HTMLElement) {
  if (el.dataset.split) return $$('.ch', el);
  const text = el.textContent || '';
  el.dataset.split = '1';
  el.setAttribute('aria-label', text.trim());
  el.textContent = '';
  for (const c of text) {
    const s = document.createElement('span');
    s.className = 'ch';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = c === ' ' ? ' ' : c;
    el.appendChild(s);
  }
  return $$('.ch', el);
}

// giant one-line headings are sized to the measure of their column, to the pixel
function fitText(el: HTMLElement) {
  el.style.fontSize = '';
  if (getComputedStyle(el).whiteSpace !== 'nowrap') return;
  const parent = el.parentElement!;
  const cs = getComputedStyle(parent);
  const avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const base = parseFloat(getComputedStyle(el).fontSize);
  // layout width of the line itself, which letters in mid-animation cannot distort
  el.style.width = 'max-content';
  const natural = el.offsetWidth;
  el.style.width = '';
  if (natural > 0 && avail > 0) el.style.fontSize = `${((base * avail) / natural) * 0.992}px`;
}
function setupFit() {
  const els = $$('[data-fit]');
  if (!els.length) return;
  const run = () => els.forEach(fitText);
  run();
  let t = 0;
  const onResize = () => {
    clearTimeout(t);
    t = window.setTimeout(run, 140);
  };
  window.addEventListener('resize', onResize);
  // a late webfont changes every measure, so fit again when fonts settle
  document.fonts?.addEventListener?.('loadingdone', run);
  document.fonts?.ready.then(run).catch(() => {});
  killers.push(() => {
    clearTimeout(t);
    window.removeEventListener('resize', onResize);
    document.fonts?.removeEventListener?.('loadingdone', run);
  });
}

// headings set with data-chars rise letter by letter; data-lines rise line by line
function setupReveals() {
  if (calm) return;
  $$('[data-chars]').forEach((el) => {
    const chars = splitChars(el);
    gsap.set(chars, { yPercent: 108 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(chars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.045 }),
    });
  });
  $$('[data-lines]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    gsap.set(split.lines, { yPercent: 106 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      once: true,
      onEnter: () =>
        gsap.to(split.lines, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.07, onComplete: () => split.revert() }),
    });
    killers.push(() => split.revert());
  });
}

// ---------------------------------------------------------------- hero
function setupHero() {
  const hero = $('[data-hero]');
  const mega = $('[data-mega]');
  if (!hero || !mega) return;
  const megaChars = splitChars(mega);

  const fit = () => {
    mega.style.fontSize = '';
    megaChars.forEach((c) => c.style.setProperty('--w', '900'));
    const avail = hero.clientWidth - parseFloat(getComputedStyle(hero).paddingLeft) * 2;
    const base = parseFloat(getComputedStyle(mega).fontSize);
    const natural = megaChars.reduce((w, c) => w + c.getBoundingClientRect().width, 0);
    if (natural > 0) mega.style.fontSize = `${(base * avail) / natural}px`;
  };
  fit();
  let fitTimer = 0;
  const onResize = () => {
    clearTimeout(fitTimer);
    fitTimer = window.setTimeout(fit, 120);
  };
  window.addEventListener('resize', onResize);
  document.fonts?.addEventListener?.('loadingdone', fit);
  document.fonts?.ready.then(fit).catch(() => {});
  killers.push(() => {
    clearTimeout(fitTimer);
    window.removeEventListener('resize', onResize);
    document.fonts?.removeEventListener?.('loadingdone', fit);
  });
  if (calm) return;

  const words = $$('.hero-w', hero);
  const wordChars = words.flatMap((w) => SplitText.create(w, { type: 'chars', charsClass: 'hc' }).chars as HTMLElement[]);
  const label = $('.hero-label', hero);

  // weight of each giant letter = lightest of (intro, scroll, cursor)
  const n = megaChars.length;
  const w = megaChars.map(() => ({ intro: 900, cursor: 900, shown: 900 }));
  let scrollP = 0;

  ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => (scrollP = self.progress),
  });
  gsap.to($$('.hero-l', hero), {
    yPercent: (i) => -90 - i * 50,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
  if (label) gsap.to(label, { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '25% top', scrub: true } });

  let megaRect = mega.getBoundingClientRect();
  const tick = () => {
    megaRect = mega.getBoundingClientRect();
    if (megaRect.bottom < -50) return;
    const overBand = pointer.has && fine && pointer.y > megaRect.top - 40 && pointer.y < megaRect.bottom + 40;
    for (let i = 0; i < n; i++) {
      const el = megaChars[i];
      // the load gets lighter as it leaves: scroll thins the letters from left to right
      const sp = Math.min(1, Math.max(0, scrollP * 2.1 - i * 0.075));
      const scrollW = 900 - 800 * sp * sp * (3 - 2 * sp);
      let target = 900;
      if (overBand) {
        const r = el.getBoundingClientRect();
        const d = Math.abs(pointer.x - (r.left + r.width / 2)) / (megaRect.width * 0.22);
        target = 900 - 640 * Math.exp(-d * d * 2.2);
      }
      w[i].cursor += (target - w[i].cursor) * 0.12;
      const val = Math.round(Math.min(w[i].intro, scrollW, w[i].cursor));
      if (Math.abs(val - w[i].shown) >= 2) {
        w[i].shown = val;
        el.style.setProperty('--w', String(val));
      }
    }
  };
  gsap.ticker.add(tick);
  killers.push(() => gsap.ticker.remove(tick));

  // set the "before" state; the intro plays when the veil opens
  gsap.set(wordChars, { yPercent: 112 });
  gsap.set(megaChars, { yPercent: 104 });
  w.forEach((s) => (s.intro = 100));
  megaChars.forEach((c) => c.style.setProperty('--w', '100'));
  w.forEach((s) => (s.shown = 100));
  if (label) gsap.set(label, { autoAlpha: 0, y: 10 });

  heroIntro = () => {
    const tl = gsap.timeline();
    tl.to(wordChars, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.011 }, 0)
      .to(megaChars, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.055 }, 0.12)
      .to(w, { intro: 900, duration: 1.15, ease: 'power3.inOut', stagger: 0.075 }, 0.34);
    if (label) tl.to(label, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.5);
    return tl;
  };
}

// ---------------------------------------------------------------- about
function setupAbout() {
  const about = $('[data-about]');
  const slot = $('[data-portrait]');
  if (!about || !slot || calm) return;
  if (gl) {
    const small = window.innerWidth < 820;
    const fineCell = small ? 6.5 : 8.5;
    gl.portraitState.cell = small ? 22 : 34;
    gl.portraitState.grow = 0.2;
    gsap.to(gl.portraitState, {
      cell: fineCell,
      grow: 1,
      ease: 'power2.out',
      scrollTrigger: { trigger: slot, start: 'top 92%', end: 'top 28%', scrub: 0.4 },
    });
    if (fine) {
      const lensTo = gsap.quickTo(gl.portraitState, 'lens', { duration: 0.45, ease: 'power3.out' });
      slot.addEventListener('mouseenter', () => lensTo(Math.min(150, slot.clientWidth * 0.24)));
      slot.addEventListener('mouseleave', () => lensTo(0));
      killers.push(() => {
        if (gl) gl.portraitState.lens = 0;
      });
    }
  }
  gsap.fromTo(
    $$('.form-cell', about),
    { clipPath: 'inset(0% 100% 0% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.9,
      ease: 'expo.out',
      stagger: 0.08,
      clearProps: 'clipPath',
      scrollTrigger: { trigger: '.form', start: 'top 88%', once: true },
    },
  );
}

// ---------------------------------------------------------------- verbs: the pinned flip sequence
function setupVerbs() {
  const section = $('[data-verbs]');
  const stage = $('[data-verbs-stage]');
  if (!section || !stage || calm) return;
  const panels = $$('.verb', stage);
  const anchor = $('[data-verbs-anchor]', stage);
  const dots = $$('[data-verbs-dot]', stage);
  const N = panels.length;
  let cur = 0;
  let z = 1;
  let token = 0;
  let inside = false;
  const irisTweens = new Map<HTMLElement, gsap.core.Tween>();

  panels.forEach((p, i) => {
    p.classList.toggle('is-live', i === 0);
    p.style.zIndex = i === 0 ? '1' : '0';
    $$('[data-verb-num]', p).forEach((nEl) => nEl.style.setProperty('--w', '900'));
  });
  const paintChrome = (i: number) => {
    const p = panels[i];
    stage.style.setProperty('--stage-ink', getComputedStyle(p).getPropertyValue('--ink'));
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i - 1));
    if (anchor) anchor.dataset.face = p.dataset.face || '0';
  };
  paintChrome(0);
  let inkCall: gsap.core.Tween | null = null;

  const goTo = (i: number) => {
    if (i === cur) return;
    const next = panels[i];
    const my = ++token;
    cur = i;
    paintChrome(i);
    // the nav changes colour when the new stock has reached the top edge
    inkCall?.kill();
    inkCall = gsap.delayedCall(0.86, () => inside && setNavInk(panels[cur].dataset.ink));

    const sr = stage.getBoundingClientRect();
    const ar = anchor ? anchor.getBoundingClientRect() : sr;
    const cx = ar.left + ar.width / 2 - sr.left;
    const cy = ar.top + ar.height / 2 - sr.top;
    const max = Math.max(cx, sr.width - cx) + Math.max(cy, sr.height - cy) + 8;

    next.classList.add('is-live');
    next.style.zIndex = String(++z);
    const iris = { r: 0 };
    irisTweens.get(next)?.kill();
    next.style.clipPath = coverPath(cx, cy, 0);
    const tw = gsap.to(iris, {
      r: max,
      duration: 0.95,
      delay: 0.3,
      ease: 'power3.inOut',
      onUpdate: () => (next.style.clipPath = coverPath(cx, cy, iris.r)),
      onComplete: () => {
        next.style.clipPath = 'none';
        if (my === token) panels.forEach((p, k) => k !== cur && p.classList.remove('is-live'));
      },
    });
    irisTweens.set(next, tw);
    // numbers put on weight as the colour arrives
    const nums = $$('[data-verb-num]', next);
    gsap.fromTo(
      nums,
      { '--w': 100 },
      { '--w': 900, duration: 0.9, delay: 0.55, ease: 'power3.out', stagger: 0.12, overwrite: true },
    );
    gsap.fromTo(
      $$('.verb-cap, .verb-note', next),
      { y: 26, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.7, ease: 'expo.out', stagger: 0.05, overwrite: true },
    );
  };

  const st = ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${Math.round(window.innerHeight * 0.78 * N)}`,
    pin: true,
    anticipatePin: 1,
    onUpdate: (self) => goTo(Math.min(N - 1, Math.floor(self.progress * N))),
    onToggle: (self) => {
      inside = self.isActive;
      if (inside) setNavInk(panels[cur].dataset.ink);
    },
  });
  ScrollTrigger.create({
    trigger: section,
    start: 'top 40px',
    end: 'bottom 40px',
    onToggle: (self) => self.isActive && setNavInk(panels[cur].dataset.ink),
  });
  killers.push(() => st.kill());
}

// ---------------------------------------------------------------- shipped rows + hover image
function setupShipped() {
  const sec = $('[data-shipped]');
  if (!sec) return;
  const rows = $$('.row', sec);
  if (!calm) {
    rows.forEach((row) => {
      gsap.fromTo(
        row,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: row, start: 'top 92%', once: true },
        },
      );
    });
  }
  const peek = $('[data-peek]');
  if (!peek || !fine || calm) return;
  if (!peek.firstChild) {
    peek.innerHTML = '<div class="peek-inner"><span class="peek-credit"></span></div>';
  }
  const inner = $('.peek-inner', peek)!;
  const credit = $('.peek-credit', peek)!;
  const imgs = new Map<string, HTMLImageElement>();
  const links = $$('a[data-peek-src]', sec);
  const ensure = (src: string) => {
    let im = imgs.get(src);
    if (!im) {
      im = new Image();
      im.src = src;
      im.alt = '';
      inner.insertBefore(im, credit);
      imgs.set(src, im);
    }
    return im;
  };
  // warm the images once the section is near
  ScrollTrigger.create({ trigger: sec, start: 'top 120%', once: true, onEnter: () => links.forEach((a) => ensure(a.dataset.peekSrc!)) });

  const px = gsap.quickTo(peek, 'x', { duration: 0.55, ease: 'power3.out' });
  const py = gsap.quickTo(peek, 'y', { duration: 0.55, ease: 'power3.out' });
  const pr = gsap.quickTo(peek, 'rotation', { duration: 0.6, ease: 'power3.out' });
  let open = false;
  const place = () => {
    const w = peek.offsetWidth;
    const h = peek.offsetHeight;
    const x = Math.min(window.innerWidth - w - 16, Math.max(16, pointer.x + 28));
    const y = Math.min(window.innerHeight - h - 16, Math.max(16, pointer.y - h * 0.5));
    px(x);
    py(y);
    pr(Math.max(-9, Math.min(9, pointer.vx * 0.35)));
  };
  const onMove = () => open && place();
  window.addEventListener('pointermove', onMove, { passive: true });
  let shown: HTMLElement | null = null;
  const show = (a: HTMLElement) => {
    if (shown === a && open) return;
    shown = a;
    {
      const im = ensure(a.dataset.peekSrc!);
      imgs.forEach((o) => o.classList.toggle('is-on', o === im));
      credit.textContent = a.dataset.peekCredit || '';
      if (!open) {
        open = true;
        peek.style.visibility = 'visible';
        const w = peek.offsetWidth;
        const h = peek.offsetHeight;
        gsap.set(peek, {
          x: Math.min(window.innerWidth - w - 16, pointer.x + 28),
          y: Math.max(16, pointer.y - h * 0.5),
        });
      }
      gsap.to(inner, { clipPath: 'inset(0% 0 0 0)', duration: 0.55, ease: 'expo.out', overwrite: true });
      gsap.fromTo(im, { scale: 1.18 }, { scale: 1, duration: 0.9, ease: 'expo.out', overwrite: true });
    }
  };
  links.forEach((a) => a.addEventListener('mouseenter', () => show(a)));
  const close = () => {
    if (!open) return;
    open = false;
    shown = null;
    gsap.to(inner, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 0.4,
      ease: 'power3.in',
      overwrite: true,
      onComplete: () => {
        if (!open) peek.style.visibility = 'hidden';
      },
    });
  };
  $('.manifest', sec)?.addEventListener('mouseleave', close);
  const onHover = (el: Element | null) => {
    const a = el?.closest<HTMLElement>('a[data-peek-src]');
    if (a && sec.contains(a)) {
      show(a);
      place();
    } else close();
  };
  hoverHooks.add(onHover);
  killers.push(() => {
    hoverHooks.delete(onHover);
    window.removeEventListener('pointermove', onMove);
    open = false;
    peek.style.visibility = 'hidden';
  });
}

// ---------------------------------------------------------------- gates
function setupGates() {
  const sec = $('[data-gates]');
  const d4 = $('[data-diamond4]');
  if (!sec || !d4) return;
  const qs = $$('.diamond4-q', d4);
  const items = $$('[data-gate-item]', sec);
  const hot = (key: string | null) => {
    d4.classList.toggle('has-hot', !!key);
    qs.forEach((q) => q.classList.toggle('is-hot', q.dataset.gateQ === key));
    items.forEach((it) => it.classList.toggle('is-hot', it.dataset.gateItem === key));
  };
  items.forEach((it) => {
    it.addEventListener('mouseenter', () => hot(it.dataset.gateItem!));
    it.addEventListener('mouseleave', () => hot(null));
  });
  if (calm) return;

  // four loose plates come together into one diamond as the section arrives
  const dirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  const tl = gsap.timeline({ scrollTrigger: { trigger: d4, start: 'top 95%', end: 'top 38%', scrub: 0.5 } });
  tl.fromTo(d4, { rotation: -45 }, { rotation: 45, ease: 'power2.out', duration: 1 }, 0);
  qs.forEach((q, i) => {
    tl.fromTo(
      q,
      { xPercent: dirs[i][0] * 62, yPercent: dirs[i][1] * 62, scale: 0.6 },
      { xPercent: 0, yPercent: 0, scale: 1, ease: 'power3.out', duration: 1 },
      0,
    );
  });
  gsap.fromTo(
    items,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.8,
      ease: 'expo.out',
      stagger: 0.09,
      clearProps: 'clipPath',
      scrollTrigger: { trigger: '.gates-list', start: 'top 88%', once: true },
    },
  );
}

// ---------------------------------------------------------------- footer signature
function setupSign() {
  const box = $('[data-sign]');
  const pad = $<HTMLCanvasElement>('[data-sign-pad]');
  const clear = $<HTMLButtonElement>('[data-sign-clear]');
  if (!box || !pad) return;
  const ctx = pad.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = () => {
    pad.width = Math.round(pad.clientWidth * dpr);
    pad.height = Math.round(pad.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000';
    box.classList.remove('is-signed');
    if (clear) clear.hidden = true;
  };
  size();
  let drawing = false;
  let last = { x: 0, y: 0, t: 0, w: 3 };
  const pos = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  pad.addEventListener('pointerdown', (e) => {
    drawing = true;
    pad.setPointerCapture(e.pointerId);
    const p = pos(e);
    last = { ...p, t: performance.now(), w: 3.4 };
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();
    box.classList.add('is-signed');
    if (clear) clear.hidden = false;
  });
  pad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pos(e);
    const now = performance.now();
    const dist = Math.hypot(p.x - last.x, p.y - last.y);
    const speed = dist / Math.max(1, now - last.t);
    // a pen: fast strokes run thin
    const w = last.w + (Math.max(1.2, 4.6 - speed * 2.4) - last.w) * 0.3;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = { ...p, t: now, w };
  });
  const end = () => (drawing = false);
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  clear?.addEventListener('click', () => {
    ctx.clearRect(0, 0, pad.width, pad.height);
    box.classList.remove('is-signed');
    clear.hidden = true;
  });
  let t = 0;
  const onResize = () => {
    clearTimeout(t);
    t = window.setTimeout(size, 150);
  };
  window.addEventListener('resize', onResize);
  killers.push(() => window.removeEventListener('resize', onResize));
}

// ---------------------------------------------------------------- CV page
function setupCV() {
  $('[data-print]')?.addEventListener('click', () => window.print());
}

// ---------------------------------------------------------------- init + navigation
function bindGL() {
  if (!gl) return;
  gl.bind($$('[data-placard-anchor]'));
  const slot = $('[data-portrait]');
  return gl.setPortrait(slot, `${BASE}/portrait-900.webp`);
}

function pageInit() {
  teardown();
  restoreFlags();
  window.scrollTo(0, 0);
  setupLenis();
  setupNavInk();
  setupMagnetic();
  bindSound();
  setupHero();
  setupFit();
  setupReveals();
  setupAbout();
  setupVerbs();
  setupShipped();
  setupGates();
  setupSign();
  setupCV();
  bindGL();
  ScrollTrigger.refresh();
}

// while the preloader runs the page holds still
const holdScroll = (e: Event) => {
  e.preventDefault();
  e.stopImmediatePropagation();
};
const holdKeys = (e: KeyboardEvent) => {
  if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home'].includes(e.key)) e.preventDefault();
};
function lockScroll() {
  window.addEventListener('wheel', holdScroll, { passive: false, capture: true });
  window.addEventListener('touchmove', holdScroll, { passive: false, capture: true });
  window.addEventListener('keydown', holdKeys, { capture: true });
  setTimeout(unlockScroll, 9000);
}
function unlockScroll() {
  window.removeEventListener('wheel', holdScroll, { capture: true });
  window.removeEventListener('touchmove', holdScroll, { capture: true });
  window.removeEventListener('keydown', holdKeys, { capture: true });
}

async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  makeGrain();
  initCursor();
  veilShow(true);
  flag('is-booted');

  if (calm) {
    veilShow(false);
    pageInit();
    return;
  }
  lockScroll();

  // preloader: the seven stripes of the Class 9 placard are the progress bar
  const stripes = veilMark ? Array.from(veilMark.querySelectorAll<SVGRectElement>('.placard-stripe')) : [];
  const nine = veilMark?.querySelector<SVGGElement>('.placard-nine') || null;
  const words = veilText ? $$('span', veilText) : [];
  gsap.set(stripes, { scaleY: 0 });
  if (nine) gsap.set(nine, { autoAlpha: 0 });
  gsap.set(words, { yPercent: 120, autoAlpha: 0 });

  let done = 0;
  let shown = 0;
  const total = 7;
  let resolveBars: () => void;
  const barsDone = new Promise<void>((r) => (resolveBars = r));
  const creeping = new Set<Element>();
  const pump = () => {
    if (shown >= total) return;
    if (shown < done) {
      const s = stripes[shown++];
      gsap.to(s, { scaleY: 1, duration: 0.26, ease: 'power3.out', overwrite: true, onComplete: shown >= total ? resolveBars : undefined });
      gsap.delayedCall(0.07, pump);
    } else {
      // still waiting on a real load step: the next stripe creeps so the wait never looks frozen
      const s = stripes[shown];
      if (s && !creeping.has(s)) {
        creeping.add(s);
        gsap.to(s, { scaleY: 0.72, duration: 3.2, ease: 'power1.out' });
      }
      gsap.delayedCall(0.05, pump);
    }
  };
  const step = (k = 1) => (done = Math.min(total, done + k));
  pump();

  const fonts = Promise.all([
    document.fonts.load('900 100px "Big Shoulders"'),
    document.fonts.load('500 16px "Switzer"'),
  ])
    .catch(() => {})
    .then(() => step(2));
  const glReady = loadGL(() => step(1)).then(() => step(1));
  const timeout = new Promise((r) => setTimeout(r, 6000));
  await Promise.race([Promise.all([fonts, glReady]), timeout]);
  pageInit();
  step(2);
  await Promise.race([Promise.resolve(bindGL()), new Promise((r) => setTimeout(r, 2500))]);
  done = total;
  await Promise.race([barsDone, new Promise((r) => setTimeout(r, 2500))]);

  const tl = gsap.timeline();
  if (nine) tl.to(nine, { autoAlpha: 1, duration: 0.01 }, 0).from(nine, { scale: 0.2, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2.2)' }, 0);
  tl.to(words, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: 'expo.out', stagger: 0.07 }, 0.05);
  tl.to(words, { yPercent: -120, autoAlpha: 0, duration: 0.34, ease: 'power3.in', stagger: 0.04 }, 0.72);

  // the mark flies to its mount in the hero while the black opens from behind it
  const target = firstAnchorRect();
  const mr = veilMark!.getBoundingClientRect();
  const start = { x: mr.left + mr.width / 2, y: mr.top + mr.height / 2 };
  const end = target ? { x: target.left + target.width / 2, y: target.top + target.height / 2 } : start;
  const scale = target ? target.width / ((mr.width * 200) / 208) : 0.001;
  const fly = { t: 0, r: 0 };
  const T = 0.95;
  tl.to(veilMark, { x: end.x - start.x, y: end.y - start.y, scale, duration: 1.05, ease: 'expo.inOut' }, T);
  tl.to(
    fly,
    {
      t: 1,
      duration: 1.05,
      ease: 'expo.inOut',
    },
    T,
  );
  tl.to(
    fly,
    {
      r: reach(end.x, end.y),
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => {
        const cx = start.x + (end.x - start.x) * fly.t;
        const cy = start.y + (end.y - start.y) * fly.t;
        if (veilBg) veilBg.style.clipPath = holePath(cx, cy, fly.r);
      },
    },
    T + 0.12,
  );
  tl.add(() => heroIntro?.(), T + 0.42);
  tl.add(() => {
    // swap the flat mark for the lit object
    if (gl) {
      gl.snapNext();
      gl.setVisible(true);
      clack(0.7);
    }
    gsap.set(veilMark, { autoAlpha: gl && target ? 0 : 1 });
    if (!gl || !target) gsap.to(veilMark, { autoAlpha: 0, duration: 0.3 });
  }, T + 1.06);
  tl.add(unlockScroll, T + 0.75);
  tl.add(() => {
    veilShow(false);
    firstLoad = false;
  }, T + 1.3);
}

// client-side navigation: a black diamond closes from the click, the next page opens from its placard
if (motion) {
  document.addEventListener('astro:before-preparation', (ev: any) => {
    const load = ev.loader;
    ev.loader = async () => {
      const cover = new Promise<void>((resolve) => {
        veilShow(true);
        if (veilMark) gsap.set(veilMark, { autoAlpha: 0 });
        if (veilText) gsap.set(veilText, { autoAlpha: 0 });
        const cx = pointer.has ? pointer.x : window.innerWidth / 2;
        const cy = pointer.has ? pointer.y : window.innerHeight / 2;
        const s = { r: 0 };
        if (veilBg) veilBg.style.clipPath = coverPath(cx, cy, 0);
        gsap.to(s, {
          r: reach(cx, cy),
          duration: 0.6,
          ease: 'power3.inOut',
          onUpdate: () => veilBg && (veilBg.style.clipPath = coverPath(cx, cy, s.r)),
          onComplete: resolve,
        });
      });
      await Promise.all([load(), cover]);
    };
  });
}
document.addEventListener('astro:after-swap', () => {
  restoreFlags();
  window.scrollTo(0, 0);
});
document.addEventListener('astro:page-load', () => {
  if (firstLoad) return;
  pageInit();
  if (calm) return;
  gl?.snapNext();
  gl?.setVisible(true, false);
  const r = firstAnchorRect();
  const cx = r ? r.left + r.width / 2 : window.innerWidth / 2;
  const cy = r ? r.top + r.height / 2 : window.innerHeight / 2;
  const s = { r: 0 };
  if (veilBg) veilBg.style.clipPath = holePath(cx, cy, 0);
  gsap.to(s, {
    r: reach(cx, cy),
    duration: 0.95,
    delay: 0.05,
    ease: 'power3.inOut',
    onUpdate: () => veilBg && (veilBg.style.clipPath = holePath(cx, cy, s.r)),
    onComplete: () => veilShow(false),
  });
  gsap.delayedCall(0.3, () => {
    heroIntro?.();
    gl?.slam(3);
  });
});

boot();
