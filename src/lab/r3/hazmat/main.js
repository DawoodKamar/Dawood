// Hazardous waste, the chapter.
// The placards are SVG in CSS 3D, flipped with the Web Animations API. There is no canvas and no frame loop:
// the only script work is a flip when the visitor chooses a placard, and a tilt toward the pointer.
import { onPage, reduced, arrival, sound } from '../shared/chrome.js';

const NAMES = {
  class3: 'flammable liquids',
  class8: 'corrosives',
  class9: 'miscellaneous dangerous goods',
};
// the loads, in the order "Next load" brings them up. The first is not the placard the page opens on,
// so the first match means reading the slip.
const LOADS = ['class8', 'class9', 'class3'];
const LAST = 'class3'; // the placard left up from the load before
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const FLIP = 600; // ms for one leaf to fall

// the leaf landing, only when sound is on: a short, dull metal clack
function clack() {
  const c = sound.context;
  if (!c) return;
  const t = c.currentTime;
  const len = Math.floor(c.sampleRate * 0.09);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  const n = c.createBufferSource();
  n.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 1.1;
  const g = c.createGain();
  g.gain.value = 0.24;
  n.connect(bp).connect(g).connect(c.destination);
  n.start(t);
}

function makePlacard(el, rm) {
  const uses = {};
  el.querySelectorAll('[data-use]').forEach((u) => { uses[u.dataset.use] = u; });
  const shades = {};
  el.querySelectorAll('[data-shade]').forEach((s) => { shades[s.dataset.shade] = s; });
  const leaf = el.querySelector('[data-leaf]');
  let face = el.dataset.face;
  let target = face; // where the leaf is heading while it falls
  let busy = false;
  let queued = null;
  let timers = [];
  let running = [];

  const point = (u, f) => u.setAttribute('href', `#hzf-${f}`);
  function set(f) {
    face = f;
    target = f;
    el.dataset.face = f;
    Object.values(uses).forEach((u) => point(u, f));
  }
  // hooks: mid(to) as the leaf passes level, land(to) as it hits, done(to) when it has settled
  function flip(to, hooks = {}) {
    const { mid, land, done } = hooks;
    if (busy) { queued = [to, hooks]; return; }
    if (to === face || rm || !leaf || !leaf.animate) {
      set(to);
      if (mid) mid(to);
      if (land) land(to);
      if (done) done(to);
      return;
    }
    busy = true;
    target = to;
    // the new face is already behind the leaf; the old one rides down on its front and the new one is on its back
    point(uses.top, to); point(uses.front, face); point(uses.back, to);
    el.classList.add('is-flipping');
    const a = leaf.animate([
      { transform: 'rotateX(0deg)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
      { transform: 'rotateX(-180deg)', offset: 0.7, easing: 'ease-out' },
      { transform: 'rotateX(-165deg)', offset: 0.85, easing: 'ease-in' },
      { transform: 'rotateX(-180deg)' },
    ], { duration: FLIP, fill: 'forwards' });
    running = [
      a,
      shades.front.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.35 }, { opacity: 0.5 }], { duration: FLIP }),
      shades.back.animate([{ opacity: 0.45 }, { opacity: 0.45, offset: 0.35 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], { duration: FLIP }),
      shades.low.animate([{ opacity: 0 }, { opacity: 0.3, offset: 0.5 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], { duration: FLIP }),
    ];
    timers = [
      setTimeout(() => { if (mid) mid(to); }, FLIP * 0.5),
      setTimeout(() => {
        clack();
        running.push(el.animate([{ transform: 'none' }, { transform: 'translate3d(0, 1.6%, 0) scale(0.985)', offset: 0.22 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }));
        if (land) land(to);
      }, FLIP * 0.7),
    ];
    a.onfinish = () => {
      set(to);
      el.classList.remove('is-flipping');
      a.cancel();
      busy = false;
      if (done) done(to);
      if (queued) { const [n, h] = queued; queued = null; flip(n, h); }
    };
  }
  return {
    el, flip, set,
    get face() { return queued ? queued[0] : target; },
    destroy() { timers.forEach(clearTimeout); running.forEach((x) => { try { x.cancel(); } catch (e) { /* done */ } }); },
  };
}

onPage('hazmat', () => {
  const root = document.querySelector('[data-hz]');
  if (!root) return undefined;
  const rm = reduced();
  const undo = [];
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); undo.push(() => target.removeEventListener(type, fn, opts)); };

  // Through a door the room stands complete behind the tear: already orange, the placard already up. The shared chrome
  // sets the title in (data-door-title) once the present has opened.
  if (arrival() === 'door') root.classList.add('is-door');

  const placards = new Map();
  root.querySelectorAll('[data-plc]').forEach((el) => placards.set(el, makePlacard(el, rm)));
  undo.push(() => placards.forEach((p) => p.destroy()));

  // ---- the hands-on part: read the load, put up the placard that matches it
  const hand = placards.get(root.querySelector('.plc--hand'));
  const pick = root.querySelector('[data-pick]');
  if (hand && pick) {
    const btns = [...pick.querySelectorAll('[data-face-btn]')];
    const slip = root.querySelector('[data-slip]');
    const loadEl = root.querySelector('[data-load]');
    const shows = root.querySelector('[data-shows]');
    const ok = root.querySelector('[data-ok]');
    const no = root.querySelector('[data-no]');
    const status = root.querySelector('[data-status]');
    const next = root.querySelector('[data-next]');
    const moves = [];
    const play = (el, frames, opts) => {
      if (rm || !el || !el.animate) return;
      moves.push(el.animate(frames, opts));
      if (moves.length > 8) moves.shift();
    };
    undo.push(() => moves.forEach((m) => { try { m.cancel(); } catch (e) { /* done */ } }));
    let li = 0;
    let load = LOADS[li];
    // no button reads as chosen until the visitor has pressed one
    const press = (f) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.faceBtn === f)));
    // the verdict is stamped on the slip: it comes down from a little above the paper
    const stamp = (el) => {
      ok.hidden = el !== ok;
      no.hidden = el !== no;
      if (el) play(el, [{ opacity: 0, transform: `rotate(${el === ok ? -13 : 12}deg) scale(1.25)` }, { opacity: 1, offset: 0.45 }, {}], { duration: 260, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.2)' });
    };
    // a wrong placard is refused: the slip shakes its head, 4px each way, twice
    const refuse = () => play(slip, [0, -4, 4, -4, 4, 0].map((x) => ({ transform: `translate3d(${x}px, 0, 0)` })), { duration: 160, easing: 'linear' });

    // the page is served in its finished state; with script, the last load's placard is still up and a new load is waiting
    hand.set(LAST);
    loadEl.textContent = cap(NAMES[load]);
    shows.textContent = cap(NAMES[LAST]);
    stamp(null);
    press(null);
    status.textContent = 'The placard still shows the last load.';

    btns.forEach((b) => on(b, 'click', () => {
      const f = b.dataset.faceBtn;
      press(f);
      stamp(null); // the last verdict lifts while the leaf turns
      next.hidden = true;
      hand.flip(f, {
        mid: (to) => { shows.textContent = cap(NAMES[to]); },
        land: (to) => {
          if (hand.face !== to) return; // another choice is already on its way
          const match = to === load;
          stamp(match ? ok : no);
          if (!match) refuse();
          status.textContent = match
            ? 'The placard matches the load. The truck can move.'
            : `The truck doesn’t move. That placard says ${NAMES[to]}. The load is ${NAMES[load]}.`;
          next.hidden = !match;
        },
      });
    }));
    on(next, 'click', () => {
      li = (li + 1) % LOADS.length;
      load = LOADS[li];
      loadEl.textContent = cap(NAMES[load]);
      play(loadEl, [{ opacity: 0, transform: 'translate3d(0, 7px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      stamp(null);
      const last = btns.find((b) => b.getAttribute('aria-pressed') === 'true') || btns[0];
      press(null);
      status.textContent = 'New load. The placard still shows the last one.';
      last.focus({ preventScroll: true });
      next.hidden = true;
    });
  }

  // ---- the shared top scrim takes the colour of whichever panel is under the pills
  const panels = [...root.querySelectorAll('[data-scrim]')];
  if ('IntersectionObserver' in window && panels.length) {
    const tint = () => {
      const under = panels.find((p) => { const r = p.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
      if (under) document.body.style.setProperty('--scrim', under.dataset.scrim);
    };
    const top = new IntersectionObserver(tint, { rootMargin: '-36px 0px -90% 0px' });
    panels.forEach((p) => top.observe(p));
    tint();
    undo.push(() => { top.disconnect(); document.body.style.removeProperty('--scrim'); });
  }

  // ---- beats come in once
  const beats = [...root.querySelectorAll('[data-beat], .hz-end')];
  if ('IntersectionObserver' in window && !rm) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    beats.forEach((b) => io.observe(b));
    root.classList.add('hz-io');
    undo.push(() => io.disconnect());
  }

  // ---- with a mouse, placards on screen lean toward the pointer
  if (!rm && window.matchMedia('(hover: hover) and (pointer: fine)').matches && 'IntersectionObserver' in window) {
    const seen = new Set();
    const vis = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) seen.add(en.target);
        else { seen.delete(en.target); en.target.style.removeProperty('--rx'); en.target.style.removeProperty('--ry'); }
      });
    });
    placards.forEach((p) => vis.observe(p.el));
    let px = 0, py = 0, queued = false;
    const lean = () => {
      queued = false;
      seen.forEach((el) => {
        const r = el.getBoundingClientRect();
        const gx = Math.max(-1, Math.min(1, (px - (r.left + r.width / 2)) / (window.innerWidth * 0.5)));
        const gy = Math.max(-1, Math.min(1, (py - (r.top + r.height / 2)) / (window.innerHeight * 0.5)));
        el.style.setProperty('--ry', `${(gx * 17).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-gy * 12).toFixed(2)}deg`);
      });
    };
    on(window, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(lean); }
    }, { passive: true });
    undo.push(() => vis.disconnect());
  }

  return () => {
    undo.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    root.classList.remove('hz-io', 'is-waiting', 'is-door');
  };
});
