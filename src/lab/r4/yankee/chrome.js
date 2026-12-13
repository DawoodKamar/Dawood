// Keep the shared router, sound, scroll, keyboard and room lifecycle. This
// shell supplies the aperture for just the trips touching this front page.
import { reduced } from '../../r3/shared/chrome.js';

const front = '/lab/r4/yankee';
const root = document.documentElement;
const clean = path => path.replace(/\/+$/, '');
const layer = 'r3-page';
const oldPage = '::view-transition-old(' + layer + ')';
const newPage = '::view-transition-new(' + layer + ')';
const easing = 'cubic-bezier(.65,.04,.18,1)';
let active;

function geometry(node) {
  const rect = node.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: rect.width / 2 };
}

// The room sits behind a circular hole on the way back. Equal point counts
// give the reverse clip the same geometry as the forward aperture.
function outside(x, y, r) {
  const points = ['0px 0px', '100% 0px', '100% 100%', '0px 100%', '0px 0px'];
  for (let i = 0; i <= 72; i++) {
    const a = Math.PI * 2 * i / 72;
    points.push((x + r * Math.cos(a)).toFixed(2) + 'px ' + (y + r * Math.sin(a)).toFixed(2) + 'px');
  }
  return 'polygon(evenodd,' + points.join(',') + ')';
}

function clear(t) {
  if (!t || active !== t) return;
  active = null;
  t.style?.remove();
  t.rim?.remove();
  t.animations.forEach(a => a.cancel());
}

function prepare(t) {
  const style = t.style = document.createElement('style');
  // The present and room use the same full-viewport snapshots as the shared
  // trip. Replace its straight split, including the two ink rules.
  style.textContent = `
    ${oldPage} { clip-path:none !important; z-index:1 }
    ${newPage} { z-index:2 }
    ::view-transition-group(y-bevel),::view-transition-new(y-bevel) {
      animation:none; mix-blend-mode:normal; z-index:9; transform-origin:50% 50%;
    }
    .r3-door-edge,.r3-door-win {display:none!important}
    [data-page="yankee"] [data-door-glimpse] {clip-path:none!important}
  `;
  document.head.append(style);
  const rim = t.rim = document.createElement('div');
  rim.setAttribute('aria-hidden', 'true');
  rim.style.cssText = `position:fixed;top:0;left:0;width:384px;height:384px;pointer-events:none;
    border-radius:50%;overflow:hidden;z-index:2147483640;view-transition-name:y-bevel;
    background:center / cover url("${t.img}");
    mask:radial-gradient(closest-side,transparent 89%,#0009 94%,#000 98%,transparent 100%)`;
  // Carry the bevel of this exact optical plate through the swap.
  if (t.plate) rim.append(t.plate);
  const light = document.createElement('div');
  light.style.cssText = `position:absolute;inset:0;border-radius:50%;
    background:linear-gradient(135deg,#fffe 8%,#f4fbff36 30%,#171d2c70 71%,#fffa 91%);
    box-shadow:inset 0 0 0 3px #fff9,inset 1px 2px 9px 2px #12172099,inset 0 0 0 9px #ffffff60`;
  rim.append(light);
  document.body.append(rim);
}

// Look at the same detail through the door first: flask, placard or beacon.
// The workshop's beacon sits just above the centre of its door photograph.
function subject(id) {
  const item = document.querySelector({ chemistry: '.ch-flask', hazmat: '.plc--open', workshop: '[data-shot-a] .glow' }[id]);
  if (!item) return;
  const object = geometry(item);
  if (id === 'workshop') object.y += innerHeight * .12;
  if (object.y > 0 && object.y < innerHeight && object.x > 0 && object.x < innerWidth) return object;
}

