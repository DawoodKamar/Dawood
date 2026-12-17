import { setWorld } from '../world';
import { createSurface } from './surface';
import { exhibits, type Exhibit } from './gallery';

export function initShore(root: HTMLElement) {
  const day = root.querySelector<HTMLElement>('.daylight')!;
  const gallery = root.querySelector<HTMLElement>('#projects')!;
  const sun = root.querySelector<HTMLButtonElement>('[data-sun]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const label = pause.querySelector('span')!;
  const panorama = root.querySelector<HTMLElement>('[data-panorama]')!;
  const grade = root.querySelector<HTMLElement>('[data-grade]')!;
  const warmth = root.querySelector<HTMLElement>('.dusk')!;
  const water = root.querySelector<HTMLElement>('[data-water]')!;
  const ripples = water.querySelector('button')!;
  const link = root.querySelector<HTMLAnchorElement>('[data-switch]')!;
  const lights = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-light]'));
  const pictures = root.querySelectorAll<HTMLElement>('[data-exhibit]');
  const still = root.querySelector<HTMLImageElement>('.picture')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const isNight = () => document.documentElement.dataset.world === 'night';
  let paused = motion.matches;
  let visible = true;
  let animation = 0, clock = 0, previous = 0, tween = 0;
  let progress = isNight() ? 1 : 0;
  let target = progress;
  let selected: Exhibit = 'musubi';
  const surface = createSurface(root);
  // Decode the first exhibit and its heading before the sun starts moving.
  void document.fonts.load('400 44px Audiowide');
  void gallery.querySelector('img')?.decode().catch(() => {});
  let range = panorama.clientHeight * .43;
  const read = () => {
    const key = new URLSearchParams(location.search).get('project');
    return exhibits.find(e => e.key === key)?.key ?? 'musubi';
  };

  function updateSun(t: number) {
    progress = t;
    grade.style.opacity = String(t);
    warmth.style.opacity = String(Math.sin(t * Math.PI) ** 2);
    sun.style.transform = 'translate(-50%,calc(-50% + ' + (t * range) + 'px))';
    sun.style.opacity = String(Math.min(1, Math.max(0, (1 - t) * 3.7)));
    if (sun.disabled !== (t === 1)) sun.disabled = t === 1;
  }
  function draw() { surface.paint(clock, progress); }
  function frame(now: number) {
    if (now - previous > 13) {
      clock += Math.min(64, now - previous) / 1000;
      previous = now;
      draw();
    }
    animation = requestAnimationFrame(frame);
  }
  function resume() {
    cancelAnimationFrame(animation);
    previous = performance.now();
    if (!paused && visible && !document.hidden && !tween) animation = requestAnimationFrame(frame);
    else draw();
  }
  function setPause(value: boolean) {
    paused = value;
    label.textContent = value ? 'Play water' : 'Pause water';
    root.classList.toggle('paused', paused);
    ripples.disabled = paused;
    resume();
  }
  function choose(key: Exhibit, save = true) {
    selected = key;
    pictures.forEach(item => item.hidden = item.dataset.exhibit !== key);
    lights.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.light === key)));
    if (save) {
      const url = new URL(location.href);
      url.searchParams.set('project', key);
      url.hash = '';
      history.replaceState(history.state, '', url);
    }
    surface.light(key);
    draw();
  }
  function sunset(value: number, commit = false) {
    cancelAnimationFrame(tween);
    cancelAnimationFrame(animation);
    const start = progress;
    const duration = motion.matches || !visible ? 0 : 1040 * Math.abs(start - value);
    const startTime = performance.now();
    target = value;
    let last = startTime;
    const step = (now: number) => {
      const t = duration ? Math.max(0, Math.min(1, (now - startTime) / duration)) : 1;
      const next = start + (value-start) * t * t * (3-2*t);
      updateSun(next);
      if (commit && (t === 1 || (value ? next > .48 : next < .48))) {
        commit = false;
        setWorld(Boolean(value));
        (value ? gallery : link).focus({preventScroll:true});
      }
      if (!paused) clock += Math.min(64, now - last) / 1000;
      last = now;
      draw();
      if (t < 1) tween = requestAnimationFrame(step);
      else { tween = 0; resume(); }
    };
    if (duration) tween = requestAnimationFrame(step);
    else step(startTime);
  }

  for (const [i, light] of lights.entries()) {
    const key = exhibits[i].key;
    const activate = () => {
      if (key !== selected || new URLSearchParams(location.search).get('project') !== key) choose(key);
    };
    // Chromium can suppress the compatibility click just after dragging the
    // sun. Commit a short touch on release, and leave vertical pans alone.
    let down: PointerEvent | null = null;
    light.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.pointerType === 'touch') down = event;
    });
    light.addEventListener('pointercancel', () => { down = null; });
    light.addEventListener('pointerup', event => {
      if (down?.pointerId !== event.pointerId) return;
      const travel = Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY);
      down = null;
      if (travel <= 10) activate();
    });
    light.addEventListener('click', activate);
    light.addEventListener('keydown', event => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = lights[(i + direction + lights.length) % lights.length];
      next.focus({preventScroll:true});
      next.click();
    });
  }
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sunset(1 - target, true);
  });
  document.addEventListener('kite:world', event => {
    const night = (event as CustomEvent).detail.night;
    if (night && read() !== selected) choose(read(), false);
    if (target !== Number(night)) sunset(Number(night));
  });
  window.addEventListener('popstate', () => { if (isNight()) choose(read(), false); });
  let startY = 0, drag = false, moved = false;
  sun.addEventListener('pointerdown', event => {
    if (tween || event.button !== 0) return;
    startY = event.clientY;
    moved = false;
    drag = true;
    sun.setPointerCapture(event.pointerId);
  });
  sun.addEventListener('pointermove', event => {
    if (!drag) return;
    const fraction = (event.clientY - startY) / (panorama.clientHeight * .34);
    if (fraction > .025) moved = true;
    if (moved) {
      updateSun(Math.min(.82, Math.max(0, fraction * .82)));
      if (paused) draw();
    }
  });
  function release(event: PointerEvent) {
    if (!drag) return;
    drag = false;
    if (sun.hasPointerCapture(event.pointerId)) sun.releasePointerCapture(event.pointerId);
    if (moved) sunset(event.type === 'pointerup' && progress > .2 ? 1 : 0, true);
  }
  sun.addEventListener('pointerup', release);
  sun.addEventListener('pointercancel', release);
  sun.addEventListener('click', event => {
    if (!event.detail || !moved) sunset(1, true);
    moved = false;
  });
  sun.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); sunset(1, true); }
  });
  let lastDrop = -1;
  function ripple(event: PointerEvent) {
    if (paused) return;
    const rect = water.getBoundingClientRect();
    surface.ripple(event.clientX - rect.left, event.clientY - rect.top);
    lastDrop = clock;
  }
  ripples.addEventListener('pointerdown', event => {
    ripples.setPointerCapture(event.pointerId);
    ripple(event);
  });
  ripples.addEventListener('pointermove', event => {
    if (event.buttons && clock-lastDrop >= .065) ripple(event);
  });
  ripples.addEventListener('click', event => {
    if (!event.detail) surface.ripple(water.clientWidth * .5, water.clientHeight * .4);
  });
  pause.addEventListener('click', () => setPause(!paused));
  motion.addEventListener('change', () => setPause(motion.matches));
  document.addEventListener('visibilitychange', resume);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  observer.observe(panorama);
  const layout = () => {
    if (!still.naturalWidth) return;
    surface.resize(selected);
    range = panorama.clientHeight * .43;
    updateSun(progress);
    draw();
    water.classList.add('ready');
  };
  day.querySelector('[data-signature]')!.addEventListener('click', () => {
    requestAnimationFrame(() => { surface.sign(); draw(); });
  });
  for (const image of gallery.querySelectorAll('img')) {
    image.addEventListener('load', () => {
      if (image.closest<HTMLElement>('[data-exhibit]')?.dataset.exhibit === selected) {
        surface.light(selected);
        draw();
      }
    });
  }
  if (!still.complete) still.addEventListener('load', layout, {once:true});
  new ResizeObserver(layout).observe(panorama);
  choose(read(), false);
  updateSun(progress);
  setPause(paused);
}
