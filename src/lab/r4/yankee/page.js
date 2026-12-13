import { onPage, reduced } from '../../r3/shared/chrome.js';
import { createOptics } from './optics.js';

onPage('yankee', () => {
  const controller = new AbortController();
  const { signal } = controller;
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = document.querySelector('[data-portrait]');
  const picture = portrait.querySelector('.picture');
  picture.disabled = false;
  const today = picture.querySelector('.today');
  const costume = picture.querySelector('.costume');
  const chapters = JSON.parse(portrait.dataset.chapters);
  const jobs = new Map();
  const states = new Map();
  let engine, frame = 0, index = 2, turn = 0;
  function renderer() {
    if (engine === undefined) {
      try { engine = createOptics(); } catch { engine = null; }
    }
    return engine;
  }
  function draw(s) {
    if (!s.visible || !s.ready || reduced() || document.hidden || signal.aborted) return;
    if (!s.room) {
      picture.style.setProperty('--x', s.x);
      picture.style.setProperty('--y', s.y);
    }
    if (document.documentElement.classList.contains('no-gl')) return;
    const w = s.width;
    if (!w) return;
    const optics = renderer();
    if (!optics) return;
    try {
      optics.paint(s.canvas, w, s.source, s.room ? s.source : today, s.x, s.y, s.ratio, s.dx, s.dy, s.power);
    } catch {
      // A context or bitmap transfer can become unavailable mid-visit.
      optics.dispose();
      engine = null;
      states.forEach(lens => lens.canvas.hidden = true);
    }
  }
  function update(time) {
    frame = 0;
    if (document.hidden || reduced() || signal.aborted) return;
    for (const [s, target] of jobs) {
      if (!s.visible) { jobs.delete(s); continue; }
      const k = 1 - Math.exp(-Math.max(0, Math.min(65, time - s.last)) / 64);
      s.last = time;
      let live = false;
      for (const [key, val] of Object.entries(target)) {
        if (Math.abs(val - s[key]) < .001) s[key] = val;
        else { s[key] += k * (val - s[key]); live = true; }
      }
      draw(s);
      if (!live) jobs.delete(s);
    }
    schedule();
  }
  function schedule() {
    if (!frame && jobs.size && !document.hidden && !reduced()) frame = requestAnimationFrame(update);
  }
  function aim(s, target) {
    if (!s.visible || reduced()) return;
    if (!jobs.has(s)) s.last = performance.now() - 8;
    jobs.set(s, target);
    schedule();
  }
  const show = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const s = states.get(entry.target);
      s.visible = entry.isIntersecting;
      if (s.visible) draw(s);
      else jobs.delete(s);
    }
  });
  const sizing = new ResizeObserver(entries => {
    for (const entry of entries) {
      const s = states.get(entry.target);
      s.width = entry.contentRect.width;
      if (!s.room) {
        s.ratio = s.width / picture.offsetWidth;
        s.homeX = innerWidth < 768 ? .37 : .34;
        if (!jobs.has(s) && picture.getAttribute('aria-pressed') !== 'true') s.x = s.homeX;
      }
      draw(s);
    }
  });
  for (const node of document.querySelectorAll('.glass')) {
    const room = node.classList.contains('window');
    const homeX = room ? .5 : innerWidth < 768 ? .37 : .34;
    const homeY = room ? Number(node.dataset.subject) : .65;
    const s = {
      room, homeX, homeY, x: homeX, y: homeY, dx: 0, dy: 0, power: 0,
      visible: false, ready: false, source: node.querySelector('img'), canvas: node.querySelector('canvas'), ratio: 1, width: 0
    };
    states.set(node, s);
    show.observe(node);
    sizing.observe(node);
    const ready = room ? [s.source] : [s.source, today];
    const loaded = () => {
      if (!s.ready && ready.every(img => img.naturalWidth)) { s.ready = true; draw(s) }
    };
    for (const img of ready) on(img, 'load', loaded);
    loaded();
    const rest = () => aim(s, { power: 0, x: s.homeX, y: s.homeY, dx: 0, dy: 0 });
    if (room) {
      const link = node.closest('a');
      const target = (dx, dy) => aim(s, { power: 1, dx, dy });
      on(link, 'pointermove', event => {
        if (event.pointerType !== 'mouse' || link.hasAttribute('data-landed')) return;
        const box = node.getBoundingClientRect();
        target(Math.max(-1, Math.min(1, 2 * (event.clientX - box.x) / box.width - 1)), Math.max(-1, Math.min(1, 2 * (event.clientY - box.y) / box.height - 1)));
      });
      on(link, 'focus', () => { if (!link.hasAttribute('data-landed')) target(0, 0) });
      on(link, 'blur', rest);
      on(link, 'pointerleave', rest);
    } else {
      // Desktop follows a deliberate inspection of the photo. Touch keeps
      // vertical scrolling native. The arrow controls also work without motion.
      let held = false, moved = false, anchorX, anchorY;
      const locked = () => picture.getAttribute('aria-pressed') === 'true';
      const look = () => {
        const target = locked() ? { x: .56, y: .22, dx: 0, dy: 0, power: 0 } : { x: s.homeX, y: s.homeY, dx: 0, dy: 0, power: 0 };
        if (reduced()) {
          Object.assign(s, target);
          picture.style.setProperty('--x', s.x);
          picture.style.setProperty('--y', s.y);
        } else aim(s, target);
      };
      on(picture, 'click', e => {
        if (e.detail && moved) return;
        picture.setAttribute('aria-pressed', String(!locked()));
        look();
      });
      const inspect = e => {
        if (reduced() || locked() || (!held && e.pointerType !== 'mouse')) return;
        if (held && Math.hypot(e.clientX - anchorX, e.clientY - anchorY) > 6) moved = true;
        const b = picture.getBoundingClientRect();
        const x = Math.max(s.ratio / 2, Math.min(1 - s.ratio / 2, (e.clientX - b.x) / b.width));
        const y = Math.max(.4 * s.ratio, Math.min(1 - .4 * s.ratio, (e.clientY - b.y) / b.height));
        aim(s, { x, y, dx: (x - .5) * 1.1, dy: (y - .5) * 1.1, power: .6 });
      };
      on(picture, 'pointermove', inspect);
      on(picture, 'pointerleave', () => { if (!held) look() });
      on(picture, 'pointerdown', e => {
        moved = false; anchorX = e.clientX; anchorY = e.clientY;
        if (reduced()) return;
        held = true; picture.setPointerCapture(e.pointerId);
      });
      on(picture, 'lostpointercapture', () => { held = false; look() });
    }
  }
  const hero = states.get(picture.querySelector('.glass'));
  portrait.querySelector('.switches').hidden = false;
  for (const button of portrait.querySelectorAll('[data-turn]')) {
    on(button, 'click', async () => {
      const id = ++turn;
      index = (index + Number(button.dataset.turn) + chapters.length) % chapters.length;
      const chapter = chapters[index];
      const next = new Image();
      next.src = chapter.frame;
      try { await next.decode() } catch { return; }
      if (id !== turn || signal.aborted) return;
      const caption = portrait.querySelector('[data-caption]');
      caption.textContent = chapter.name;
      caption.href = '#row-' + chapter.id;
      portrait.querySelector('[data-date]').textContent = chapter.roomYears;
      costume.src = next.src;
      hero.source = next;
      hero.power = 1;
      hero.dy = -.8;
      draw(hero);
      const locked = picture.getAttribute('aria-pressed') === 'true';
      aim(hero, { x: locked ? .56 : hero.homeX, y: locked ? .22 : hero.homeY, power: 0, dx: 0, dy: 0 });
    });
  }
  on(document, 'visibilitychange', () => {
    if (!document.hidden) { states.forEach(draw); schedule() }
  });
  on(motion, 'change', () => {
    jobs.clear();
    states.forEach(s => {
      s.canvas.hidden = reduced();
      Object.assign(s, { x: s.homeX, y: s.homeY, dx: 0, dy: 0, power: 0 });
      draw(s);
    });
    picture.setAttribute('aria-pressed', 'false');
    picture.style.removeProperty('--x');
    picture.style.removeProperty('--y');
  });
  const message = document.querySelector('textarea[name="message"]');
  const validate = () => message.setCustomValidity(message.value && !message.value.trim() ? 'Write a message.' : '');
  on(message, 'input', validate);
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    show.disconnect();
    sizing.disconnect();
    engine?.dispose();
  };
});