function play(t) {
  if (active !== t) return;
  const incoming = t.into;
  const aperture = incoming ? t.start : geometry(t.node);
  const { x, y, r } = aperture;
  const w = innerWidth, h = innerHeight;
  const duration = incoming ? 570 : 490;
  const reach = Math.hypot(w, h) * .58;
  const cx = w / 2, cy = h / 2;
  function clip(x, y, r) {
    return incoming ? `circle(${r}px at ${x}px ${y}px)` : outside(x, y, r);
  }
  const animate = (pseudo, frames) => {
    const a = root.animate(incoming ? frames : [...frames].reverse(), {
      pseudoElement: pseudo, duration, easing, fill: 'both'
    });
    a.pause();
    t.animations.push(a);
  };
  // A mild magnification resolves to 1:1 as the radius passes the last
  // corner. Give the outgoing reader the exact inverse of that movement.
  const zoom = 1.27;
  const focus = `${x}px ${y}px`;
  const object = (incoming ? subject(t.id) : t.subject) || aperture;
  const offset = (k, a, aim, size, rad) => {
    const z = zoom + (1 - zoom) * k;
    const c = a + (size / 2 - a) * k;
    const delta = (a - aim) * zoom * (1 - k);
    // Once an edge of the opening passes the viewport, keep it covered.
    return Math.max(Math.min(c + rad, size) - a - z * (size - a), Math.min(delta, Math.max(0, c - rad) - a + z * a));
  };
  const frames = Array.from({ length: 17 }, (_, i) => {
    const k = i / 16;
    const z = zoom + (1 - zoom) * k;
    const radius = r + (reach - r) * k;
    const dx = offset(k, x, object.x, w, radius), dy = offset(k, y, object.y, h, radius);
    const transform = `translate(${dx}px,${dy}px) scale(${z})`;
    const clipPath = clip(x + ((cx - x) * k - dx) / z, y + ((cy - y) * k - dy) / z, radius / z);
    return { transformOrigin: focus, transform, ...(incoming ? { clipPath, opacity: Math.min(1, k * 16) } : {}) };
  });
  animate(incoming ? newPage : oldPage, frames);
  if (!incoming) animate(newPage, [{ clipPath: clip(x, y, r) }, { clipPath: clip(cx, cy, reach) }]);
  const edge = (x, y, r) => ({ transform: `translate(${x - 192}px,${y - 192}px) scale(${r / 182})` });
  animate('::view-transition-group(y-bevel)', [edge(x, y, r), edge(cx, cy, reach)]);
  const start = () => {
    if (active !== t || t.running) return;
    t.running = true;
    let origin;
    // Some engines composite the bevel but paint clip-path on the main
    // thread. Sample both effects at a single time even on a missed frame.
    const tick = now => {
      if (active !== t) return;
      origin ??= now;
      const elapsed = now - origin;
      if (elapsed >= duration) {
        t.animations.forEach(a => a.finish());
        return;
      }
      t.animations.forEach(a => a.currentTime = elapsed);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(() => requestAnimationFrame(tick));
  };
  if (t.loaded) start();
  else { t.startAnimation = start; setTimeout(start, 800) }
}

document.addEventListener('astro:before-preparation', e => {
  clear(active);
  if (reduced() || !document.startViewTransition) return;
  const into = clean(e.from.pathname) === front;
  const link = into ? e.sourceElement?.closest?.('a[data-door]') : document.querySelector('a[data-back]');
  if (!link || (!into && clean(e.to.pathname) !== front)) return;
  const node = into ? link.querySelector('[data-door-glimpse]') : null;
  if (into && !node) return;
  const t = active = { into, id: into ? link.dataset.door : link.dataset.back, img: link.dataset.doorImg, animations: [] };
  if (!into) t.subject = subject(t.id);
  if (node) {
    t.start = geometry(node);
    const drawing = node.querySelector('canvas');
    if (drawing && drawing.width === drawing.height) {
      const copy = document.createElement('canvas');
      copy.width = copy.height = 384;
      copy.getContext('2d').drawImage(drawing, 0, 0, 384, 384);
      t.plate = copy;
    }
  }
  e.signal?.addEventListener('abort', () => clear(t), { once: true });
});
document.addEventListener('astro:before-swap', e => {
  const t = active;
  if (!t) return;
  const vt = e.viewTransition;
  if (!vt?.ready || !root.hasAttribute('data-r3-trip')) { clear(t); return }
  vt.ready.then(() => { if (active === t) play(t) }, () => clear(t));
  vt.finished.then(() => {
    if (active !== t) return;
    t.rim?.remove();
    if (!t.into && t.node?.closest('[data-door-row]')?.dataset.doorState === 'closing') {
      document.addEventListener('r3:door-closed', () => clear(t), { once: true });
      setTimeout(() => clear(t), 700);
    } else clear(t);
  }, () => clear(t));
});
document.addEventListener('astro:after-swap', () => {
  const t = active;
  if (!t) return;
  if (!t.into) {
    t.node = document.querySelector('#row-' + t.id + ' [data-door-glimpse]');
    if (!t.node) { clear(t); return }
  }
  prepare(t);
});
document.addEventListener('astro:page-load', () => {
  if (active) { active.loaded = true; active.startAnimation?.() }
});
