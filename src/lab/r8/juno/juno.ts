// Interactions for juno round 8. Everything here is an enhancement: the page reads complete without it.
const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 60rem)');
const $ = <T extends HTMLElement>(s: string, p: ParentNode = document) => p.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string, p: ParentNode = document) => [...p.querySelectorAll<T>(s)];

// ---------------------------------------------------------------- day and night
const lake = $('[data-lake]');
const sun = $('[data-sun]');
const switcher = $('[data-switch]');
let t = root.dataset.side === 'night' ? 1 : 0;
let raf = 0;

function setT(v: number) {
  t = Math.min(1, Math.max(0, v));
  // set on the lake, not the root: only the lake reads it, so the rest of the page is not restyled every frame
  lake?.style.setProperty('--t', t.toFixed(3));
  if (sun) {
    const h = Math.round((1 - t) * 100);
    sun.setAttribute('aria-valuenow', String(h));
    sun.setAttribute('aria-valuetext', h > 60 ? 'Day: the day job' : h > 8 ? 'Sunset' : 'Night: side projects');
  }
}
function glide(to: number, ms: number, done?: () => void) {
  cancelAnimationFrame(raf);
  if (reduced() || ms <= 0) { setT(to); done?.(); return; }
  const from = t, t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms);
    setT(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) raf = requestAnimationFrame(step); else done?.();
  };
  raf = requestAnimationFrame(step);
}
function applySide(side: 'day' | 'night') {
  root.dataset.side = side;
  const url = new URL(location.href);
  if (side === 'night') url.searchParams.set('side', 'night'); else url.searchParams.delete('side');
  url.hash = '';
  history.replaceState(null, '', url);
  $('meta[name="theme-color"]')?.setAttribute('content', side === 'night' ? '#071a33' : '#ffffff');
  layoutLake();
  layoutNotes();
}
function turn(side: 'day' | 'night') {
  if (root.dataset.side === side) { glide(side === 'night' ? 1 : 0, 250); return; }
  const top = lake ? lake.getBoundingClientRect().top + scrollY : 0;
  const swap = () => {
    applySide(side);
    setT(side === 'night' ? 1 : 0);
    // keep the lake where it was on screen if the visitor is at the top, otherwise go to the top of the new side
    if (scrollY > top) scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduced()) { swap(); return; }
  const r = sun?.getBoundingClientRect();
  const lr = lake?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth * 0.7;
  const y = lr ? lr.top + lr.height * 0.42 : innerHeight * 0.7;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = doc.startViewTransition(swap);
  vt.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.3,.1,.2,1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}
function lower() { glide(1, 1100, () => turn('night')); }
function raise() { turn('day'); requestAnimationFrame(() => { setT(1); glide(0, 1100); }); }

switcher?.addEventListener('click', () => (root.dataset.side === 'night' ? raise() : lower()));

if (sun && lake) {
  let startY = 0, startT = 0, travel = 100, dragging = false;
  sun.addEventListener('pointerdown', (e) => {
    dragging = true; startY = e.clientY; startT = t;
    const sky = $('.lake-sky', lake);
    travel = Math.max(60, (sky?.clientHeight ?? 120) * 0.86);
    sun.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf);
  });
  sun.addEventListener('pointermove', (e) => { if (dragging) setT(startT + (e.clientY - startY) / travel); });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (t > 0.6) glide(1, 350, () => turn('night')); else glide(0, 450);
  };
  sun.addEventListener('pointerup', end);
  sun.addEventListener('pointercancel', end);
  sun.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowLeft') { e.preventDefault(); if (t + 0.2 >= 0.99) lower(); else glide(t + 0.2, 200); }
    else if (k === 'ArrowUp' || k === 'ArrowRight') { e.preventDefault(); glide(t - 0.2, 200); }
    else if (k === 'End' || k === 'Enter' || k === ' ') { e.preventDefault(); lower(); }
    else if (k === 'Home') { e.preventDefault(); glide(0, 300); }
  });
}

