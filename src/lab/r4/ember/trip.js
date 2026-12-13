// The shared router handles history, preloading, room cues and keyboard focus.
// Only a trip that touches one of these word links gets the circular transition.
import { reduced } from '../../r3/shared/chrome.js';

const letters = new WeakMap();
export const bindWord = (link, word) => letters.set(link, word);

let opening;
let expandedDoor;
let face;
function retainFace() {
  // Keep the font measurable while Astro swaps out the front's stylesheet.
  if (face || !window.FontFace) return;
  face = new FontFace('Mona Trip','url(/lab/r4/ember/mona.woff2)', {
    stretch:'75% 125%', weight:'200 900', style:'normal',
  });
  face.load().then(font => document.fonts.add(font)).catch(() => { face = null; });
}

const supported = () => document.startViewTransition && !reduced();
const center = link => {
  const box = link.querySelector('[data-door-glimpse]').getBoundingClientRect();
  const em = link.querySelector('[data-counter]').getBoundingClientRect().height;
  return { x: box.left + box.width/2, y: box.top + box.height/2, radius: box.width/2, stroke: em*.13 };
};

function subject(id) {
  const selector = { chemistry:'.ch-flask', hazmat:'.plc--open', workshop:'[data-shot-a]' }[id];
  const box = document.querySelector(selector)?.getBoundingClientRect();
  if (!box) return;
  // Aim at the beacon in image coordinates. The van is cropped differently
  // on a phone and on a wide screen.
  const x = box.left + box.width * (id === 'workshop' ? .573 : .5);
  const y = box.top + box.height * (id === 'workshop' ? .175 : .53);
  if (x > 0 && x < innerWidth && y > 0 && y < innerHeight) return { x, y };
}

// Keep the live room's lettering on separate layers until every corner of
// the room is visible. In reverse it fades before the circle starts closing.
const titles = `
  .ch-open, .hz-title, .ws-head { view-transition-name:ember-copy }
  .hz-open-foot { view-transition-name:ember-foot }
  .r3-chrome--exp { view-transition-name:ember-nav }
`;

function addStyle(doc, css) {
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.append(style);
  return style;
}

document.addEventListener('astro:before-preparation', e => {
  opening = null;
  if (!supported()) return;
  const link = e.sourceElement?.closest?.('.door');
  if (!letters.has(link)) return;
  retainFace();
  const load = e.loader;
  const word = letters.get(link);
  e.loader = async () => {
    const [, expanded] = await Promise.all([load(), word.open()]);
    if (e.signal.aborted) { word.release(); return; }
    expandedDoor = expanded ? link.dataset.door : null;
    opening = center(link);
  };
});

// Name the departing copy before the browser captures it, including on Back.
// Other destinations should keep their own layout and transitions.
document.addEventListener('astro:before-preparation', e => {
  if (!supported() || !document.body.dataset.experience) return;
  const load = e.loader;
  e.loader = async () => {
    await load();
    if (e.signal.aborted || e.newDocument?.body.dataset.page !== 'ember') return;
    const style = addStyle(document, titles);
    e.signal.addEventListener('abort', () => style.remove(), { once:true });
  };
});

