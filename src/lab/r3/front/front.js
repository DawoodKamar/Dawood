// Front page behaviour. Small on purpose: no WebGL, no animation library.
import { onPage, reduced } from '../shared/chrome.js';

onPage('front', () => {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };

  // reveals: once, a little before a block comes into view. Anything already on screen (or scrolled past)
  // shows at load and after a return, so nothing waits on an observer that missed its moment.
  const pending = new Set(document.querySelectorAll('[data-reveal]'));
  const show = (el) => { el.classList.add('is-in'); pending.delete(el); };
  if (reduced()) {
    pending.forEach(show);
  } else {
    let raf = 0;
    const check = () => {
      raf = 0;
      const H = window.innerHeight;
      pending.forEach((el) => {
        const r = el.getBoundingClientRect();
        // a window opens once a good part of it is on screen (sooner on phones, where windows are tall and scrolling is quick)
        const edge = el.classList.contains('glimpse') ? r.top + r.height * (window.innerWidth < 900 ? 0.25 : 0.55) : r.top;
        if (edge < H * 1.04) show(el);
      });
      if (!pending.size) stop();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    const stop = () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    check();
    const late = [setTimeout(check, 120), setTimeout(check, 700)];
    on(document, 'r3:door-reveal', queue);
    on(document, 'r3:door-closed', queue);
    off.push(() => { stop(); cancelAnimationFrame(raf); late.forEach(clearTimeout); });
  }

  const rows = [...document.querySelectorAll('.srow--door')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // the window is part of the door: a click or tap on it goes through
  rows.forEach((row) => {
    const g = row.querySelector('.glimpse');
    const link = row.querySelector('a[data-door]');
    if (g && link) on(g, 'click', () => link.click());
  });

  // the window follows the pointer a little, like looking through a gap in a door
  if (!reduced() && fine) {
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

  // touch: a room opens as its row crosses the middle of the screen (the tint, the grain and its signature); a tap enters.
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
    const row = e.target.closest?.('.srow--door');
    if (!row) return;
    quiet.add(row);
    row.classList.remove('is-open');
    row.classList.add('is-returning');
    clearTimeout(hold);
    hold = setTimeout(() => row.classList.remove('is-returning'), 900);
    // a mouse still resting on the row doesn't reopen it: the hover look waits until the pointer moves or leaves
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

  // the form: inline errors, then a normal submit to Netlify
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
