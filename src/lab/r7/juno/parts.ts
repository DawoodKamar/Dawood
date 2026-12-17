// Round 7, juno: the behaviour the three versions share. Each page calls what it uses.
// Everything here is an enhancement: without it the lines are all open, the field is still, and there is no tour.

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------ lines that open */
export function setLine(li: HTMLElement, open: boolean) {
  const btn = li.querySelector<HTMLButtonElement>('.ln-say');
  const more = li.querySelector<HTMLElement>('.ln-more');
  if (!btn || !more) return;
  if (btn.getAttribute('aria-expanded') === String(open)) return;
  btn.setAttribute('aria-expanded', String(open));
  li.classList.toggle('is-open', open);
  more.inert = !open;
  li.dispatchEvent(new CustomEvent('line:toggle', { bubbles: true, detail: { id: li.dataset.line, open } }));
}

export function initLines() {
  const lists = [...document.querySelectorAll<HTMLElement>('[data-lines]')];
  for (const list of lists) {
    const items = [...list.querySelectorAll<HTMLElement>(':scope > .ln')];
    for (const li of items) {
      const btn = li.querySelector<HTMLButtonElement>('.ln-say')!;
      const more = li.querySelector<HTMLElement>('.ln-more')!;
      more.inert = true;
      btn.addEventListener('click', () => setLine(li, btn.getAttribute('aria-expanded') !== 'true'));
    }
  }
  document.documentElement.classList.add('has-lines');

}

/* ------------------------------------------------------------ the field of pages */
// a small seeded generator, so the same marks light up on every visit
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

export type FieldView = 'neo' | 'all' | 'audit' | 'answers' | 'none';

export function initField() {
  for (const wrap of document.querySelectorAll<HTMLElement>('[data-field-wrap]')) {
    const field = wrap.querySelector<HTMLElement>('[data-field]')!;
    const marks = [...field.children] as HTMLElement[];
    const say = wrap.querySelector<HTMLElement>('[data-field-say]');
    const views = [...wrap.querySelectorAll<HTMLButtonElement>('[data-view]')];
    const n = marks.length;
    const rest = say?.textContent || '';
    let autoAt = -1e9;

    const rnd = seeded(590);
    const order = marks.map((_, i) => i).sort(() => rnd() - 0.5);
    const sets: Record<string, number[]> = {
      neo: marks.slice(0, 33).map((_, i) => i),
      all: marks.map((_, i) => i),
      audit: order.slice(0, 220).sort((x, y) => x - y),
      answers: Array.from({ length: 14 }, (_, i) => 212 + i),
      none: [],
    };

    const show = (view: FieldView) => {
      const lit = new Set(sets[view]);
      const step = view === 'all' ? 2.2 : view === 'audit' ? 4 : 14;
      let k = 0;
      for (let i = 0; i < n; i++) {
        const on = lit.has(i);
        // marks already lit stay as they are; new ones arrive in order
        marks[i].style.transitionDelay = on && !marks[i].classList.contains('on') && !calm() ? `${k++ * step}ms` : '0ms';
        marks[i].classList.toggle('on', on);
      }
      field.dataset.view = view;
      for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.view === view));
      const b = views.find((v) => v.dataset.view === view);
      if (say && b) say.textContent = `${sets[view].length === n ? `All ${n}` : sets[view].length} pages. ${b.dataset.say}`;
      else if (say) say.textContent = rest;
    };

    for (const b of views) {
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') === 'true';
        // a press that lands just as the field lit itself up should not switch it straight off again
        if (on && performance.now() - autoAt < 900) return;
        show(on ? 'none' : (b.dataset.view as FieldView));
      });
    }
    wrap.addEventListener('field:show', (e) => show((e as CustomEvent).detail));

    // the first time the field is seen, the relaunched pages light up
    const first = wrap.dataset.first as FieldView | undefined;
    if (first !== 'none') {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          if (!field.dataset.view) {
            autoAt = performance.now();
            show(first || 'neo');
          }
        },
        { threshold: 0.35 },
      );
      io.observe(field);
    }
  }
}

export function showField(wrap: Element | null, view: FieldView) {
  wrap?.dispatchEvent(new CustomEvent('field:show', { detail: view }));
}

/* ------------------------------------------------------------ tonight's moon */
const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon

export function moonPhase(now = Date.now()) {
  const age = (((now - NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
  return { age, frame: Math.round((age / SYNODIC) * 16) % 16 };
}

export function initMoon() {
  const { frame } = moonPhase();
  for (const img of document.querySelectorAll<HTMLImageElement>('[data-moon]')) {
    const next = img.src.replace(/\/\d+\.webp$/, `/${frame}.webp`);
    if (img.src !== next) img.src = next;
    const names = (img.dataset.phases || '').split('|');
    for (const t of document.querySelectorAll<HTMLElement>('[data-moon-phase]')) t.textContent = names[frame] || '';
  }
  return frame;
}

/* ------------------------------------------------------------ the clock in Switzerland */
export function initClock() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-clock]')];
  if (!els.length) return () => 12;
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'CET' });
  const tick = () => {
    const t = fmt.format(new Date());
    for (const el of els) {
      el.textContent = t;
      if (el instanceof HTMLTimeElement) el.dateTime = t;
    }
  };
  tick();
  setInterval(tick, 20000);
  return () => Number(fmt.format(new Date()).slice(0, 2));
}

