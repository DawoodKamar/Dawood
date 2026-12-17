// Chemistry: a titration the visitor finishes.
// - the water is one fixed WebGL canvas (fluid.js); it only steps while ink moves and only draws when something changed
// - drops fall from the burette in a queue, so quick clicks never stack up
// - the sixth drop of "your turn" is the endpoint: the pink stays and floods the page
// - reduced motion, no WebGL and a lost WebGL context get the same piece with crossfades (body.ch-static)
// - the water starts after the door has opened: until then the paper ground stands in for clean water,
//   so the GPU's shader work never delays the arrival
// - nobody is gated: if the visitor scrolls past "your turn" without finishing, the last drop falls for them,
//   but only once the whole turn (and its "Add a drop" button) has left the top of the screen
// - v2: the flood follows the scroll. Scrolling into the end turns the page pink, scrolling back up drains it,
//   always eased towards its target (the reference is round 2's lima). Your own endpoint still floods the turn,
//   and that pink also drains once the turn has scrolled back down out of view.
import { onPage, reduced, arrival, sound } from '../shared/chrome.js';
import { createFluid } from './fluid.js';

const A = '/assets/rooms/chemistry';
const START = 22.4;      // mL on the burette when your turn begins
const STEP = 0.05;       // one drop
const ENDPOINT = 6;      // the drop where the pink stays
// how quickly each drop's pink clears, per drop of your turn: it lingers more as the acid runs out
const CLEAR = [1.5, 1.25, 0.95, 0.7, 0.42];
const LINES = [
  '',
  'Pink, then clear.',
  'Pink, then clear.',
  'It lingers a little longer.',
  'Longer again. Slow down.',
  'Almost. That one took a while to clear.',
];
const AT_END = 'That’s the endpoint. One drop, and the pink stays.';
const PAST = 'Past the endpoint. More base only makes it darker.';

// the flask plate's glass, traced from the plate: outline points as fractions of its box, its water line (where the
// drops land) and the glass's thickness. The ink is held inside it, so a bloom never runs out through the glass.
const FLASK = {
  aspect: 669 / 400,
  line: 0.4585,
  wall: 0.024,
  poly: [
    [0.2815, 0.0075], [0.7101, 0.0075], [0.7059, 0.054], [0.6933, 0.2676], [0.7962, 0.4623], [0.916, 0.701],
    [0.9706, 0.8141], [0.9874, 0.8769], [0.9685, 0.9397], [0.9034, 0.9812], [0.6807, 0.9912], [0.3025, 0.9912],
    [0.0882, 0.9812], [0.0252, 0.9397], [0.0084, 0.8769], [0.0252, 0.8141], [0.0798, 0.701], [0.1975, 0.4623],
    [0.2983, 0.2676], [0.2857, 0.054],
  ],
};

const fine = () => document.documentElement.classList.contains('fine');
const small = () => window.innerWidth < 768;