function presentation(out, { x, y, radius, stroke }, aim) {
  const w = innerWidth, h = innerHeight;
  const reach = Math.hypot(w,h) * .56;
  const timing = '620ms linear ' + (out ? 'reverse' : 'normal') + ' both';
  const object = aim || { x:w/2, y:h/2 };
  const room = [], rings = [], mask = [], push = [];
  for (let i=0; i<=20; i++) {
    const t = i / 20;
    const u = t*t*(3-2*t);
    const progress = u*(.22+.78*u);
    const r = radius + (reach-radius)*progress;
    const a = x + (w/2-x)*progress, b = y + (h/2-y)*progress;
    const z = 1 + .62*(1-progress);
    // Track the object, then return the room to its natural size. Clamp each
    // edge so the moving aperture never sees beyond the room's photograph.
    const offset = (c, focal, size) => {
      const target = c - ((1-progress)*focal + progress*size/2)*z;
      return Math.max(Math.min(c+r,size) - size*z, Math.min(target, Math.max(0,c-r)));
    };
    const dx = offset(a, object.x, w), dy = offset(b, object.y, h);
    const key = i*5 + '%';
    const clip = 'circle('+r/z+'px at '+(a-dx)/z+'px '+(b-dy)/z+'px)';
    room.push(key+'{transform:translate('+dx+'px,'+dy+'px) scale('+z+');'+(out ? '' : 'clip-path:'+clip)+'}');
    // The O's stroke continues around the opening and thins to one pixel.
    const weight = 1 + (stroke-1)*(1-u)**3;
    const diameter = 2*(r+weight-1);
    rings.push(key+'{width:'+diameter+'px;height:'+diameter+'px;border-width:'+weight+'px;transform:translate('+(a-diameter/2)+'px,'+(b-diameter/2)+'px)}');
    push.push(key+'{transform:scale('+(1+u*.89)+')}');
    if (out) {
      const circle = 'M '+(a-r)+' '+b+' a '+r+' '+r+' 0 1 1 '+(2*r)+' 0 a '+r+' '+r+' 0 1 1 '+(-2*r)+' 0 Z';
      mask.push(key+'{clip-path:path(evenodd,"M 0 0 H '+w+' V '+h+' H 0 Z '+circle+'")}');
    }
  }
  return `
    ${titles}
    ::view-transition-old(r3-page) {clip-path:none!important;z-index:1;animation:${out?'ember-camera':'ember-push'} ${timing}}
    ::view-transition-new(r3-page) {z-index:2;animation:${out?'ember-mask':'ember-camera'} ${timing}}
    ::view-transition-old(r3-page),::view-transition-new(r3-page) {transform-origin:0 0;mix-blend-mode:normal}
    ${out ? '' : '::view-transition-old(r3-page){transform-origin:'+x+'px '+y+'px}'}
    ::view-transition-group(ember-copy),::view-transition-group(ember-foot),::view-transition-group(ember-nav) {
      z-index:4;animation:ember-reveal ${timing}
    }
    ::view-transition-group(ember-ring) {
      z-index:3;box-sizing:border-box;border:solid #302cf1;border-radius:50%;
      animation:ember-rings ${timing}
    }
    ::view-transition-image-pair(ember-ring){visibility:hidden}
    @keyframes ember-rings {${rings.join('')}}
    @keyframes ember-camera {${room.join('')}}
    @keyframes ember-push {${push.join('')}}
    @keyframes ember-mask {${mask.join('')}}
    @keyframes ember-reveal {0%,83%{opacity:0}100%{opacity:1}}
    .r3-door .r3-door-edge {display:none}
  `;
}

// A compositor transform can run a frame ahead of the painted clip-path.
// Sample the rim and aperture at one time even on a slower room swap.
function synchronize() {
  const layers = document.getAnimations().filter(a =>
    a.effect?.pseudoElement?.startsWith('::view-transition') && a.animationName?.startsWith('ember-'));
  if (!layers.length) return;
  layers.forEach(a => a.pause());
  let start;
  const tick = now => {
    start ??= now;
    const time = now - start;
    for (const a of layers) {
      if (a.playState === 'idle') continue;
      if (time >= a.effect.getTiming().duration) a.finish();
      else a.currentTime = time;
    }
    if (layers.some(a => a.playState === 'paused')) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

document.addEventListener('astro:before-swap', e => {
  const vt = e.viewTransition;
  if (!supported() || !vt?.ready) return;
  const room = document.body.dataset.experience;
  const returning = room && e.newDocument.body.dataset.page === 'ember' &&
    document.documentElement.dataset.r3Trip === 'out';
  if (!opening && !returning) return;
  const start = opening;
  opening = null;
  const from = returning && subject(room);
  const style = addStyle(e.newDocument, titles);
  let link;
  function locate() {
    if (returning) {
      link = document.querySelector('.door[data-door="'+room+'"]');
      if (!link) return;
      letters.get(link)?.back(expandedDoor === room);
      const r = link.getBoundingClientRect();
      if (r.bottom < 96 || r.top > innerHeight) link.scrollIntoView({block:'center'});
      style.textContent = presentation(true, center(link), from);
    } else {
      style.textContent = presentation(false, start, subject(document.body.dataset.experience));
    }
  }
  // The first measurement prepares the snapshot. Confirm the focus point
  // once Astro has restored the scroll offset and initialised the new page.
  document.addEventListener('astro:after-swap', locate, { once:true });
  document.addEventListener('astro:page-load', locate, { once:true });
  vt.ready.then(synchronize, () => {});
  vt.finished.catch(() => {}).then(() => {
    style.remove();
    if (returning && link?.isConnected) letters.get(link)?.release();
  });
});
