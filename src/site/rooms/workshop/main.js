// The truck workshop.
// - snow: one small 2D canvas at 30 frames a second, capped at 1.5x, drawn only over the outdoor photographs and
//   kept away from the words. It stops in a hidden tab, and it rests (fading back to the still photograph
//   underneath, which was taken in falling snow) once the page has gone 8 seconds without input.
// - scroll: one rAF-throttled handler sets a few CSS variables: the walk up to the van and its doors,
//   the flashlight, the clipboard turning into the app, the beacon dimming. It does nothing while the page is still.
// - the walk: on wide screens the hero photograph is enlarged about the back of the van, then gives way on a timer
//   (never held half way by the scroll) to the van with its doors open. v2: one photograph for the whole walk; the
//   closer view from another angle made the van jump when it took over.
// - the wheel: hold to torque ten nuts in a star pattern, timed by the wall clock, with Space and Enter doing the same.
import { arrival, onPage, reduced, sound } from '../shared/chrome.js';

const SEQ = [0, 5, 2, 7, 4, 9, 6, 1, 8, 3]; // star pattern: each nut, then the one across from it
const PULL = 270;      // ms of holding per nut
const TRAVEL = 130;    // ms for the wrench to move to the next nut: ten nuts take four seconds
const RELAX = 200;     // ms for the wrench to come back if the visitor lets go early
const LIFT = 64;       // how far the wrench draws back off the last nut as it leaves, so all ten indicators show
const RADIUS = 219;    // the circle the ten nuts sit on in the photograph, in drawing units (1000 across)
const SWEEP = 40;      // degrees the handle turns on one nut
const SPEC = 0.82;     // where the mark sits along the gauge
const REST_AFTER = 8000;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);
const nutAt = (k) => {
  const a = -90 + k * 36;
  const r = (a * Math.PI) / 180;
  return { x: 500 + RADIUS * Math.cos(r), y: 500 + RADIUS * Math.sin(r), a };
};

// ------------------------------------------------------------------ snow
function makeSnow(canvas, root, bands) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const layers = [
    { z: 0.28, alpha: 0.34, width: 1.1 },
    { z: 0.58, alpha: 0.6, width: 1.7 },
    { z: 1, alpha: 0.86, width: 2.5 },
  ];
  let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0, clear = 0;
  let storm = 0.2, stormNow = 0.2, lastY = window.scrollY;
  let keep = 0.48;      // the share of the width, from the left, that the near layer stays out of
  let wanted = false;   // an outdoor scene is on screen
  let resting = false;  // nobody has touched the page for a while

  const spawn = (layer, anywhere) => ({
    layer,
    x: Math.random() * (w + 300) - 250,
    y: anywhere ? Math.random() * h : -12,
    s: 0.6 + Math.random() * 0.8,
    p: Math.random() * 6.283,
  });
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const n = clamp(Math.round((w * h) / 4600), 70, 280);
    flakes = Array.from({ length: n }, (_, i) => spawn(i % 3, true));
  }
  function draw(dt, now) {
    stormNow += (storm - stormNow) * Math.min(1, dt * 2.4);
    const y = window.scrollY, dy = clamp(y - lastY, -90, 90); lastY = y;
    // the near, fast layer stays out of the text column on wide screens
    const keepOut = w >= 900 ? w * keep : -1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // snow falls only over the outdoor pictures: the strips of the screen they hold right now
    const strips = [];
    bands(h).forEach(([t, b]) => {
      const m = strips[strips.length - 1];
      if (m && t <= m[1] + 2) m[1] = Math.max(m[1], b); else strips.push([t, b]);
    });
    ctx.save();
    ctx.beginPath();
    strips.forEach(([t, b]) => ctx.rect(0, t, w, b - t));
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#EEF3F7';
    const streak = 0.009 + 0.03 * stormNow; // seconds of travel drawn as a line, so a gust smears the flakes
    for (let li = 0; li < 3; li++) {
      const L = layers[li];
      const vx = (16 + 310 * stormNow) * L.z;
      const vy = (30 + 100 * stormNow) * (0.45 + L.z);
      ctx.globalAlpha = L.alpha;
      ctx.lineWidth = L.width;
      ctx.beginPath();
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (f.layer !== li) continue;
        const sway = Math.sin(now * 0.0012 * f.s + f.p) * 14 * L.z;
        f.x += (vx * f.s + sway) * dt;
        f.y += vy * f.s * dt - dy * L.z * 0.32; // near flakes slide past faster when the page scrolls
        if (f.y > h + 14 || f.y < -16) f.y = ((((f.y + 16) % (h + 30)) + (h + 30)) % (h + 30)) - 16;
        if (f.x > w + 24 || f.x < -260) f.x = ((((f.x + 260) % (w + 284)) + (w + 284)) % (w + 284)) - 260;
        if (li === 2 && f.x < keepOut) continue;
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x - vx * f.s * streak, f.y - vy * f.s * streak - 0.01);
      }
      ctx.stroke();
    }
    // where a picture ends on screen the snow thins out with it, instead of stopping at a line
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    strips.forEach(([t, b]) => {
      const f = Math.min(110, (b - t) * 0.3);
      if (t > 0) {
        const g = ctx.createLinearGradient(0, t, 0, t + f);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, t, w, f);
      }
      if (b < h) {
        const g = ctx.createLinearGradient(0, b - f, 0, b);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = g; ctx.fillRect(0, b - f, w, f);
      }
    });
    ctx.restore();
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 31) return;            // 30 frames a second is plenty for snow
    const dt = Math.min(0.066, (now - last) / 1000);
    last = now;
    draw(dt, now);
  }
  const running = () => wanted && !resting && !document.hidden;
  function sync() {
    clearTimeout(clear);
    if (running()) {
      if (!raf) { last = performance.now() - 33; lastY = window.scrollY; raf = requestAnimationFrame(tick); }
    } else if (raf) {
      // let the fade back to the still picture finish before the last frame is dropped
      const stop = () => { cancelAnimationFrame(raf); raf = 0; };
      if (document.hidden || !wanted) stop(); else clear = setTimeout(() => { if (!running()) stop(); }, 950);
    }
  }
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(size, 160); };
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', onResize);
  size();
  root.classList.add('has-snow');
  return {
    storm(v) { storm = v; },
    keep(v) { keep = v; },
    want(v) { wanted = v; sync(); },
    rest(v) { resting = v; sync(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0; clearTimeout(rt); clearTimeout(clear);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', onResize);
    },
  };
}