// Place the hill line and the waterline over the photograph, whatever the crop.
function layoutLake() {
  if (!lake) return;
  const bw = lake.clientWidth, bh = lake.clientHeight;
  if (!bw || !bh) return;
  const IW = 3000, IH = 1550;
  const s = Math.max(bw / IW, bh / IH);
  const iw = IW * s, ih = IH * s;
  const sunX = parseFloat(getComputedStyle(lake).getPropertyValue('--sun-x')) / 100 || 0.7;
  const ix = ((iw - bw) / 2 + sunX * bw) / iw; // where the sun sits across the photograph
  const hillAt = 0.345 + 0.06 * ix;            // top of the hill there, as a share of the photograph's height
  const waterAt = 0.541 + 0.025 * ((iw - bw) / 2 + 0.5 * bw) / iw;
  let py = 0.3;
  if (ih > bh + 1) py = Math.min(1, Math.max(0, (hillAt * ih - 0.42 * bh) / (ih - bh)));
  const off = (ih - bh) * py;
  lake.style.setProperty('--py', `${(py * 100).toFixed(1)}%`);
  lake.style.setProperty('--hill', `${(hillAt * ih - off + 6).toFixed(0)}px`);
  lake.style.setProperty('--water', `${(waterAt * ih - off + 4).toFixed(0)}px`);
}
layoutLake();
addEventListener('resize', layoutLake);

// Night links elsewhere on the page (a shared #running link, the lights) keep working.
addEventListener('hashchange', () => {
  if (/^#(stops|running|server|mac|platform|phone|sites)$/.test(location.hash) && root.dataset.side !== 'night') {
    root.dataset.side = 'night'; setT(1); layoutLake();
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
});

// ---------------------------------------------------------------- pen notes
const pens = $$('.pen[data-note]');
function noteOf(pen: HTMLElement) { return document.getElementById(pen.dataset.note!); }
function placeNotes() {
  // phone: a note sits right under the paragraph that holds its phrase. Desktop: in the margin.
  for (const pen of pens) {
    const note = noteOf(pen); if (!note) continue;
    const noted = pen.closest('.noted')!;
    const margin = $('.noted-margin', noted)!;
    const para = pen.closest('p')!;
    if (wide.matches) { if (note.parentElement !== margin) margin.append(note); }
    else if (note.previousElementSibling !== para && !(note.previousElementSibling?.classList.contains('note') && note.parentElement === para.parentElement)) {
      // keep notes of one paragraph in phrase order
      let after: Element = para;
      while (after.nextElementSibling?.classList.contains('note')) after = after.nextElementSibling;
      after.after(note);
    }
  }
}
function layoutNotes() {
  if (!wide.matches) { $$('.noted-margin').forEach((m) => (m.style.minHeight = '')); $$('.note').forEach((n) => (n.style.top = '')); return; }
  for (const noted of $$('.noted')) {
    const margin = $('.noted-margin', noted)!;
    const base = margin.getBoundingClientRect().top;
    let floor = 0;
    const open = $$('.pen[aria-expanded="true"]', noted)
      .map((pen) => ({ pen, note: noteOf(pen)! }))
      .filter((o) => o.note && o.pen.getClientRects().length)
      .sort((a, b) => a.pen.getBoundingClientRect().top - b.pen.getBoundingClientRect().top);
    for (const { pen, note } of open) {
      const want = pen.getClientRects()[0].top - base - 6;
      const top = Math.max(want, floor);
      note.style.top = `${top}px`;
      floor = top + note.offsetHeight + 18;
    }
    margin.style.minHeight = `${floor}px`;
  }
}
function toggleNote(pen: HTMLElement, open?: boolean) {
  const note = noteOf(pen); if (!note) return;
  const next = open ?? pen.getAttribute('aria-expanded') !== 'true';
  pen.setAttribute('aria-expanded', String(next));
  note.hidden = !next;
  note.classList.toggle('writing', next);
  layoutNotes();
}
for (const pen of pens) {
  const note = noteOf(pen);
  pen.setAttribute('aria-controls', pen.dataset.note!);
  pen.setAttribute('aria-expanded', String(!!note && !note.hidden));
  pen.addEventListener('click', () => toggleNote(pen));
  pen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleNote(pen); }
    else if (e.key === 'Escape' && pen.getAttribute('aria-expanded') === 'true') toggleNote(pen, false);
  });
}
placeNotes(); layoutNotes();
wide.addEventListener('change', () => { placeNotes(); layoutNotes(); });
addEventListener('resize', layoutNotes);
document.fonts?.ready.then(layoutNotes);

