// Front page behaviour for the "builder" sketch. No animation library and no WebGL: the stream panel, the reveals,
// the door rows (the same behaviour as on /lab/r3/) and the form.
import { onPage, reduced, navigationType } from '../shared/chrome.js';
import { mountStream } from './stream.js';

const HOME = '/lab/r3/front/whiskey/';

onPage('front-whiskey', () => {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };
  const rm = reduced();

  // The shared bar points at /lab/r3/. While this is a sketch, its section links stay on this page.
  // (Only the links are re-pointed here; the shared chrome itself is untouched.)
  document.querySelectorAll('.r3-bar a, .r3-panel a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const m = /^\/lab\/r3\/(#(work|path|method|contact))?$/.exec(href);
    if (m) a.setAttribute('href', m[1] ? m[1] : HOME);
  });
  // in-page links glide; with reduced motion they jump
  on(document, 'click', (e) => {
    const a = e.target instanceof Element && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    const y = t.id === 'main' ? 0 : t.getBoundingClientRect().top + window.scrollY - (t.id === 'method' ? 120 : 8);
    window.scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', t.id === 'main' ? location.pathname : `#${t.id}`);
    if (t.id !== 'main') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });

  // the stream: it plays on a fresh load, and stays finished when the visitor comes back with Back
  const panel = document.getElementById('stream');
  if (panel) off.push(mountStream(panel, { reduced: rm, play: navigationType() !== 'traverse' && window.scrollY < 200 }));

  // reveals: once, a little before a block comes into view. Anything already on screen (or scrolled past)
  // shows at load, so nothing waits on an observer that missed its moment.
  const pending = new Set(document.querySelectorAll('.wk [data-in]'));
  const show = (el) => { el.classList.add('is-in'); pending.delete(el); };
  if (rm) {
    pending.forEach(show);
  } else {
    let raf = 0;
    const check = () => {
      raf = 0;
      const H = window.innerHeight;
      pending.forEach((el) => {
        const r = el.getBoundingClientRect();
        // a window opens once its picture has arrived, never onto an empty frame
        if (el.classList.contains('glimpse')) { const im = el.querySelector('img'); if (im && !im.complete) return; }
        const edge = el.classList.contains('glimpse') ? r.top + r.height * (window.innerWidth < 900 ? 0.25 : 0.4) : r.top;
        if (edge < H * 1.02) show(el);
      });
      if (!pending.size) stop();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    const stop = () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    // the door pictures are lazy; fetch them once the page has settled, so the windows never wait on the network
    const warm = setTimeout(() => {
      document.querySelectorAll('.wk .glimpse img').forEach((im) => {
        im.loading = 'eager';
        if (!im.complete) im.addEventListener('load', queue, { once: true });
      });
    }, 1500);
    off.push(() => clearTimeout(warm));
    check();
    const late = [setTimeout(check, 120), setTimeout(check, 700)];
    on(document, 'r3:door-reveal', queue);
    on(document, 'r3:door-closed', queue);
    off.push(() => { stop(); cancelAnimationFrame(raf); late.forEach(clearTimeout); });
  }

  // ---------------------------------------------------------------- the motion system: count and width, tied to the scroll
  // Count: a plate's figure fills as the plate crosses the screen, and its number counts with the squares.
  // Width: a headline rides the typeface's width axis, narrow as it enters, wide once it has arrived; the
  // claim at the top does the reverse as it leaves. One rAF per scroll event, and only what is on screen is touched.
  if (!rm) {
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const out3 = (v) => 1 - (1 - v) ** 3;
    const fmt = (v, dec) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US'));
    const plates = [...document.querySelectorAll('.wk [data-scrub]')].map((el) => ({
      el, p: -1, n: Number(el.dataset.n) || 0,
      counts: [...el.querySelectorAll('[data-count]')].map((c) => ({ c, from: Number(c.dataset.from), to: Number(c.dataset.to), dec: Number(c.dataset.dec) })),
    }));
    const wides = [...document.querySelectorAll('.wk [data-wide]')].map((el) => ({ el, wd: '', claim: el.classList.contains('w-claim') }));
    const apply = (pl, p) => {
      if (p === pl.p) return;
      pl.p = p;
      const e = pl.n ? p : out3(p);
      pl.el.style.setProperty('--p', e.toFixed(4));
      if (pl.n) {
        pl.el.style.setProperty('--k', (clamp(p / 0.85) * pl.n).toFixed(2));
        pl.el.style.setProperty('--end', clamp((p - 0.85) / 0.15).toFixed(3));
      }
      pl.counts.forEach((k) => {
        const q = pl.n ? clamp(p / 0.85) : e;
        k.c.textContent = fmt(k.from + (k.to - k.from) * q, k.dec);
      });
    };
    let sraf = 0;
    const tick = (first) => {
      sraf = 0;
      const H = window.innerHeight;
      wides.forEach((w) => {
        const r = w.el.getBoundingClientRect();
        if (first !== true && (r.bottom < -80 || r.top > H + 80)) return;
        const p = w.claim ? 1 - clamp(window.scrollY / (H * 0.75)) : clamp((H - r.top) / (H * 0.45));
        const wd = `${(75 + 50 * out3(p)).toFixed(1)}%`;
        if (wd !== w.wd) { w.wd = wd; w.el.style.setProperty('--wd', wd); }
      });
      plates.forEach((pl) => {
        const r = pl.el.getBoundingClientRect();
        if (first !== true && (r.bottom < -80 || r.top > H + 80)) return;
        apply(pl, clamp((H * 0.96 - r.top) / (H * 0.46)));
      });
    };
    const sq = () => { if (!sraf) sraf = requestAnimationFrame(tick); };
    window.addEventListener('scroll', sq, { passive: true });
    window.addEventListener('resize', sq);
    tick(true);
    off.push(() => { window.removeEventListener('scroll', sq); window.removeEventListener('resize', sq); cancelAnimationFrame(sraf); });
  }

  // ---------------------------------------------------------------- the door rows, as on /lab/r3/
  const rows = [...document.querySelectorAll('.w-door-row')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // the window is part of the door: a click or tap on it goes through
  rows.forEach((row) => {
    const g = row.querySelector('.glimpse');
    const link = row.querySelector('a[data-door]');
    if (g && link) on(g, 'click', () => link.click());
  });

  // the window follows the pointer a little, like looking through a gap in a door
  if (!rm && fine) {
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

  // touch: a room opens as its row crosses the middle of the screen; a tap enters.
  // A row a door has just closed back into stays in today's light until it has left the middle once.
  const quiet = new WeakSet();
  if (!fine && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (quiet.has(e.target)) {
          if (!e.isIntersecting) quiet.delete(e.target);
          e.target.classList.remove('is-open');
          return;
        }
        e.target.classList.toggle('is-open', e.isIntersecting);
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    rows.forEach((r) => io.observe(r));
    off.push(() => io.disconnect());
  }

  // coming back through a door: the window's picture matches the closing door, then settles to rest
  let hold = 0;
  on(document, 'r3:door-closing', (e) => {
    const row = e.target.closest?.('.w-door-row');
    if (!row) return;
    quiet.add(row);
    row.classList.remove('is-open');
    row.classList.add('is-returning');
    clearTimeout(hold);
    hold = setTimeout(() => row.classList.remove('is-returning'), 900);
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
      form.querySelectorAll('.w-cf-error').forEach((n) => n.remove());
      form.querySelectorAll('[aria-invalid]').forEach((n) => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
      const fail = (input, msg) => {
        const p = document.createElement('p');
        p.className = 'w-cf-error';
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
