// xray: "the portal". No dependencies beyond the shared chrome.
// What moves here, and nothing else (none of it under reduced motion):
// - the portrait shows one past frame on the reader's first scroll (never on phones), then only when asked
//   (hover, focus or a tap);
// - each seam opens once, as the section under it arrives. Nothing runs on a timer;
// - what sits under a heading fades up; the chart and the flow draw once; the then/now strip runs once;
// - the three doors, which behave exactly as the rows on /lab/r3/ do.
import { onPage, reduced } from '../shared/chrome.js';

onPage('front-xray', () => {
  const still = reduced();
  // Back from a room (a door on this page was the way out): everything is already open and still. Nothing draws,
  // fades or tears a second time; only the row the visitor left moves, and the shared trip does that.
  const SEEN = 'xray-left-by-door';
  let back = false;
  try { back = sessionStorage.getItem(SEEN) === '1'; sessionStorage.removeItem(SEEN); } catch (e) { /* storage blocked */ }
  const settled = still || back;
  if (back) {
    document.documentElement.classList.add('x-back');
    setTimeout(() => document.documentElement.classList.remove('x-back'), 1500);
  }
  const off = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); off.push(() => el.removeEventListener(type, fn, opts)); };
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  off.push(() => timers.forEach(clearTimeout));

  // ---------------------------------------------------------------- reveals
  const inView = (els, fn, opts) => {
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    const o = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }), opts);
    els.forEach((el) => o.observe(el));
    off.push(() => o.disconnect());
  };
  const show = (el) => el.classList.add('is-in');
  const soft = [...document.querySelectorAll('.rv, .plot, .flow')];
  if (settled) soft.forEach(show);
  else {
    // the chart waits until it is well on screen, so its top label never shows alone under the hero
    inView(soft.filter((el) => !el.matches('.plot')), show, { rootMargin: '0px 0px -10% 0px' });
    inView(soft.filter((el) => el.matches('.plot')), show, { rootMargin: '0px 0px -34% 0px' });
  }

  // a seam opens once as it comes up the screen, and is a plain hairline before and after
  // (watching starts with the first scroll)
  if (!settled) {
    const watch = () => {
      window.removeEventListener('scroll', watch);
      inView([...document.querySelectorAll('[data-seam]')], (el) => {
        el.classList.add('is-thin');
        later(() => el.classList.remove('is-thin'), 800);
      }, { rootMargin: '0px 0px -30% 0px' });
    };
    window.addEventListener('scroll', watch, { passive: true });
    off.push(() => window.removeEventListener('scroll', watch));
  }

  // the windows open out of their seam (measured on scroll, so a fast scroll or a hash landing never leaves one shut)
  const pending = new Set(document.querySelectorAll('[data-reveal]'));
  const open = (el) => { el.classList.add('is-in'); pending.delete(el); };
  if (settled) {
    pending.forEach(open);
  } else {
    let rraf = 0;
    const check = () => {
      rraf = 0;
      const H = window.innerHeight;
      pending.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top + r.height * (window.innerWidth < 768 ? 0.3 : 0.5) < H * 1.02) open(el);
      });
      if (!pending.size) stop();
    };
    const queue = () => { if (!rraf) rraf = requestAnimationFrame(check); };
    const stop = () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    check();
    later(check, 120); later(check, 700);
    on(document, 'r3:door-reveal', queue);
    on(document, 'r3:door-closed', queue);
    off.push(() => { stop(); cancelAnimationFrame(rraf); });
  }

  // ---------------------------------------------------------------- the portrait: a past frame shows through for under a second
  const me = document.querySelector('[data-me]');
  const fx = me?.querySelector('.me-fx');
  let glimpse = null; // (index) => Promise, set once the frames are loaded
  let meVisible = false;
  if (me && fx && !still) {
    const frames = JSON.parse(me.dataset.frames || '[]');
    const now = me.querySelector('.me-now');
    const ctx = fx.getContext('2d');
    const imgs = [];
    let raf = 0;
    const small = window.matchMedia('(max-width: 767px)').matches; // 116px wide there: a 248px frame is plenty
    const load = () => frames.forEach((f, i) => { const im = new Image(); im.decoding = 'async'; im.src = small ? f.small : f.src; imgs[i] = im; });
    // fetch the past only once the present has painted
    if ('requestIdleCallback' in window) { const id = requestIdleCallback(load, { timeout: 1500 }); off.push(() => cancelIdleCallback(id)); }
    else later(load, 600);

    const size = () => {
      const r = me.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
      return { w, h, dpr };
    };
    // a small seeded generator, so a tear is the same shape for the whole 50ms it is held
    const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    // one frame: `base` fills the figure, then bands of `other` sit on it, slipped sideways
    const draw = (base, other, bands, seed, s) => {
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.drawImage(base, 0, 0, s.w, s.h);
      if (!bands) return;
      const r = rng(seed);
      for (let i = 0; i < bands; i++) {
        const bh = Math.round((0.03 + r() * 0.13) * s.h);
        const y = Math.round(r() * (s.h - bh));
        const dx = Math.round((r() - 0.5) * 0.09 * s.w);
        const sy = (y / s.h) * other.naturalHeight, sh = (bh / s.h) * other.naturalHeight;
        ctx.clearRect(0, y, s.w, bh);
        ctx.drawImage(other, 0, sy, other.naturalWidth, sh, dx, y, s.w, bh);
      }
    };

    const IN = 170, HOLD = 640, OUT = 150;
    glimpse = (i) => new Promise((done) => {
      const past = imgs[i];
      if (!past || !past.complete || !past.naturalWidth || !now.complete || !now.naturalWidth) { done(false); return; }
      const s = size();
      const stamp = me.querySelector(`[data-stamp="${frames[i].id}"]`);
      const t0 = performance.now();
      let lastStep = -1;
      me.classList.add('is-live');
      const tick = (t) => {
        const e = t - t0;
        const step = Math.floor(e / 50); // tears change 20 times a second, not 60: a stepped slip, not a wobble
        if (step !== lastStep) {
          lastStep = step;
          if (e < IN) draw(now, past, 3 + step, 11 + step * 7 + i, s);
          else if (e < IN + HOLD) draw(past, now, e < IN + 100 ? 2 : 0, 5 + step + i, s);
          else if (e < IN + HOLD + OUT) draw(now, past, 3, 23 + step * 5 + i, s);
          stamp?.classList.toggle('is-on', e >= IN && e < IN + HOLD);
        }
        if (e < IN + HOLD + OUT) { raf = requestAnimationFrame(tick); return; }
        ctx.clearRect(0, 0, s.w, s.h);
        me.classList.remove('is-live');
        stamp?.classList.remove('is-on');
        done(true);
      };
      raf = requestAnimationFrame(tick);
    });
    off.push(() => {
      cancelAnimationFrame(raf);
      me.classList.remove('is-live');
      me.querySelectorAll('.me-stamp.is-on').forEach((n) => n.classList.remove('is-on'));
    });
    if ('IntersectionObserver' in window) {
      // a frame only plays while the whole portrait is on screen
      const o = new IntersectionObserver((e) => { meVisible = e[0].isIntersecting; }, { threshold: 0.92 });
      o.observe(me);
      off.push(() => o.disconnect());
    } else meVisible = true;
  }

  // ---------------------------------------------------------------- one frame on the first scroll, then only on request
  if (!still && me && glimpse) {
    let busy = false, frame = 0;
    const play = () => {
      if (busy || document.hidden) return;
      busy = true;
      glimpse(frame % 3).then((ok) => { if (ok) frame++; busy = false; });
    };
    // the first one answers the reader's first scroll, so it never lands while the hero is being read.
    // On phones nothing plays by itself, and nothing plays by itself on a return from a room.
    if (!back && !window.matchMedia('(max-width: 767px)').matches) {
      const first = () => { window.removeEventListener('scroll', first); if (meVisible) play(); };
      window.addEventListener('scroll', first, { passive: true });
      off.push(() => window.removeEventListener('scroll', first));
    }
    // the portrait answers a mouse or a tap; its caption is the keyboard and touch control
    on(me, 'pointerenter', (e) => { if (e.pointerType === 'mouse') play(); });
    on(me, 'click', play);
    const btn = document.querySelector('[data-me-btn]');
    if (btn) {
      btn.disabled = false;
      on(btn, 'focus', () => { if (btn.matches(':focus-visible')) play(); });
      on(btn, 'click', play);
      off.push(() => { btn.disabled = true; });
    }
  }

  // ---------------------------------------------------------------- then and now
  // The strip is a real slider (arrow keys, Home and End), follows a mouse, jumps to a tap, drags by its grip
  // (touch too), and runs down-to-up once on entry so a reader sees that it moves. It rests at the top, on the
  // old header with its two competing buttons.
  const then = document.querySelector('[data-then] .then-frame');
  const range = then?.querySelector('[data-then-range]');
  const grip = then?.querySelector('[data-then-grip]');
  if (then && range) {
    // the strip is 2 × --hb tall; it never leaves the frame
    const HB = parseFloat(getComputedStyle(then).getPropertyValue('--hb')) || 14;
    const MIN = HB, MAX = 100 - HB, REST = MIN;
    range.min = String(MIN); range.max = String(MAX);
    let run = 0;
    const set = (y, sync = true) => {
      const v = Math.min(MAX, Math.max(MIN, y));
      then.style.setProperty('--y', `${v.toFixed(1)}%`);
      if (sync) range.value = String(Math.round(100 - v));
      range.setAttribute('aria-valuetext', `March 2024 strip ${Math.round(v)}% down the page`);
    };
    const stopRun = () => { cancelAnimationFrame(run); run = 0; then.classList.remove('is-hint'); };
    const place = (e) => {
      stopRun();
      const r = then.getBoundingClientRect();
      set(((e.clientY - r.top) / r.height) * 100);
    };
    set(REST);
    on(then, 'pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) place(e); });
    on(then, 'click', place);
    on(range, 'input', () => { stopRun(); set(100 - Number(range.value), false); });
    // Home is the top of the page (the old header), End the bottom, whatever the range's own direction
    on(range, 'keydown', (e) => {
      if (e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      stopRun();
      set(e.key === 'Home' ? MIN : MAX);
    });
    if (grip) {
      // dragging the grip: the pointer is captured, so a finger can leave the grip and the page does not scroll
      let drag = false;
      on(grip, 'pointerdown', (e) => { drag = true; grip.setPointerCapture?.(e.pointerId); e.preventDefault(); place(e); });
      on(grip, 'pointermove', (e) => { if (drag) place(e); });
      const end = (e) => { drag = false; grip.releasePointerCapture?.(e.pointerId); };
      on(grip, 'pointerup', end);
      on(grip, 'pointercancel', end);
      on(grip, 'click', (e) => e.stopPropagation());
    }
    if (!settled) {
      inView([then], () => {
        const FROM = 70, MS = 1500, t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / MS);
          set(FROM + (REST - FROM) * ease(k));
          if (k < 1) { run = requestAnimationFrame(tick); return; }
          run = 0;
          then.classList.add('is-hint');
          later(() => then.classList.remove('is-hint'), 2400);
        };
        set(FROM);
        run = requestAnimationFrame(tick);
      }, { threshold: 0.55 });
      off.push(stopRun);
    }
  }

  // ---------------------------------------------------------------- the doors, exactly as on /lab/r3/
  const rows = [...document.querySelectorAll('.pd')];
  rows.forEach((row) => {
    const a = row.querySelector('a[data-door]');
    if (a) on(a, 'click', () => { try { sessionStorage.setItem(SEEN, '1'); } catch (e) { /* storage blocked */ } });
  });
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  rows.forEach((row) => {
    const g = row.querySelector('.glimpse');
    const link = row.querySelector('a[data-door]');
    if (g && link) on(g, 'click', () => link.click());
  });
  if (!still && fine) {
    rows.forEach((row) => {
      const art = row.querySelector('.glimpse-art');
      if (!art) return;
      on(row, 'pointermove', (e) => {
        const r = row.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        art.style.setProperty('--gx', `${(-nx * 14).toFixed(1)}px`);
        art.style.setProperty('--gy', `${(-ny * 10).toFixed(1)}px`);
      });
      on(row, 'pointerleave', () => { art.style.setProperty('--gx', '0px'); art.style.setProperty('--gy', '0px'); });
    });
  }
  // on touch there is no hover: a window opens while it is in the middle of the screen
  const quiet = new WeakSet();
  if (!fine && 'IntersectionObserver' in window) {
    const dio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (quiet.has(e.target)) {
          if (!e.isIntersecting) quiet.delete(e.target);
          e.target.classList.remove('is-open');
          return;
        }
        e.target.classList.toggle('is-open', e.isIntersecting);
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    rows.forEach((r) => dio.observe(r));
    off.push(() => dio.disconnect());
  }
  let hold = 0;
  on(document, 'r3:door-closing', (e) => {
    const row = e.target.closest?.('.pd');
    if (!row) return;
    quiet.add(row);
    // the chrome refills the window itself; the row only has to stay in its resting, tinted look
    row.classList.remove('is-open');
    if (fine) {
      row.classList.add('is-still');
      let x0 = null, y0 = null;
      const wake = () => { row.classList.remove('is-still'); row.removeEventListener('pointermove', move); row.removeEventListener('pointerleave', wake); };
      const move = (ev) => {
        if (x0 === null) { x0 = ev.clientX; y0 = ev.clientY; return; }
        if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 8) wake();
      };
      row.addEventListener('pointermove', move);
      row.addEventListener('pointerleave', wake);
    }
  });
  off.push(() => clearTimeout(hold));

  // ---------------------------------------------------------------- the form: inline errors, then a normal submit to Netlify
  const form = document.querySelector('form[name="contact"]');
  if (form) {
    on(form, 'submit', (ev) => {
      ev.preventDefault();
      form.querySelectorAll('.cf-error').forEach((n) => n.remove());
      form.querySelectorAll('[aria-invalid]').forEach((n) => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
      const fail = (input, msg) => {
        const p = document.createElement('p');
        p.className = 'cf-error';
        p.id = `${input.id}-error`;
        p.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', p.id);
        input.insertAdjacentElement('afterend', p);
      };
      const name = form.querySelector('#cf-name');
      const email = form.querySelector('#cf-email');
      const message = form.querySelector('#cf-message');
      if (!name.value.trim()) fail(name, 'Add your name.');
      if (!email.value.trim()) fail(email, 'Add your email address so I can reply.');
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) fail(email, 'That email address looks incomplete.');
      if (message.value.trim().length < 2) fail(message, 'Write a short message.');
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) { first.focus(); return; }
      form.submit();
    });
  }

  return () => off.forEach((f) => f());
});