/* ------------------------------------------------------------ stars, one per merged pull request */
export function initStars(count = 217) {
  for (const c of document.querySelectorAll<HTMLCanvasElement>('canvas[data-stars]')) {
    const draw = () => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      const g = c.getContext('2d')!;
      const rnd = seeded(217);
      g.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < count; i++) {
        const x = rnd() * c.width;
        const y = Math.pow(rnd(), 1.25) * c.height;
        const big = rnd() > 0.9;
        const rad = (big ? 1.15 : 0.5 + rnd() * 0.45) * dpr;
        g.globalAlpha = big ? 0.95 : 0.35 + rnd() * 0.45;
        g.fillStyle = rnd() > 0.8 ? '#ffe9c4' : '#eaf3ff';
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    };
    draw();
    new ResizeObserver(draw).observe(c);
  }
}

/* ------------------------------------------------------------ the tour of one capture */
type Stop = { x: number; y: number; w: number; h: number; zoom: [number, number]; name: string; say: string };

export function initTour() {
  const root = document.documentElement;
  for (const fig of document.querySelectorAll<HTMLElement>('[data-tour]')) {
    const stops: Stop[] = JSON.parse(fig.dataset.stops || '[]');
    if (!stops.length) continue;
    const q = <T extends HTMLElement>(s: string) => fig.querySelector<T>(s)!;
    const zoom = q('[data-tour-zoom]');
    const ring = q('[data-tour-ring]');
    const off = q('[data-tour-off]');
    const onBox = q('[data-tour-on]');
    const startBtn = q<HTMLButtonElement>('[data-tour-start]');
    const count = q('[data-tour-count]');
    const name = q('[data-tour-name]');
    const say = q('[data-tour-say]');
    const back = q<HTMLButtonElement>('[data-tour-back]');
    const next = q<HTMLButtonElement>('[data-tour-next]');
    const end = q<HTMLButtonElement>('[data-tour-end]');
    const narrow = matchMedia('(max-width: 47.99rem)');
    let at = -1;

    const show = (i: number) => {
      at = i;
      const s = stops[i];
      const z = narrow.matches ? s.zoom[0] : s.zoom[1];
      // move the capture so the stop sits as near the middle of the frame as the capture's edges allow
      const clamp = (v: number) => Math.min(0, Math.max(100 - 100 * z, v));
      const tx = clamp(50 - (s.x + s.w / 2) * z);
      const ty = clamp(50 - (s.y + s.h / 2) * z);
      zoom.style.transform = `translate(${tx}%, ${ty}%) scale(${z})`;
      // the ring is drawn in the frame, so its line stays the same weight at any zoom
      const l = Math.max(0, s.x * z + tx);
      const t = Math.max(0, s.y * z + ty);
      const r = Math.min(100, (s.x + s.w) * z + tx);
      const b = Math.min(100, (s.y + s.h) * z + ty);
      Object.assign(ring.style, { left: `${l}%`, top: `${t}%`, width: `${r - l}%`, height: `${b - t}%` });
      count.textContent = `${i + 1} of ${stops.length}`;
      name.textContent = s.name;
      say.textContent = s.say;
      back.disabled = i === 0;
      next.textContent = i === stops.length - 1 ? fig.dataset.handLabel || 'Finish' : 'Next';
    };

    const start = () => {
      off.hidden = true;
      onBox.hidden = false;
      fig.classList.add('is-on');
      root.classList.add('is-touring');
      show(0);
      next.focus({ preventScroll: true });
      // bring the capture and its caption into view together
      const r = fig.getBoundingClientRect();
      if (r.top < 8 || r.bottom > innerHeight - 8) {
        const top = scrollY + r.top - Math.max(12, (innerHeight - r.height) / 2);
        scrollTo({ top: Math.max(0, top), behavior: calm() ? 'auto' : 'smooth' });
      }
    };

    const stop = (focusBack = true) => {
      if (at < 0) return;
      at = -1;
      fig.classList.remove('is-on');
      root.classList.remove('is-touring');
      zoom.style.transform = '';
      onBox.hidden = true;
      off.hidden = false;
      if (focusBack) startBtn.focus({ preventScroll: true });
    };

    startBtn.addEventListener('click', start);
    end.addEventListener('click', () => stop());
    back.addEventListener('click', () => at > 0 && show(at - 1));
    next.addEventListener('click', () => {
      if (at < stops.length - 1) return show(at + 1);
      // the last stop hands over to the form
      const hand = fig.dataset.hand ? document.querySelector<HTMLElement>(fig.dataset.hand) : null;
      stop(!hand);
      if (hand) {
        hand.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
        hand.focus({ preventScroll: true });
      }
    });
    fig.addEventListener('keydown', (e) => {
      if (at < 0) return;
      if (e.key === 'Escape') stop();
      else if (e.key === 'ArrowRight') next.click();
      else if (e.key === 'ArrowLeft') back.click();
    });
  }
}