onPage('chemistry', () => {
  const body = document.body;
  const canvas = document.getElementById('ch-water');
  const stage = document.querySelector('.ch-stage');
  const glass = document.querySelector('.ch-glass');
  const dropEl = document.querySelector('.ch-drop');
  const land = document.querySelector('.ch-land');
  const bloom = document.querySelector('.ch-bloom');
  const val = document.querySelector('[data-val]');
  const status = document.querySelector('[data-status]');
  const result = document.querySelector('[data-result]');
  const addBtn = document.querySelector('[data-add]');
  const againBtn = document.querySelector('[data-again]');
  const hint = document.querySelector('[data-hint]');
  const turn = document.getElementById('your-turn');
  const end = document.querySelector('.ch-end');
  if (!canvas || !stage || !turn) return;

  const off = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };

  // ---------------------------------------------------------------- water
  let fluid = null;     // the live water, once compiled and warmed
  let pending = null;   // the water while its shaders compile
  let dead = false;
  const wantGL = !reduced() && 'WebGL2RenderingContext' in window;
  body.classList.toggle('ch-static', !wantGL);
  // through a door the overlay is still growing: wait until it has gone
  const settled = new Promise((res) => {
    if (arrival() === 'door' && !reduced()) { on(document, 'r3:door-revealed', res, { once: true }); later(res, 2200); }
    else res();
  });
  const whenIdle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 250 }) : later(fn, 30));
  // making the WebGL context blocks the page for one frame (100–300 ms on a slow GPU), so it waits until the visitor
  // has stopped scrolling or touching for a moment: the hitch then lands on a still page, never under a moving finger
  let stirred = performance.now();
  const stir = () => { stirred = performance.now(); };
  ['scroll', 'wheel', 'touchmove', 'pointerdown'].forEach((ev) => on(window, ev, stir, { passive: true }));
  const quiet = () => new Promise((res) => {
    const check = () => { if (dead || performance.now() - stirred > 350) whenIdle(res); else later(check, 120); };
    later(check, 120);
  });
  const live = !wantGL ? Promise.resolve(false) : settled.then(quiet).then(() => new Promise((res) => {
    if (dead) { res(false); return; }
    try {
      pending = createFluid(canvas, {
        mobile: small() || !fine(),
        inkUrl: `${A}/ink-flood.webp`,
        paper: '#EEF2F1', blush: '#F6C6DC', pink: '#DB0F76', stain: '#5A0530', deep: '#2A0A2E', wine: '#8E0A4C',
      });
    } catch (e) { pending = null; }
    if (!pending) { body.classList.add('ch-static'); res(false); return; }
    pending.ready.then((ok) => {
      if (dead || !pending) { res(false); return; }
      if (!ok) { pending = null; body.classList.add('ch-static'); res(false); return; }
      // run every program once while the canvas is still hidden, then draw the clean water: an undrawn canvas is black
      whenIdle(() => {
        if (dead || !pending) { res(false); return; }
        const f = pending;
        f.params.densityDissipation = 1.2;
        f.params.buoyancy = 22;
        f.setVessel(document.querySelector('.ch-flask'), FLASK);
        f.start();
        try { f.warm(); } catch (e) { /* the first frames will compile instead */ }
        if (flood > 0) { const p = floodAt(); f.setFlood(flood, p.x, p.y); }
        if (tone > 0) f.setTone(tone);
        f.renderOnce();
        fluid = f;
        requestAnimationFrame(() => { canvas.classList.add('is-live'); kick(); res(true); });
      });
    });
  }));
  // if the GPU drops the context, the piece carries on as the static version: the pink wash still paints
  on(canvas, 'webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    fluid?.stop();
    fluid = null;
    pending = null;
    canvas.classList.remove('is-live');
    body.classList.add('ch-static');
  });

  // the frame loop runs only while something moves, and pauses when the tab is hidden
  let raf = 0, idle = 0, tweening = 0;
  function loop() {
    raf = 0;
    if (!fluid || document.hidden) return;
    fluid.frame();
    if (fluid.stepping || tweening > 0 || idle < 20) {
      idle = fluid.stepping || tweening > 0 ? 0 : idle + 1;
      raf = requestAnimationFrame(loop);
    }
  }
  function kick() { idle = 0; if (fluid && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
  on(document, 'visibilitychange', () => {
    if (!fluid) return;
    if (document.hidden) { fluid.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; }
    else { fluid.start(); kick(); }
  });

  // a small tween on a JS value, for the flood and the tone
  function tween(from, to, ms, fn, done) {
    tweening++;
    const t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    let stopped = false;
    function stepT(now) {
      if (stopped) return;
      const t = Math.min(1, (now - t0) / ms);
      fn(from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(stepT);
      else { tweening--; done && done(); }
    }
    requestAnimationFrame(stepT);
    kick();
    return () => { if (!stopped) { stopped = true; tweening--; } };
  }

  // ---------------------------------------------------------------- sound (only when the shared switch is on)
  function plip(size = 1) {
    const c = sound.context;
    if (!sound.on || !c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    const f0 = 1400 / Math.sqrt(size), f1 = 360 / Math.sqrt(size);
    o.type = 'sine';
    o.frequency.setValueAtTime(f0 * 0.6, t);
    o.frequency.exponentialRampToValueAtTime(f0, t + 0.012);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.25);
  }
  function swell() {
    const c = sound.context;
    if (!sound.on || !c) return;
    const t = c.currentTime;
    [220, 329.6, 440].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i ? 'triangle' : 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05 / (i + 1), t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + 2.5);
    });
  }

  // ---------------------------------------------------------------- the burette
  function tip() {
    const r = glass.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.bottom };
  }
  function landing() {
    const r = land.getBoundingClientRect();
    return { x: r.left, y: r.top };
  }
  // the flood spreads from the last drop, or from the nearest edge if the burette has scrolled away
  function floodAt() {
    const p = landing();
    return { x: Math.min(window.innerWidth, Math.max(0, p.x)), y: Math.min(window.innerHeight, Math.max(0, p.y)) };
  }

  // one drop: grows at the tip, falls, and blooms where it meets the water
  const queue = [];
  let falling = false;
  function fall(o) {
    falling = true;
    const rm = reduced();
    const p = landing(), t = tip();
    const done = () => { splash(p, o); falling = false; next(); };
    if (rm || !dropEl.animate || p.y < 0 || t.y > window.innerHeight) { later(done, rm ? 120 : 0); return; }
    const dy = p.y - t.y;
    const s = o.size ?? 1;
    const a = dropEl.animate([
      { transform: 'translateX(-50%) translateY(0) scale(0)', opacity: 1, offset: 0 },
      { transform: `translateX(-50%) translateY(0) scale(${0.85 * s})`, opacity: 1, offset: 0.38 },
      { transform: `translateX(-50%) translateY(2px) scale(${0.8 * s}, ${0.92 * s})`, opacity: 1, offset: 0.46 },
      { transform: `translateX(-50%) translateY(${dy}px) scale(${0.62 * s}, ${0.95 * s})`, opacity: 1, offset: 0.98 },
      { transform: `translateX(-50%) translateY(${dy}px) scale(0)`, opacity: 0, offset: 1 },
    ], { duration: o.quick ? 520 : 760, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' });
    a.onfinish = done;
    a.oncancel = () => { falling = false; };
  }
  function next() {
    if (falling || !queue.length) return;
    fall(queue.shift());
  }
  function drip(o = {}) {
    queue.push(o);
    next();
  }

  function splash(p, o) {
    plip(o.size ?? 1);
    if (fluid) {
      if (o.clear !== undefined) fluid.params.densityDissipation = o.clear;
      fluid.drop(p.x, p.y, { size: (small() ? 0.75 : 1.05) * (o.size ?? 1), amount: o.amount ?? 1.1, satellites: 1, wake: o.wake ?? 7 });
      kick();
    } else if (bloom) {
      const hold = o.clear !== undefined ? Math.max(0.8, 2.6 / o.clear) : 1.6;
      const rm = reduced();
      bloom.getAnimations().forEach((x) => x.cancel());
      bloom.animate(rm
        ? [{ opacity: 0 }, { opacity: 0.9, offset: 0.12 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0 }]
        : [{ opacity: 0, transform: 'translateX(-50%) scale(0.6)' }, { opacity: 0.9, transform: 'translateX(-50%) scale(1)', offset: 0.2 }, { opacity: 0.85, offset: 0.45 }, { opacity: 0, transform: 'translateX(-50%) scale(1.06)' }],
      { duration: hold * 1000, easing: 'ease-out', fill: 'none' });
    }
    o.onLand && o.onLand();
  }

  // ---------------------------------------------------------------- the flood
  // painted = max(scroll into the end, your endpoint × how much of the turn is still on screen), eased each frame.
  // Positions are measured once (and again when the layout changes), so a scroll only reads scrollY.
  let flood = 0, target = 0, endAmt = 0, stopEnd = null, tone = 0, ease = 0;
  let turnTop = 0, endTop = 0, vh = window.innerHeight, center = null;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const inOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function measure() {
    const y = window.scrollY;
    vh = window.innerHeight;
    turnTop = turn.getBoundingClientRect().top + y;
    endTop = end ? end.getBoundingClientRect().top + y : turnTop + vh * 2;
  }
  function targetAt(y) {
    // the end screen rising from 95% to 40% of the viewport
    const scrub = inOut(clamp01((vh * 0.95 - (endTop - y)) / (vh * 0.55)));
    // the turn sliding from 80% of the way down to fully below the screen, when you scroll back up
    const held = inOut(clamp01((vh * 1.2 - (turnTop - y)) / (vh * 0.4)));
    return Math.max(scrub, endAmt * held);
  }
  function paint(v) {
    if (v > 0 && flood <= 0) center = null;   // a new front starts where the drop landed
    flood = v;
    if (v > 0 && !center) center = floodAt();
    if (fluid) { fluid.setFlood(v, center?.x, center?.y); kick(); }
    body.style.setProperty('--flood', v.toFixed(3));
    const on = v > 0.5;
    if (body.classList.contains('is-flooded') !== on) body.classList.toggle('is-flooded', on);
  }
  function settle() {
    ease = 0;
    const d = target - flood;
    if (Math.abs(d) < 0.002) { if (flood !== target) paint(target); return; }
    // close the gap a fraction per frame: quick enough to track a flick, soft enough to never pop
    paint(flood + d * (reduced() ? 0.2 : 0.11));
    ease = requestAnimationFrame(settle);
  }
  function aim(snap) {
    target = targetAt(window.scrollY);
    // the endpoint was only reached by scrolling past it: back above the turn, it is yours to finish again
    if (catchUp && ended && target < 0.001 && flood < 0.01 && turnTop - window.scrollY > vh * 0.6) rewind();
    if (snap) { if (ease) cancelAnimationFrame(ease); ease = 0; paint(target); return; }
    if (!ease) ease = requestAnimationFrame(settle);
  }
  // your own endpoint: the pink spreads over about 1.7 s (and drains the same way on "Start again")
  function setEnd(v, ms) {
    if (stopEnd) stopEnd();
    stopEnd = null;
    if (!ms) { endAmt = v; aim(false); return; }
    stopEnd = tween(endAmt, v, ms, (x) => { endAmt = x; aim(false); }, () => { stopEnd = null; });
  }
  // the top scrim follows the water as it deepens past the endpoint (#C80E6C towards #7E0944)
  const scrimAt = (v) => `rgb(${Math.round(200 - 74 * v)}, ${Math.round(14 - 5 * v)}, ${Math.round(108 - 40 * v)})`;
  function setTone(v) {
    tone = v;
    if (v > 0) body.style.setProperty('--scrim', scrimAt(v));
    else body.style.removeProperty('--scrim');
    if (fluid) { fluid.setTone(v); kick(); }
    else document.querySelector('.ch-wash')?.style.setProperty('filter', `brightness(${1 - v * 0.3})`);
  }

  // ---------------------------------------------------------------- your turn
  let n = 0;        // drops added in your turn
  let asked = 0;    // drops asked for (some may still be falling)
  let ended = false;
  let catchUp = false;

  function show(i) {
    val.textContent = (START + i * STEP).toFixed(2);
    if (!reduced()) { val.classList.remove('is-tick'); void val.offsetWidth; val.classList.add('is-tick'); }
  }
  function say(text) { if (status.textContent !== text) status.textContent = text; }

  function landed() {
    n++;
    show(n);
    if (n < ENDPOINT) { say(LINES[n] || LINES[LINES.length - 1]); return; }
    if (n === ENDPOINT) {
      ended = true;
      say(AT_END);
      result.hidden = false;
      againBtn.hidden = false;
      hint.hidden = true;
      swell();
      // caught up by scrolling: the scroll carries the pink both ways, so the turn is left to the scroll
      if (!catchUp) setEnd(1, reduced() ? 600 : 1700);
      return;
    }
    say(PAST);
    setTone(Math.min(1, (n - ENDPOINT) * 0.28));
  }

  function add(quick) {
    asked++;
    const i = asked;
    const clear = i < ENDPOINT ? CLEAR[i - 1] : 0.3;
    drip({ clear, size: i === ENDPOINT ? 1.15 : 0.95, amount: i >= ENDPOINT ? 1.3 : 1.05, quick, wake: i >= ENDPOINT ? 4 : 7, onLand: landed });
  }

  // a quiet "start again" with no focus move and no animation, for a visitor who scrolled back up
  function rewind() {
    queue.length = 0;
    n = 0; asked = 0; ended = false; catchUp = false;
    show(0); say('');
    result.hidden = true; againBtn.hidden = true; hint.hidden = false;
    setTone(0);
    if (fluid) { fluid.clearDye(); fluid.params.densityDissipation = 1.2; kick(); }
  }

  function reset() {
    queue.length = 0;
    dropEl.getAnimations().forEach((x) => x.cancel());
    falling = false;
    n = 0; asked = 0; ended = false; catchUp = false;
    show(0);
    say('');
    result.hidden = true;
    againBtn.hidden = true;
    hint.hidden = false;
    setTone(0);
    setEnd(0, 900);
    if (fluid) later(() => { fluid.clearDye(); fluid.params.densityDissipation = 1.2; kick(); }, 900);
    addBtn.focus({ preventScroll: true });
  }

  on(addBtn, 'click', () => add(false));
  on(againBtn, 'click', reset);

  // click or tap the water: anywhere that isn't a control or text being selected
  const turnVisible = () => {
    const r = turn.getBoundingClientRect();
    return r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.35;
  };
  on(document, 'click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const t = e.target;
    if (!(t instanceof Element) || t.closest('a, button, input, textarea, select, label, summary, .ch-exit, .r3-chrome, .r3-back')) return;
    if (!t.closest('.ch')) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed) return;
    if (turnVisible()) add(false);
    else drip({ clear: 1.3, size: 0.85 });
  });

  // stir with the pointer on desktops: the swirl that takes the pink back
  let px = 0, py = 0;
  on(window, 'pointermove', (e) => {
    const dx = e.clientX - px, dy = e.clientY - py;
    px = e.clientX; py = e.clientY;
    if (!fluid || e.pointerType !== 'mouse' || reduced() || (!dx && !dy)) return;
    if (Math.abs(dx) + Math.abs(dy) > 160) return;
    fluid.stir(e.clientX, e.clientY, dx, dy, { force: 5, radius: 0.05, wake: 1.2 });
    kick();
  }, { passive: true });

  // ---------------------------------------------------------------- beats
  // the setup beat shows the callouts; the drops beat lets two drops fall on their own
  let dropsShown = false;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const beat = en.target.dataset.beat;
      if (en.isIntersecting) stage.dataset.beat = beat;
      else if (stage.dataset.beat === beat) delete stage.dataset.beat;
      if (beat === 'drops' && en.isIntersecting && !dropsShown && !ended && asked === 0) {
        dropsShown = true;
        drip({ clear: 1.4, size: 0.95 });
        later(() => drip({ clear: 1.1, size: 0.9 }), 1500);
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  document.querySelectorAll('.ch-beat').forEach((b) => io.observe(b));

  // never gate the visitor: once the whole of "your turn" has left the top of the screen unfinished,
  // the last drop falls for them and the end floods. Never while "Add a drop" can still be seen.
  // "gone": the button is fully above the screen and the turn has all but left (the end and the exit
  // share the last screen, so at the very bottom the turn's edge sits exactly at the top)
  const gone = () => addBtn.getBoundingClientRect().bottom < 0 && turn.getBoundingClientRect().bottom < window.innerHeight * 0.3;
  let cu = 0;
  const catchUpNow = () => {
    cu = 0;
    if (ended || asked >= ENDPOINT || !gone()) return;
    queue.length = 0;
    asked = ENDPOINT;
    catchUp = true;
    // by now the flask may have scrolled away and the drop can land on the closing lines: keep it faint, the flood carries the moment
    drip({ clear: 0.3, size: 0.9, amount: 0.45, quick: true, wake: 4, onLand: () => { n = Math.max(n, ENDPOINT - 1); landed(); } });
  };
  on(window, 'scroll', () => { if (!cu && !ended) cu = requestAnimationFrame(catchUpNow); }, { passive: true });
  const endIo = { disconnect() { if (cu) cancelAnimationFrame(cu); } };

  // ---------------------------------------------------------------- arrival: one drop to say what this is
  // a reload or a shared link that lands past the endpoint finds the flask already pink
  const startAt = () => {
    if (gone()) {
      n = ENDPOINT; asked = ENDPOINT; ended = true;
      show(n); say(AT_END);
      result.hidden = false; againBtn.hidden = false; hint.hidden = true;
      endAmt = 1;
      measure(); aim(true);
      return;
    }
    let firstDone = false;
    const first = () => {
      if (firstDone) return;
      firstDone = true;
      // a small one on phones, where the stage stands close to the title
      if (!ended && asked === 0 && window.scrollY < window.innerHeight * 0.5) drip({ clear: 0.9, size: small() ? 0.8 : 1.1, amount: small() ? 1 : 1.2 });
    };
    // once the water is live and the door has gone; on phones the title gets about 1.5 s on its own first
    live.then(() => later(first, reduced() ? 300 : small() ? 1500 : 520));
  };
  // after the page has settled into its scroll position, and the water (if any) is live,
  // so a reload past the endpoint never shows white text on clean paper
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!wantGL) startAt(); else live.then(() => { if (!dead) startAt(); }); }));

  // the flood follows the scroll; the turn grows when its result appears, so the layout is measured again then
  measure();
  on(window, 'scroll', () => aim(false), { passive: true });
  const ro = new ResizeObserver(() => { measure(); aim(false); });
  ro.observe(document.querySelector('.ch') || body);
  aim(true);

  // the end screen and the way out share one screen, so the last words clear the chrome
  const exitEl = document.querySelector('.ch-exit');
  const fitEnd = () => { if (exitEl) body.style.setProperty('--ch-exit', `${exitEl.offsetHeight}px`); };
  fitEnd();

  // keep the canvas sharp after a resize
  let rz = 0;
  on(window, 'resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      fitEnd();
      measure();
      center = flood > 0 ? floodAt() : null;
      aim(false);
      if (!fluid) return;
      fluid.resize();
      if (flood > 0) fluid.setFlood(flood, center.x, center.y);
      fluid.invalidate();
      kick();
    }, 120);
  });

  return () => {
    dead = true;
    off.forEach((f) => f());
    timers.forEach((id) => clearTimeout(id));
    io.disconnect();
    endIo.disconnect();
    if (raf) cancelAnimationFrame(raf);
    if (stopEnd) stopEnd();
    if (ease) cancelAnimationFrame(ease);
    ro.disconnect();
    if (fluid || pending) {
      (fluid || pending).stop();
      // letting the context go waits for the GPU, and this runs inside the door's view transition: so it happens
      // once the door has closed (about 0.8 s), in an idle moment
      const lose = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
      if (lose) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => lose.loseContext(), { timeout: 2000 }), 1400);
    }
    fluid = null;
    pending = null;
  };
});
