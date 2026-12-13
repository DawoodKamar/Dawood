import { arrival, onPage, reduced } from '../../r3/shared/chrome.js';
import { bindWord } from './trip.js';

const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => x*x*(3-2*x);

// Clear the unshared letters before the second word needs their space.
// The shared ones linger, then move a few pixels towards their counterparts.
function word(link, signal) {
  const line = link.querySelector('.verbs');
  const now = [...line.querySelector('.now').children];
  const past = [...line.querySelector('.then').children];
  const dot = line.querySelector('.dot');
  const taken = new Set();
  const matches = now.map(letter => {
    const i = past.findIndex((p,j) => !taken.has(j) && p.textContent === letter.textContent);
    if (i >= 0) taken.add(i);
    return i;
  });

  let progress = 0, target = 0, frame, geometry, finish;
  let over = false, locked = false;
  const clear = () => {
    for (const node of [...now, dot, ...past]) node.removeAttribute('style');
  };
  function measure() {
    clear();
    const origin = line.getBoundingClientRect();
    const xs = list => list.map(n => n.getBoundingClientRect().left - origin.left);
    const a = xs(now), b = xs(past);
    // Constrain the widest word to its own column, including at phone widths.
    const zoom = Math.min(1.61, (origin.width - 16) / line.querySelector('.then').getBoundingClientRect().width);
    const end = b.map(x => (x-b[0])*zoom);
    geometry = { a, b, zoom, end };
  }
  function draw() {
    const {a,b,zoom,end} = geometry;
    const t = ease(clamp((progress-.25)/.75));
    const scale = 1 + (zoom-1)*t;
    const fade = ease(clamp(progress/.28));
    const echo = ease(clamp((progress-.2)/.18));
    dot.style.opacity = 1-fade;
    now.forEach((n,i) => {
      const index = matches[i];
      const keep = index >= 0;
      const dx = keep ? Math.sign(end[index]-a[i])*echo*.09 : 0;
      n.style.transform = 'translateX('+dx+'em) scaleX('+(1-(keep ? echo : fade)*.3)+')';
      n.style.opacity = 1-(keep ? echo : fade);
    });
    past.forEach((n,i) => {
      // Open the tracking a little in flight without crossing any glyphs.
      const dx = (end[i]-b[i])*t + (i/(past.length-1)-.5)*b[0]*.32*t*(1-t);
      n.style.transform = 'translateX('+dx+'px) scale('+scale+')';
    });
  }
  function settle(state) {
    cancelAnimationFrame(frame);
    frame = 0;
    progress = target = state;
    link.classList.toggle('preview', !!state);
    if (state && !reduced()) { measure(); draw(); }
    else clear();
    finish?.();
    finish = null;
  }
  function play(to) {
    if (reduced()) { settle(to); return Promise.resolve(); }
    if (target === to && !frame) return Promise.resolve();
    cancelAnimationFrame(frame);
    finish?.();
    if (!progress) measure();
    target = to;
    if (to) link.classList.add('preview');
    const start = performance.now(), initial = progress;
    const duration = (to ? 360 : 310) * Math.abs(to-initial);
    if (duration < 8) { settle(to); return Promise.resolve(); }
    const tick = time => {
      const t = clamp((time-start)/duration);
      if (t === 1) { settle(to); return; }
      progress = initial + (to-initial)*t;
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return new Promise(resolve => { finish = resolve; });
  }
  function preview() {
    if (locked || link.closest('[data-door-state]') || link.hasAttribute('data-landed')) return;
    play(over || link.matches(':focus-visible') ? 1 : 0);
  }
  // A stationary cursor over the list should never preview three doors on scroll.
  link.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || over) return;
    over = true;
    preview();
  }, { signal });
  link.addEventListener('pointerleave', () => {
    if (over) { over = false; preview(); }
  }, { signal });
  link.addEventListener('focus', preview, { signal });
  link.addEventListener('blur', () => queueMicrotask(preview), { signal });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => settle(target), { signal });
  window.addEventListener('resize', () => { if (progress || frame) settle(target); }, { signal });
  signal.addEventListener('abort', () => { cancelAnimationFrame(frame); finish?.(); });
  bindWord(link, {
    async open() {
      locked = true;
      // Touch starts directly from the O the visitor sees on the page.
      if (target) await play(1);
      else settle(0);
      return progress;
    },
    back(expanded) { locked = true; settle(expanded ? 1 : 0); },
    release() { over = false; locked = false; play(0); },
  });
}

onPage('ember', () => {
  const abort = new AbortController();
  const { signal } = abort;
  document.querySelectorAll('.door').forEach(link => word(link,signal));
  const hint = document.querySelector('.hint');
  let jump;
  const clearHint = () => { clearTimeout(jump); hint.classList.remove('tapped'); };
  hint.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') hint.classList.add('tapped');
  }, { signal });
  hint.addEventListener('pointercancel', clearHint, { signal });
  hint.addEventListener('click', e => {
    if (!hint.classList.contains('tapped') || reduced()) { clearHint(); return; }
    // Give a tap one brief preview, then follow the same anchor in one action.
    e.preventDefault();
    clearTimeout(jump);
    jump = setTimeout(() => {
      clearHint();
      // Use the link so Astro preserves its history index for the room trip.
      hint.click();
    }, 260);
  }, { signal });
  signal.addEventListener('abort', clearHint, { once:true });
  document.querySelectorAll('input[name="name"],textarea[name="message"]').forEach(field => {
    field.addEventListener('input', () => {
      const message = field.name === 'name' ? 'Please enter your name.' : 'Please enter a message.';
      field.setCustomValidity(field.value && !field.value.trim() ? message : '');
    }, { signal });
  });

  // The weight passes from the proposal to the person who approves it.
  if (!reduced() && !arrival() && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (reduced()) return;
      const timing = { duration: 750, easing: 'cubic-bezier(.22,.7,.16,1)' };
      document.querySelector('.propose').animate([{fontWeight:720},{fontWeight:440}],timing);
      document.querySelector('.apply').animate([{fontWeight:450},{fontWeight:735}],timing);
    }, { threshold: .6 });
    observer.observe(document.getElementById('method-heading'));
    signal.addEventListener('abort', () => observer.disconnect());
  }
  return () => abort.abort();
});