// ---------------------------------------------------------------- marked-up captures
const shots = $$('[data-shot]');
function strokeScale(shot: HTMLElement) {
  for (const plane of $$('.shot-plane', shot)) {
    const w = plane.getBoundingClientRect().width;
    if (w) plane.style.setProperty('--k', (1440 / w).toFixed(3));
  }
}
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { strokeScale(e.target as HTMLElement); e.target.classList.add('seen'); seen.unobserve(e.target); }
}, { threshold: 0.45 });
for (const shot of shots) {
  strokeScale(shot);
  seen.observe(shot);
  for (const b of $$('[data-show]', shot)) {
    b.addEventListener('click', () => {
      const key = b.dataset.show;
      for (const o of $$('[data-show]', shot)) o.setAttribute('aria-pressed', String(o === b));
      for (const p of $$('.shot-plane', shot)) p.toggleAttribute('data-on', p.dataset.plane === key);
      // let the pen draw the marks of the plane that just came up
      shot.classList.remove('seen'); void shot.offsetWidth; shot.classList.add('seen');
    });
  }
}
addEventListener('resize', () => shots.forEach(strokeScale));

// ---------------------------------------------------------------- the guided demo
const player = $('[data-player]');
if (player) {
  const planes = $$('.player-plane', player);
  const caps = $$('[data-cap]', player);
  const endCard = $('[data-end]', player)!;
  const back = $<HTMLButtonElement>('[data-back]', player)!;
  const next = $<HTMLButtonElement>('[data-next]', player)!;
  const labels = planes.map((p) => $('.player-go .vh', p)!.textContent ?? 'Next');
  let at = 0;
  const show = (i: number, focus = false) => {
    at = Math.min(planes.length, Math.max(0, i));
    const ended = at === planes.length;
    planes.forEach((p, k) => {
      const on = k === at || (ended && k === planes.length - 1);
      p.toggleAttribute('data-on', on);
      $('.player-go', p)!.tabIndex = k === at ? 0 : -1;
    });
    endCard.hidden = !ended;
    caps.forEach((c) => (c.hidden = c.dataset.cap !== (ended ? 'end' : String(at))));
    back.disabled = at === 0;
    next.textContent = ended ? 'Play it again' : labels[at];
    if (focus) (ended ? $('a', endCard) : $<HTMLElement>('.player-go', planes[at]))?.focus({ preventScroll: true });
  };
  planes.forEach((p, k) => $('.player-go', p)!.addEventListener('click', () => show(k + 1, true)));
  next.addEventListener('click', () => show(at === planes.length ? 0 : at + 1));
  back.addEventListener('click', () => show(at - 1));
  show(0);
}

// ---------------------------------------------------------------- one fix, 19 demos
const fix = $('[data-fix]');
if (fix) {
  const go = $<HTMLButtonElement>('[data-fix-go]', fix)!;
  const say = $('[data-fix-say]', fix)!;
  go.addEventListener('click', () => {
    fix.classList.remove('done'); say.textContent = ''; void fix.offsetWidth;
    fix.classList.add('done');
    setTimeout(() => { say.textContent = 'fixed in all 19'; go.textContent = 'Ship another'; }, reduced() ? 0 : 19 * 55 + 300);
  });
}

// ---------------------------------------------------------------- the site map
const map = $('[data-map]');
if (map) {
  const groups = $$('[data-group]', map);
  const panels = $$('[data-panel]', map);
  for (const g of groups) {
    g.addEventListener('click', () => {
      groups.forEach((o) => o.setAttribute('aria-pressed', String(o === g)));
      panels.forEach((p) => (p.hidden = p.dataset.panel !== g.dataset.group));
      // on a phone the capture can be below the fold: bring it into view so the press has a visible result
      const shown = panels.find((p) => !p.hidden);
      if (shown && !wide.matches) { const r = shown.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) shown.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
    });
  }
  const range = $<HTMLInputElement>('[data-relaunch]', map);
  const out = $('[data-relaunch-out]', map);
  const marks = $$<HTMLElement>('.map-marks i', map);
  const total = marks.length;
  let lit = Number(range?.min ?? 33);
  const paint = () => {
    const n = Number(range!.value);
    const lo = Math.min(lit, n), hi = Math.max(lit, n);
    for (let i = lo; i < hi; i++) marks[i]?.classList.toggle('new', i < n);
    lit = n;
    out!.textContent = n >= total ? 'All' : String(n);
    range!.setAttribute('aria-valuetext', n >= total ? `All of about ${total} pages` : `${n} of about ${total} pages`);
  };
  range?.addEventListener('input', paint);
}