// ------------------------------------------------------------------ sound, only when the shared switch is on
// A ratchet tick while the handle turns, and the break of a click-type torque wrench when a nut reaches spec.
function ratchetTick(load) {
  const c = sound.context;
  if (!c) return;
  const t = c.currentTime;
  const master = c.createGain();
  master.gain.setValueAtTime(0.16 + load * 0.12, t);
  master.connect(c.destination);
  const len = Math.floor(c.sampleRate * 0.024);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4.5;
  const noise = c.createBufferSource();
  noise.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2400 + load * 1500, t);
  bp.Q.setValueAtTime(2.6, t);
  noise.connect(bp).connect(master);
  noise.start(t);
  const osc = c.createOscillator();
  const og = c.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1650 + load * 650, t);
  og.gain.setValueAtTime(0.085, t);
  og.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
  osc.connect(og).connect(master);
  osc.start(t); osc.stop(t + 0.05);
}
function torqueBreak() {
  const c = sound.context;
  if (!c) return;
  const t = c.currentTime;
  const master = c.createGain();
  master.gain.setValueAtTime(0.42, t);
  master.connect(c.destination);
  const thud = c.createOscillator();
  const tg = c.createGain();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(195, t);
  thud.frequency.exponentialRampToValueAtTime(52, t + 0.12);
  tg.gain.setValueAtTime(0.85, t);
  tg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  thud.connect(tg).connect(master);
  thud.start(t); thud.stop(t + 0.16);
  [0, 0.022].forEach((offset) => {
    const len = Math.floor(c.sampleRate * 0.065);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(offset === 0 ? 2200 : 3400, t + offset);
    bp.Q.setValueAtTime(1.4, t + offset);
    src.connect(bp).connect(master);
    src.start(t + offset);
  });
}

