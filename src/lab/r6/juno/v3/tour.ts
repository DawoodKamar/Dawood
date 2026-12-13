// A guided tour of the page, built the way he builds product tours: one small system, any number of stops.
// A stop is any element with data-stop (its order) and data-say (its caption). The page reads fine without it.

type Rect = { x: number; y: number; w: number; h: number };

export function startTour() {
  const lens = document.querySelector<HTMLElement>('[data-lens]');
  const cap = document.querySelector<HTMLElement>('[data-cap]');
  if (!lens || !cap) return;

  const say = cap.querySelector<HTMLElement>('[data-cap-say]')!;
  const count = cap.querySelector<HTMLElement>('[data-cap-count]')!;
  const back = cap.querySelector<HTMLButtonElement>('[data-cap-back]')!;
  const next = cap.querySelector<HTMLButtonElement>('[data-cap-next]')!;
  const end = cap.querySelector<HTMLButtonElement>('[data-cap-end]')!;

  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')].sort(
    (a, b) => Number(a.dataset.stop) - Number(b.dataset.stop),
  );
  if (!stops.length) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 47.99rem)');
  const PAD = 8;

  let at = -1;
  let raf = 0;
  let opener: HTMLElement | null = null;
  let cur: Rect | null = null;
  let capY: number | null = null;

  // a stop inside a capture never reaches past the capture's own frame
  const rectOf = (el: HTMLElement): Rect => {
    const r = el.getBoundingClientRect();
    let l = r.left, t = r.top, rt = r.right, b = r.bottom;
    const f = el.closest<HTMLElement>('[data-zoom-frame]')?.getBoundingClientRect();
    if (f) {
      l = Math.max(l, f.left + PAD);
      t = Math.max(t, f.top + PAD);
      rt = Math.min(rt, f.right - PAD);
      b = Math.min(b, f.bottom - PAD);
    }
    return { x: l - PAD, y: t - PAD, w: rt - l + PAD * 2, h: b - t + PAD * 2 };
  };

  // enlarge the capture around the active stop, and let every other capture settle back
  const zoomers = [...document.querySelectorAll<HTMLElement>('[data-zoomer]')];
  const zoomTo = (el: HTMLElement | null) => {
    const mine = el?.closest<HTMLElement>('[data-zoomer]') ?? null;
    for (const z of zoomers) if (z !== mine) z.style.setProperty('--z', '1');
    if (!el || !mine || !el.dataset.zoom) return;
    const [phone, desk] = el.dataset.zoom.split(' ').map(Number);
    const st = getComputedStyle(el);
    const num = (n: string) => parseFloat(st.getPropertyValue(n)) || 0;
    mine.style.setProperty('--ox', `${num('--x') + num('--w') / 2}%`);
    mine.style.setProperty('--oy', `${num('--y') + num('--h') / 2}%`);
    mine.style.setProperty('--z', String(narrow.matches ? phone : desk));
  };

  // the lens follows its stop every frame, so it stays true while the page scrolls under it
  const frame = () => {
    const el = stops[at];
    if (!el) return;
    const want = rectOf(el);
    const k = calm.matches || !cur ? 1 : 0.2;
    cur = cur
      ? { x: cur.x + (want.x - cur.x) * k, y: cur.y + (want.y - cur.y) * k, w: cur.w + (want.w - cur.w) * k, h: cur.h + (want.h - cur.h) * k }
      : want;
    lens.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
    lens.style.width = `${cur.w}px`;
    lens.style.height = `${cur.h}px`;

    if (narrow.matches) {
      cap.style.transform = '';
    } else {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const cw = cap.offsetWidth;
      const ch = cap.offsetHeight;
      const below = cur.y + cur.h + 14;
      const above = cur.y - ch - 14;
      let y = below + ch <= vh - 12 ? below : above >= 12 ? above : vh - ch - 16;
      y = Math.max(12, Math.min(y, vh - ch - 12));
      const x = Math.max(16, Math.min(cur.x, vw - cw - 16));
      capY = capY === null || calm.matches ? y : capY + (y - capY) * 0.2;
      cap.style.transform = `translate3d(${x}px, ${capY}px, 0)`;
    }
    raf = requestAnimationFrame(frame);
  };

  const show = (i: number) => {
    at = i;
    const el = stops[i];
    const last = i === stops.length - 1;
    say.textContent = el.dataset.say ?? '';
    count.textContent = `${i + 1} of ${stops.length}`;
    back.disabled = i === 0;
    next.textContent = last ? (el.dataset.last ?? 'Finish') : 'Next';
    for (const s of stops) s.classList.toggle('is-stop', s === el);
    zoomTo(el);

    // bring the stop to where the caption won't cover it
    const r = el.getBoundingClientRect();
    const room = narrow.matches ? window.innerHeight - cap.offsetHeight - 24 : window.innerHeight;
    const top = window.scrollY + r.top - Math.max(72, (room - r.height) / 2);
    window.scrollTo({ top: Math.max(0, top), behavior: calm.matches ? 'auto' : 'smooth' });
  };

  const open = (i: number, from: HTMLElement | null) => {
    opener = from;
    lens.hidden = false;
    cap.hidden = false;
    document.documentElement.classList.add('is-touring');
    // the lens leaves from whatever opened it
    const o = from?.getBoundingClientRect();
    cur = o && !calm.matches ? { x: o.left, y: o.top, w: o.width, h: o.height } : null;
    capY = null;
    show(i);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => {
      lens.classList.add('is-in');
      cap.classList.add('is-in');
    });
    next.focus({ preventScroll: true });
  };

  const close = (focusBack = true) => {
    if (at < 0) return;
    at = -1;
    cancelAnimationFrame(raf);
    lens.classList.remove('is-in');
    cap.classList.remove('is-in');
    document.documentElement.classList.remove('is-touring');
    for (const s of stops) s.classList.remove('is-stop');
    zoomTo(null);
    const done = () => {
      if (at >= 0) return;
      lens.hidden = true;
      cap.hidden = true;
    };
    if (calm.matches) done();
    else setTimeout(done, 260);
    if (focusBack) opener?.focus({ preventScroll: true });
  };

  next.addEventListener('click', () => {
    if (at < stops.length - 1) return show(at + 1);
    // the last stop hands over to whatever it names: here, the first field of the form
    const hand = stops[at].dataset.hand ? document.querySelector<HTMLElement>(stops[at].dataset.hand!) : null;
    close(!hand);
    hand?.focus();
  });
  back.addEventListener('click', () => at > 0 && show(at - 1));
  end.addEventListener('click', () => close());

  document.addEventListener('keydown', (e) => {
    if (at < 0) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') next.click();
    else if (e.key === 'ArrowLeft') back.click();
  });
  // a press anywhere outside the caption ends the tour and still lands where it was aimed
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (at < 0 || cap.contains(e.target as Node)) return;
      if ((e.target as HTMLElement).closest?.('[data-tour-from]')) return;
      close(false);
    },
    true,
  );

  for (const b of document.querySelectorAll<HTMLElement>('[data-tour-from]')) {
    b.addEventListener('click', () => {
      const n = Number(b.dataset.tourFrom || 1);
      const i = Math.max(0, stops.findIndex((s) => Number(s.dataset.stop) === n));
      open(i, b);
    });
  }
}