// ---------------------------------------------------------------- night: follow one question
const flow = $('[data-flow]');
if (flow) {
  const nodes = $$('.flow-row li', flow);
  const lines = $$('.flow-lines li', flow).map((l) => l.textContent ?? '');
  const say = $('[data-flow-say]', flow)!;
  const go = $<HTMLButtonElement>('[data-flow-go]', flow)!;
  let timer = 0;
  go.addEventListener('click', () => {
    clearTimeout(timer);
    let i = 0;
    const step = () => {
      nodes.forEach((n, k) => n.toggleAttribute('data-on', k === i));
      say.textContent = lines[i];
      if (i < nodes.length - 1) { i++; timer = window.setTimeout(step, reduced() ? 1400 : 1500); }
      else go.textContent = 'Follow it again';
    };
    step();
  });
}

// ---------------------------------------------------------------- night: 53 tokens a second
const speed = $('[data-speed]');
if (speed) {
  const out = $('[data-speed-out]', speed)!;
  const full = out.textContent!.trim();
  // roughly four characters to a token
  const tokens = full.match(/\s*\S{1,4}/g) ?? [full];
  const go = $<HTMLButtonElement>('[data-speed-go]', speed)!;
  let run = 0;
  go.addEventListener('click', () => {
    const mine = ++run;
    const t0 = performance.now();
    out.textContent = '';
    const tick = (now: number) => {
      if (mine !== run) return;
      const n = Math.min(tokens.length, Math.floor(((now - t0) / 1000) * 53));
      out.textContent = tokens.slice(0, n).join('');
      if (n < tokens.length) requestAnimationFrame(tick);
      else go.textContent = `Play it again (${tokens.length} tokens, ${((now - t0) / 1000).toFixed(1)} s)`;
    };
    requestAnimationFrame(tick);
  });
}

// ---------------------------------------------------------------- night: hold to dictate
const dictate = $('[data-dictate]');
if (dictate) {
  const out = $('[data-dictate-out]', dictate)!;
  const go = $<HTMLButtonElement>('[data-dictate-go]', dictate)!;
  const label = $('[data-dictate-label]', dictate)!;
  const words = 'I hold one key, say what I mean, and the words land wherever the cursor is. Nothing leaves the laptop.'.split(' ');
  let n = 0, timer = 0, held = false, pressedAt = 0;
  const render = (live: boolean) => {
    out.textContent = words.slice(0, n).join(' ');
    if (live) { const c = document.createElement('span'); c.className = 'caret'; out.append(c); }
  };
  const stop = () => {
    if (!held) return;
    held = false; clearInterval(timer);
    go.classList.remove('on');
    render(false);
    label.textContent = n >= words.length ? 'Hold to dictate again' : 'Hold to go on';
  };
  const start = () => {
    if (held) return;
    held = true; pressedAt = performance.now();
    if (n >= words.length) n = 0;
    go.classList.add('on'); label.textContent = 'Listening. Let go to stop';
    render(true);
    timer = window.setInterval(() => {
      n++; render(true);
      if (n >= words.length) stop();
    }, 190);
  };
  go.addEventListener('pointerdown', (e) => { go.setPointerCapture(e.pointerId); start(); });
  go.addEventListener('pointerup', () => {
    // a quick tap (or a click from assistive tech) plays a short burst instead of nothing
    if (performance.now() - pressedAt < 250) setTimeout(stop, 1300); else stop();
  });
  go.addEventListener('pointercancel', stop);
  go.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  go.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } });
  go.addEventListener('blur', stop);
  go.addEventListener('contextmenu', (e) => e.preventDefault());
  // a click with no pointer or key behind it (voice control, switch access)
  go.addEventListener('click', (e) => { if (e.detail === 0 && !held) { start(); setTimeout(stop, 1500); } });
}
