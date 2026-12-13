import { onPage, reduced, arrival, navigationType } from '../../r3/shared/chrome.js';
import { field } from './pins.js';

// Anchor navigation can alter Chromium's remembered position while Astro
// swaps stylesheets. Restore the actual door position before the split closes.
let departure;
onPage('rogue', () => {
  const abort = new AbortController();
  const { signal } = abort;
  if (arrival() === 'back' && departure && navigationType() === 'traverse' && departure.width === innerWidth) {
    const { y } = departure;
    scrollTo(0, y);
    requestAnimationFrame(() => {
      if (!signal.aborted) scrollTo(0, y);
    });
  }
  departure = undefined;
  document.addEventListener('astro:before-preparation', (event) => {
    if (event.sourceElement?.closest?.('a[data-door]')) departure = { y: scrollY, width: innerWidth };
  }, { signal });

  const message = document.querySelector('textarea[name="message"]');
  message.addEventListener(
    'input',
    () => message.setCustomValidity(message.value && !message.value.trim() ? 'Please enter your message.' : ''),
    { signal },
  );

  // A single mechanical ripple, always in the pins, never in the text.
  // The room trip owns all movement on a return.
  let ripple;
  if (!reduced() && !arrival() && navigationType() !== 'traverse') {
    ripple = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          ripple.unobserve(target);
          if (reduced()) continue;
          if (target.matches('.calls')) {
            target.querySelectorAll('.passed').forEach((pin, i) => {
              const distance = (i % 12) + Math.floor(i / 12) * 0.55;
              pin.animate(
                [
                  { transform: 'translateY(0)' },
                  { transform: 'translateY(-21%)', offset: 0.35 },
                  { transform: 'translateY(0)' },
                ],
                { delay: distance * 31, duration: 340, easing: 'ease-in-out' },
              );
            });
          } else if (!target.parentNode.matches(':hover, :focus-visible')) {
            target
              .querySelector('.screen')
              .animate([{ maskPosition: '-26% 50%' }, { maskPosition: '0% 50%' }], {
                duration: 660,
                easing: 'cubic-bezier(.3,.05,.14,1)',
              });
          }
        }
      },
      { threshold: 0.38 },
    );
    document.querySelectorAll('.scene, .calls').forEach((n) => ripple.observe(n));
  }

  const container = document.querySelector('.instrument');
  const canvas = container.querySelector('canvas');
  const board = field(canvas);
  if (!board)
    return () => {
      abort.abort();
      ripple?.disconnect();
    };
  const caption = container.querySelector('[data-count]');
  const plan = container.querySelector('.plan');
  const options = container.querySelectorAll('input[name=quarter]');
  const controls = container.querySelector('.console');
  controls.inert = false;
  container.classList.add('ready');
  let current = 2,
    prev = 2,
    change = -1000,
    grid = false,
    tilt = 0;
  let x = -100,
    y = -100,
    gain = 0,
    force = 0,
    raf = 0,
    last = 0,
    visible = true;
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const rm = reduced();
    const dt = Math.min(50, now - last);
    last = now;
    const f = rm ? 1 : Math.min(1, (now - change) / 620);
    const target = Number(grid);
    tilt = rm ? target : tilt + Math.sign(target - tilt) * Math.min(dt / 540, Math.abs(target - tilt));
    if (rm || grid) gain = force = 0;
    force += (gain - force) * (1 - Math.exp(-dt / 75));
    if (Math.abs(force - gain) < 0.005) force = gain;
    board.draw(current, prev, f, x, y, force, tilt * tilt * (3 - 2 * tilt));
    if (f < 1 || tilt !== target || gain !== force) schedule();
  }
  function schedule() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function choose(i) {
    prev = current;
    current = i;
    change = performance.now();
    caption.textContent = options[i].dataset.n;
    schedule();
  }
  options.forEach((radio, i) => radio.addEventListener('change', () => choose(i), { signal }));
  plan.addEventListener(
    'click',
    () => {
      grid = !grid;
      plan.setAttribute('aria-pressed', String(grid));
      container.classList.toggle('grid', grid);
      schedule();
    },
    { signal },
  );
  function feel(e) {
    if (reduced() || grid) return;
    const b = canvas.getBoundingClientRect();
    x = ((e.clientX - b.left) / b.width) * board.w;
    y = ((e.clientY - b.top) / b.height) * board.h;
    gain = e.buttons ? 1.25 : 1;
    schedule();
  }
  function rest() {
    gain = 0;
    schedule();
  }
  canvas.addEventListener('pointermove', feel, { signal, passive: true });
  canvas.addEventListener('pointerdown', feel, { signal, passive: true });
  for (const evt of ['pointerleave', 'pointercancel', 'pointerup']) canvas.addEventListener(evt, rest, { signal });
  const resize = new ResizeObserver(() => {
    board.resize();
    schedule();
  });
  resize.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  view.observe(canvas);
  document.addEventListener('visibilitychange', schedule, { signal });
  return () => {
    abort.abort();
    ripple?.disconnect();
    resize.disconnect();
    view.disconnect();
    cancelAnimationFrame(raf);
  };
});