// ------------------------------------------------------------------ the wheel
function makeTorque(root, rm, on) {
  const q = (s) => root.querySelector(s);
  const box = q('[data-wheel-box]');
  const wrench = q('[data-wrench]');
  const tq = q('[data-tq]');
  const btn = q('[data-tq-btn]');
  const label = q('[data-tq-label]');
  const status = q('[data-tq-status]');
  const resetBtn = q('[data-tq-reset]');
  const sheetNuts = [...root.querySelectorAll('[data-sheet-nuts]')];
  const tally = [...root.querySelectorAll('.tq-tally li')];
  const inds = [...root.querySelectorAll('[data-ind]')];
  const segs = [...root.querySelectorAll('[data-seg]')];
  if (!box || !wrench || !btn) return () => {};

  let done = 0;          // nuts torqued
  let t = 0;             // progress of the pull on the current nut, 0 to 1
  let pullAt = 0;        // wall-clock start of the current pull, shifted so that t = (now - pullAt) / PULL
  let travelAt = 0;      // wall-clock start of the move to the next nut
  let travelling = false;
  let holding = false;
  let auto = 0;          // pulls to finish without holding (a screen reader's click)
  let atSpec = false;    // the gauge keeps its reading until the next pull starts
  let ticks = 0;
  let from = null, to = null;
  let raf = 0, last = 0, downAt = 0;
  let offAt = 0;         // when the tenth nut clicked: the wrench then comes off the wheel
  let cur = null;        // where the wrench was last drawn
  let shown = 1;         // and how solid: it fades as it comes off the finished wheel

  const star = q('.star');
  // keys are named only where there is a keyboard to hand: a fine pointer means a desk
  const fine = document.documentElement.classList.contains('fine');
  const HINT = rm ? 'One press does all ten.' : fine ? 'Hold the button down, or hold Space or Enter.' : 'Press and hold the button.';
  const pose = (i, p) => { const n = nutAt(SEQ[Math.min(i, 9)]); return { x: n.x, y: n.y, a: n.a - SWEEP / 2 + SWEEP * p }; };
  const say = (text) => { status.textContent = text; };
  const writeUp = (text) => sheetNuts.forEach((el) => { el.textContent = text; });

  function render(now) {
    let p;
    if (travelling && from && to) {
      const e = easeInOut(clamp((now - travelAt) / TRAVEL));
      const da = ((to.a - from.a + 540) % 360) - 180;
      p = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, a: from.a + da * e };
    } else {
      p = pose(done, done >= 10 ? 1 : easeOut(t));
      if (done >= 10) {
        const e = rm ? 1 : easeInOut(clamp((now - offAt - 150) / 320));
        const r = (p.a * Math.PI) / 180;
        p.x += Math.cos(r) * LIFT * e; p.y += Math.sin(r) * LIFT * e;
      }
    }
    cur = p;
    wrench.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(2)})`);
    const fade = done >= 10 ? (rm ? 0 : 1 - clamp((now - offAt - 150) / 320)) : 1;
    if (fade !== shown) { shown = fade; wrench.style.opacity = fade.toFixed(3); }
    // the gauge climbs to the mark, and holds there from the click until the next pull begins
    const g = t > 0 ? SPEC * (1 - (1 - t) ** 2) : atSpec ? SPEC : 0;
    tq.style.setProperty('--g', g.toFixed(4));
    tq.classList.toggle('is-spec', atSpec && t === 0);
    btn.style.setProperty('--t', ((done + (travelling ? 0 : t)) / 10).toFixed(3));
  }

  function mark(i) {
    const k = SEQ[i];
    inds[k]?.classList.add('is-on'); // the indicator snaps over the nut as the wrench leaves it
    tally[i]?.classList.add('is-on');
    if (i > 0) segs[i - 1]?.classList.add('is-on');
  }
  function finish() {
    holding = false; auto = 0;
    offAt = performance.now();
    btn.classList.remove('is-held');
    btn.setAttribute('aria-disabled', 'true');
    label.textContent = 'Ten of ten, to spec';
    star?.classList.add('is-done');
    box.classList.add('is-ringed'); // one look round the ring: ten arrows, each on the next
    resetBtn.hidden = false;
    say('10 of 10 torqued to spec. Every indicator is on, and the arrows line up.');
    writeUp('10 of 10 to spec, indicators on');
  }
  function click(now) {
    mark(done);
    from = pose(done, 1);
    done += 1; t = 0; atSpec = true; ticks = 0;
    if (auto > 0) auto -= 1;
    torqueBreak();
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* not allowed */ } }
    if (done < 10) {
      to = pose(done, 0); travelling = true; travelAt = now;
      say(`${done} of 10 torqued.`);
    } else finish();
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(120, now - last);
    last = now;
    const pulling = done < 10 && (holding || auto > 0);
    if (travelling) {
      if (now - travelAt >= TRAVEL) { travelling = false; pullAt = now; }
    } else if (pulling) {
      if (t === 0) { atSpec = false; pullAt = now; t = 0.0001; }
      else t = (now - pullAt) / PULL;      // the wall clock, not the frame count
      const due = Math.floor(t * 3.2);
      if (due > ticks && t < 1) { ticks = due; ratchetTick(t); }
      if (t >= 1) click(now);
    } else if (t > 0) {
      t = Math.max(0, t - dt / RELAX);
      pullAt = now - t * PULL;
      ticks = Math.floor(t * 3.2);
    }
    render(now);
    if (travelling || t > 0 || (done < 10 && (holding || auto > 0)) || (done >= 10 && now - offAt < 520)) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  function down() {
    if (done >= 10) { say('All ten are done. Back the nuts off to go again.'); return; }
    holding = true; downAt = performance.now();
    if (t > 0) pullAt = downAt - t * PULL;
    btn.classList.add('is-held');
    wake();
  }
  function up() {
    if (!holding) return;
    holding = false;
    btn.classList.remove('is-held');
    if (done < 10 && t > 0 && performance.now() - downAt < 200) say(`${done} of 10 torqued. Keep holding until the wrench clicks.`);
    wake();
  }
  function all() {
    for (let i = done; i < 10; i++) mark(i);
    done = 10; t = 0; travelling = false; atSpec = true;
    torqueBreak();
    finish();
    if (rm) render(performance.now()); else wake();
  }
  function reset() {
    const now = performance.now();
    from = cur || pose(Math.min(done, 9), done >= 10 ? 1 : 0);
    done = 0; t = 0; auto = 0; holding = false; atSpec = false; ticks = 0;
    to = pose(0, 0); travelling = !rm; travelAt = now;
    inds.forEach((s) => s.classList.remove('is-on'));
    box.classList.remove('is-ringed');
    tally.forEach((s) => s.classList.remove('is-on'));
    segs.forEach((s) => s.classList.remove('is-on'));
    star?.classList.remove('is-done');
    btn.removeAttribute('aria-disabled');
    label.textContent = rm ? 'Torque all ten' : 'Hold to torque';
    resetBtn.hidden = true;
    say(`0 of 10 torqued. ${HINT}`);
    writeUp('To spec, indicators on');
    btn.focus({ preventScroll: true });
    if (rm) render(now); else wake();
  }

  if (rm) {
    label.textContent = 'Torque all ten';
    say(`0 of 10 torqued. ${HINT}`);
    on(btn, 'click', () => (done >= 10 ? say('All ten are done. Back the nuts off to go again.') : all()));
  } else {
    if (fine) say(`0 of 10 torqued. ${HINT}`);
    on(btn, 'pointerdown', (e) => {
      if (e.button > 0) return;
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      down();
    });
    on(btn, 'pointerup', up);
    on(btn, 'pointercancel', up);
    on(btn, 'lostpointercapture', up);
    on(btn, 'blur', up);
    on(btn, 'contextmenu', (e) => e.preventDefault());
    on(btn, 'keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat) down();
    });
    on(btn, 'keyup', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      up();
    });
    // a click with no press behind it comes from assistive tech: do one nut for it
    on(btn, 'click', (e) => {
      if (e.detail !== 0 || holding || performance.now() - downAt < 700) return;
      if (done >= 10) { say('All ten are done. Back the nuts off to go again.'); return; }
      auto += 1; wake();
    });
    // with a mouse, the wheel itself can be pressed
    on(box, 'pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      e.preventDefault();
      down();
    });
    on(window, 'pointerup', (e) => { if (e.pointerType === 'mouse') up(); });
    on(window, 'blur', up);
  }
  on(resetBtn, 'click', reset);
  render(performance.now());
  return () => { cancelAnimationFrame(raf); };
}

// ------------------------------------------------------------------ the page
onPage('workshop', () => {
  const root = document.querySelector('[data-ws]');
  if (!root) return undefined;
  const rm = reduced();
  const undo = [];
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); undo.push(() => target.removeEventListener(type, fn, opts)); };
  const $ = (s) => root.querySelector(s);

  // which outdoor scenes are on screen: they run their lights, and the snow falls over them
  const live = [...root.querySelectorAll('[data-live]')];
  const liveNow = new Set();
  const stagesOf = new Map(live.map((el) => [el, [...el.querySelectorAll('.stage')]]));
  const bands = (vh) => {
    const out = [];
    liveNow.forEach((el) => {
      stagesOf.get(el).forEach((st) => {
        const r = st.getBoundingClientRect();
        if (r.height > 0 && r.bottom > 0 && r.top < vh) out.push([r.top, r.bottom]);
      });
    });
    return out.sort((a, b) => a[0] - b[0]);
  };
  const snow = rm ? null : makeSnow($('[data-snow]'), root, bands);
  if (snow) undo.push(snow.destroy);

  undo.push(makeTorque(root, rm, on));

  const closeBeat = $('.beat--close');
  // arriving through a door: the snow waits until the door has lifted, so the first second stays light
  let doorOpen = arrival() !== 'door';
  if (!doorOpen) {
    const lift = () => { if (doorOpen) return; doorOpen = true; if (snow) snow.want(liveNow.size > 0); };
    on(document, 'r3:door-revealed', lift);
    const t = setTimeout(lift, 1500);
    undo.push(() => clearTimeout(t));
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        en.target.classList.toggle('is-live', en.isIntersecting);
        if (en.isIntersecting) liveNow.add(en.target); else liveNow.delete(en.target);
      });
      root.classList.toggle('is-out', liveNow.size > 0);
      // the closing line is wider than the other copy: clear the air further across while it is up
      const closing = closeBeat ? liveNow.has(closeBeat) : false;
      root.classList.toggle('is-closing', closing);
      if (snow) { snow.keep(closing ? 0.76 : 0.48); snow.want(doorOpen && liveNow.size > 0); }
    }, { threshold: 0.12 });
    live.forEach((el) => io.observe(el));
    root.classList.add('ws-io');
    undo.push(() => io.disconnect());
  }

  // rest: after a while without input the falling snow fades back to the still picture and the lights hold
  let idle = 0;
  const rest = () => { root.classList.add('is-resting'); if (snow) snow.rest(true); };
  const stir = () => {
    if (root.classList.contains('is-resting')) { root.classList.remove('is-resting'); if (snow) snow.rest(false); }
    clearTimeout(idle);
    idle = setTimeout(rest, REST_AFTER);
  };
  if (!rm) {
    ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((type) => on(window, type, stir, { passive: true }));
    stir();
    undo.push(() => clearTimeout(idle));
  }

  // ---- scroll: a handful of numbers, written only when they change
  const walk = $('[data-walk]');
  const walkPin = walk?.querySelector('.pin');
  const shotA = $('[data-shot-a]');
  const shotB = $('[data-shot-b]');
  const head = $('[data-head]');
  const callPic = $('.call-pic');
  const diag = $('[data-diag]');
  const torchShot = $('.shot--d');
  const order = $('[data-order]');
  const wo = $('[data-wo]');
  const woWrap = $('[data-wo-wrap]');
  const woStage = $('.wo-stage');
  const end = $('[data-end]');
  const dimEl = $('.shot--z');
  let PATH = [[14, 20.5], [30, 22.5], [42.5, 26.5], [52, 40.5]];
  try { const d = JSON.parse(torchShot?.dataset.path || 'null'); if (Array.isArray(d) && d.length > 1) PATH = d; } catch (e) { /* keep the default */ }
  const along = (p) => {
    const f = clamp(p) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(f)), u = smooth(f - i);
    return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * u, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * u];
  };
  const cache = new Map();
  const set = (el, name, value) => { if (!el) return; const k = `${name}|${el.className}`; if (cache.get(k) === value) return; cache.set(k, value); el.style.setProperty(name, value); };
  // how far a block has travelled: through its own tall, pinned section, or up the screen if nothing is pinned
  const through = (el, vh, from = 0.9, span = 0.6) => {
    const r = el.getBoundingClientRect();
    if (r.height > vh * 1.5) return clamp(-r.top / (r.height - vh));
    return clamp((vh * from - r.top) / (vh * span));
  };

  // the walk: the hero and the closer photograph hang in the same box. For any point of the walk the script knows
  // where the middle of the van's back should be, from the hero's own framing to the doors photograph's, and how far
  // the lens has come; each view is slid to that point and enlarged about it by its share of the whole move.
  const pct = (v) => parseFloat(v) / 100;
  const ZOOM = walk ? +walk.dataset.zoom || 1.15 : 1;
  const steps = walk ? [...walk.querySelectorAll('[data-step]')].map((el, i) => ({ el, u: +el.dataset.u, cx: 0, cy: 0, ready: i === 0, gone: false })) : [];
  let walkPinned = false, atDoors = false, holdA = false, asked = false, curStep = 0;
  let box = null, from = null, to = null;
  function measureWalk() {
    if (!walk || !walkPin || !shotA || !shotB) return;
    walkPinned = getComputedStyle(walkPin).position === 'sticky';
    if (!walkPinned) {
      if (atDoors) { atDoors = false; walk.classList.remove('is-doors'); }
      steps.forEach((st) => { st.el.style.transform = ''; st.el.classList.remove('is-gone'); st.gone = false; st.tr = undefined; });
      box = null; curStep = 0;
      return;
    }
    steps.forEach((st) => { const cs = getComputedStyle(st.el); st.cx = pct(cs.getPropertyValue('--rx')); st.cy = pct(cs.getPropertyValue('--ry')); });
    box = { l: shotA.offsetLeft, t: shotA.offsetTop, w: shotA.offsetWidth, h: shotA.offsetHeight };
    const a = steps[0];
    from = [box.l + a.cx * box.w, box.t + a.cy * box.h];
    const b = getComputedStyle(shotB);
    to = [shotB.offsetLeft + pct(b.getPropertyValue('--rx')) * shotB.offsetWidth, shotB.offsetTop + pct(b.getPropertyValue('--ry')) * shotB.offsetHeight];
    shotB.style.setProperty('--dz', walk.dataset.doorsZoom || '1.08');
    if (!rm) fetchSteps();
  }
  // the closer view is fetched once the page has settled; until it has arrived the hero carries on in its place
  function fetchSteps() {
    if (asked) return;
    asked = true;
    const later = shotB.querySelector('img');
    if (later) later.loading = 'eager';
    const go = () => steps.slice(1).forEach((st) => {
      st.el.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
      const base = st.el.querySelector('.shot-base');
      const done = () => { st.ready = true; st.el.classList.add('is-ready'); requestFrame(); };
      if (base.decode) base.decode().then(done, () => {}); else on(base, 'load', done, { once: true });
    });
    const idle = () => { const t = setTimeout(go, 250); undo.push(() => clearTimeout(t)); };
    if (document.readyState === 'complete') idle(); else on(window, 'load', idle, { once: true });
  }
  // Each view lies under the one before it, already in place. When the walk reaches a view, the one above it
  // clears off on its own clock (a third of a second), so the page is never left holding two views at once.
  function pose(w) {
    if (!box) return;
    let cur = 0;
    for (let k = 1; k < steps.length; k++) if (steps[k].ready && w >= steps[k].u - (k <= curStep ? 0.02 : 0)) cur = k;
    curStep = cur;
    const X = from[0] + (to[0] - from[0]) * w, Y = from[1] + (to[1] - from[1]) * w;
    steps.forEach((st, k) => {
      if (!st.ready) return;
      const gone = k < cur;
      if (gone !== st.gone) { st.gone = gone; st.el.classList.toggle('is-gone', gone); }
      if (k === 0 && holdA) return;
      const tr = `translate3d(${(X - box.l - st.cx * box.w).toFixed(2)}px, ${(Y - box.t - st.cy * box.h).toFixed(2)}px, 0) scale(${(ZOOM ** (w - st.u)).toFixed(5)})`;
      if (st.tr !== tr) { st.tr = tr; st.el.style.transform = tr; }
    });
  }
  const doorsAt = (at) => { if (at !== atDoors) { atDoors = at; walk.classList.toggle('is-doors', at); } };

  let tx = PATH[0][0], ty = PATH[0][1], torchRaf = 0, torchGoal = PATH[0];
  function torchStep() {
    torchRaf = 0;
    tx += (torchGoal[0] - tx) * 0.16; ty += (torchGoal[1] - ty) * 0.16;
    const near = Math.abs(torchGoal[0] - tx) + Math.abs(torchGoal[1] - ty) < 0.05;
    if (near) { tx = torchGoal[0]; ty = torchGoal[1]; }
    torchShot.style.setProperty('--tx', tx.toFixed(2)); torchShot.style.setProperty('--ty', ty.toFixed(2));
    if (!near) torchRaf = requestAnimationFrame(torchStep);
  }

  // start and length of each stage of the work order, as shares of the beat
  const ORDER = { pinned: [0.05, 0.17, 0.3, 0.3, 0.64, 0.34], loose: [0.26, 0.18, 0.5, 0.22, 0.74, 0.2] };
  // pinned, the beat's own travel counts; loose (phones, short windows), how far the clipboard has come up the screen
  const orderPin = order?.querySelector('.pin');
  let orderPinned = false;
  const measureOrder = () => { orderPinned = !!orderPin && getComputedStyle(orderPin).position === 'sticky'; };
  const orderAt = (vh) => {
    if (!orderPinned) return clamp((vh * 0.5 - woWrap.getBoundingClientRect().top) / (vh * 0.8));
    const r = order.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh));
  };
  let queued = false;
  function requestFrame() { if (!rm && !queued) { queued = true; requestAnimationFrame(frame); } }
  function frame() {
    queued = false;
    const vh = window.innerHeight;
    if (walk && shotA && shotB) {
      if (walkPinned) {
        const p = through(walk, vh);
        pose(smooth(clamp((p - 0.03) / 0.49)));
        set(head, '--head', (1 - clamp((p - 0.015) / 0.11)).toFixed(3));
        // the swap happens once, on its own clock; a little slack so it does not flicker at the line
        doorsAt(p >= (atDoors ? 0.52 : 0.54));
        // the doors photograph comes in a little large, to meet the view before it, and eases back as the page moves
        set(shotB, '--settle', easeOut(clamp((p - 0.54) / 0.2)).toFixed(4));
      }
    }
    if (callPic && snow) {
      const r = callPic.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh / 2) / vh;
      snow.storm(0.2 + 0.8 * smooth(clamp(1.15 - d)));
    }
    if (diag && torchShot) {
      const r = torchShot.parentElement.getBoundingClientRect();
      torchGoal = along(clamp((vh * 0.92 - r.top) / (vh * 0.42 + r.height * 0.5)));
      if (!torchRaf) torchRaf = requestAnimationFrame(torchStep);
    }
    if (order && wo && woWrap) {
      // the clipboard as photographed, then the form filled in (--f), then the form as an app (--m), then the others (--v)
      const p = orderAt(vh);
      const T = orderPinned ? ORDER.pinned : ORDER.loose;
      set(woWrap, '--f', smooth(clamp((p - T[0]) / T[1])).toFixed(4));
      set(woWrap, '--m', smooth(clamp((p - T[2]) / T[3])).toFixed(4));
      set(woStage, '--v', clamp((p - T[4]) / T[5]).toFixed(4));
    }
    if (end && dimEl) {
      const r = dimEl.parentElement.getBoundingClientRect();
      set(dimEl, '--dim', (1 - 0.96 * smooth(clamp((vh * 0.55 - r.top) / (vh * 0.5)))).toFixed(3));
    }
  }
  measureWalk();
  measureOrder();
  if (rm) {
    // no travel: the photographs sit still. The hero gives way to the open doors with a plain fade, and the
    // work order switches from clipboard to form to app rather than morphing
    const flip = () => {
      const vh = window.innerHeight;
      if (walk && walkPinned) doorsAt(through(walk, vh) >= (atDoors ? 0.4 : 0.46));
      if (order && wo && woWrap) {
        const p = orderAt(vh);
        const T = orderPinned ? ORDER.pinned : ORDER.loose;
        woWrap.style.setProperty('--f', p > T[0] + T[1] / 2 ? '1' : '0');
        woWrap.style.setProperty('--m', p > T[2] + T[3] / 2 ? '1' : '0');
        woStage.style.setProperty('--v', p > T[2] + T[3] / 2 ? '1' : '0');
      }
    };
    on(window, 'scroll', flip, { passive: true });
    on(window, 'resize', () => { measureWalk(); measureOrder(); flip(); });
    flip();
  } else {
    const onScroll = requestFrame;
    on(window, 'scroll', onScroll, { passive: true });
    on(window, 'resize', () => { measureWalk(); measureOrder(); onScroll(); });
    frame();
    undo.push(() => cancelAnimationFrame(torchRaf));
  }

  // through a door the room stands complete behind the tear, the van already framed as it is here; the shared chrome
  // sets the title in (data-door-title) once the present has opened

  return () => {
    undo.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    root.classList.remove('ws-io', 'has-snow', 'is-out', 'is-resting', 'is-closing');
    walk?.classList.remove('is-doors');
    steps.forEach((st) => { st.el.style.transform = ''; st.el.classList.remove('is-gone', 'is-ready'); });
  };
});
