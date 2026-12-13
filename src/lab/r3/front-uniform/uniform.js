// uniform, pass 3. Four jobs:
// 1. The flow: three lanes run down five bands (spec, agents, gates, person, shipped). Each lane is a stream of square
//    units, one per real thing (217 pull requests; 60 evaluation calls, then 10 live calls; 33 pages). A unit keeps its
//    distance from the one ahead and waits at a band that hasn't opened; scrolling opens the bands, so the reader
//    releases the work step by step. One canvas the size of the screen rides along the band (position: sticky) and
//    draws it all. Units off screen hurry, so the work is always where the reader is. Reduced motion gets the end state.
// 2. The gate wipe on display type, and the bands below the system (Path, Contact) opening the same way.
// 3. The Path's lane: it fills with the reader, grey before 2018 and ink from the first shipped software on.
// 4. The same door rows, reveals and form as /lab/r3/ (copied from src/lab/r3/front/front.js).
import { onPage, reduced } from '../shared/chrome.js';

const INK = '#15181F';
const HL = '#FFE14A';
const GREY = '#8A909B';
const OUT = '#5D6370';
const GHOST = 'rgba(21, 24, 31, 0.07)';
const BASE = 'rgba(21, 24, 31, 0.16)';
const ACC = 0.003; // px per ms², so a unit leaving a queue takes a moment to get going
const HURRY = 10; // off screen, units move this many times faster
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const STOPS = ['agents', 'gates', 'person', 'ship'];

/** A counter that shows its true total, greyed, until its first real change. */
class Counter {
  constructor(el, from, to, wrap) {
    this.el = el; this.from = from; this.to = to; this.wrap = wrap || el; this.v = null;
  }
  wait() { this.v = null; this.el.textContent = fmt(this.to); this.wrap.classList.add('is-wait'); }
  set(f, started) {
    if (!started) { if (this.v !== null) this.wait(); return; }
    const v = Math.round(this.from + (this.to - this.from) * f);
    if (v === this.v) return;
    if (this.v === null) this.wrap.classList.remove('is-wait');
    this.v = v;
    this.el.textContent = fmt(v);
  }
  done() { this.v = this.to; this.el.textContent = fmt(this.to); this.wrap.classList.remove('is-wait'); }
}

class Flow {
  constructor(sys) {
    this.sys = sys;
    this.cv = sys.querySelector('.flow');
    this.ctx = this.cv.getContext('2d');
    this.cfg = JSON.parse(sys.dataset.flow || '{}');
    this.open = new Set();
    this.lanes = ['a', 'b', 'c'].map((id) => ({ id, cfg: this.cfg[id], reach: 0 }));
    this.view = { top: 0, bot: 0 };
    this.lanes.forEach((L) => this.bind(L));
  }

  // ---------------------------------------------------------------- the DOM each lane reports to
  bind(L) {
    const cells = [...this.sys.querySelectorAll(`.cell[data-lane="${L.id}"]`)];
    L.cells = cells;
    L.nodes = {};
    cells.forEach((c) => { const n = c.querySelector('.node'); if (n) L.nodes[n.dataset.node] = n; });
    L.checks = [...this.sys.querySelectorAll(`.band--gates .cell[data-lane="${L.id}"] .ck`)];
    L.counters = L.checks
      .map((ck, i) => {
        const part = ck.querySelectorAll('.fig-part');
        if (!part.length || ck.dataset.to === undefined) return null;
        return { i, c: new Counter(part[part.length - 1], Number(ck.dataset.from), Number(ck.dataset.to), ck.querySelector('.ck-fig')) };
      })
      .filter(Boolean);
    const evalFig = this.sys.querySelector(`.band--gates .cell[data-lane="${L.id}"] [data-count]`);
    L.evalCount = evalFig ? new Counter(evalFig, 0, Number(evalFig.dataset.count)) : null;
    const shipFig = this.sys.querySelector(`.band--ship .cell[data-lane="${L.id}"] [data-count]`);
    L.shipCount = shipFig ? new Counter(shipFig, 0, Number(shipFig.dataset.count)) : null;
    L.gridEls = {};
    cells.forEach((c) => c.querySelectorAll('[data-grid]').forEach((g) => { L.gridEls[g.dataset.grid] = g; }));
  }

  // ---------------------------------------------------------------- geometry, in the band's own coordinates
  layout() {
    const sr = this.sys.getBoundingClientRect();
    if (!sr.width) return;
    const cr = this.cv.getBoundingClientRect();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = d;
    this.w = cr.width; this.h = cr.height;
    this.cv.width = Math.round(cr.width * d);
    this.cv.height = Math.round(cr.height * d);
    this.phone = window.matchMedia('(max-width: 767px)').matches;
    const ix = this.phone ? 1 : 0;
    const X = (r) => r.left - sr.left;
    const Y = (r) => r.top - sr.top;
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: X(r) + r.width / 2, y: Y(r) + r.height / 2 }; };

    this.lanes.forEach((L) => {
      const cfg = L.cfg;
      L.size = cfg.size[ix];
      L.gap = cfg.gap[ix];
      L.y = {};
      Object.entries(L.nodes).forEach(([k, n]) => { const p = mid(n); L.y[k] = p.y; L.x = p.x; });
      L.x = Math.round(L.x * d) / d;
      L.ticks = L.checks.map((ck) => mid(ck.querySelector('.ck-box')).y);
      L.grids = {};
      Object.entries(L.gridEls).forEach(([k, g]) => {
        const r = g.getBoundingClientRect();
        const n = Number(g.dataset.n);
        const cols = Number(g.dataset.cols.split(',')[ix]);
        const p = r.width / cols;
        const rows = Math.ceil(n / cols);
        const slots = [];
        for (let k2 = 0; k2 < n; k2++) {
          const row = Math.floor(k2 / cols);
          const inRow = n - row * cols < cols ? n - row * cols : cols;
          // a row fills from its far end, so no unit passes through one that has landed; the last row sits left
          const col = inRow - 1 - (k2 % cols);
          slots.push({ x: X(r) + (col + 0.5) * p, y: Y(r) + (row + 0.5) * p, row });
        }
        L.grids[k] = { slots, size: Math.max(3, Math.round(p * 0.68 * 2) / 2), bottom: Y(r) + rows * p };
      });
      this.build(L);
    });
  }

  // each unit's path: down the rail to its row, then across to its slot
  build(L) {
    const old = L.waves;
    const cfg = L.cfg;
    const waves = [];
    const top = L.y.spec;
    const mk = (n, grid, y0, opts = {}) => {
      const g = L.grids[grid];
      if (!g) return null;
      const units = [];
      for (let k = 0; k < n; k++) {
        const s = g.slots[k];
        const exit = s.y - y0;
        units.push({
          k, row: s.row, slot: s, exit, len: exit + Math.max(0, s.x - L.x), y0,
          fail: !!(opts.fail && opts.fail.includes(k)),
          d: 0, v: 0, st: 0, // 0 waiting, 1 moving, 2 landed
        });
      }
      return { units, grid: g, y0, kind: opts.kind, after: opts.after, landed: 0 };
    };
    if (L.id === 'b') {
      const ev = mk(cfg.n, 'eval', top, { kind: 'eval', fail: cfg.fail });
      const live = mk(cfg.live, 'ship', L.grids.eval ? L.grids.eval.bottom + 12 : top, { kind: 'live', after: 0 });
      if (ev) waves.push(ev);
      if (live) waves.push(live);
    } else {
      const w = mk(cfg.n, 'ship', top, { kind: 'ship' });
      if (w) waves.push(w);
    }
    // a relayout keeps everyone's progress
    if (old) {
      waves.forEach((w, wi) => {
        const o = old[wi];
        if (!o) return;
        w.landed = o.landed;
        w.units.forEach((u, i) => {
          const p = o.units[i];
          if (!p) return;
          u.st = p.st; u.v = p.v;
          u.d = p.st === 2 ? u.len : Math.min(p.d, u.len);
        });
      });
    }
    L.waves = waves;
    L.railEnd = Math.max(...waves.map((w) => Math.max(...w.units.map((u) => u.slot.y))));
    L.dPassY = L.ticks.length ? L.ticks[L.ticks.length - 1] : L.y.gates;
    L.personY = L.y.person;
    L.reach = Math.max(L.reach || 0, top);
  }

  // ---------------------------------------------------------------- state
  reset() {
    this.lanes.forEach((L) => {
      L.waves.forEach((w) => { w.landed = 0; w.clock = 0; w.units.forEach((u) => { u.d = 0; u.v = 0; u.st = 0; }); });
      L.reach = L.y.spec;
      L.passed = L.ticks.map(() => 0);
      L.checks.forEach((c) => c.classList.remove('is-pass'));
      L.counters.forEach(({ c }) => c.wait());
      L.evalCount?.wait();
      L.shipCount?.wait();
    });
  }
  finish() {
    this.lanes.forEach((L) => {
      L.waves.forEach((w) => { w.landed = w.units.length; w.units.forEach((u) => { u.d = u.len; u.st = 2; }); });
      L.reach = L.railEnd;
      L.passed = L.ticks.map(() => Infinity);
      L.checks.forEach((c) => c.classList.add('is-pass'));
      L.counters.forEach(({ c }) => c.done());
      L.evalCount?.done();
      L.shipCount?.done();
    });
  }

  stopFor(L, u) {
    let lim = Infinity;
    const y = u.y0 + Math.min(u.d, u.exit);
    for (const id of STOPS) {
      if (this.open.has(id)) continue;
      const ny = L.y[id];
      if (ny === undefined || ny <= u.y0) continue;
      if (ny < y - 1) continue; // already past it
      lim = Math.min(lim, ny - u.y0 - L.size / 2 - 7);
    }
    return lim;
  }

  // ---------------------------------------------------------------- one step; true while anything moved
  step(dt) {
    let moved = false;
    const vt = this.view.top - 24, vb = this.view.bot + 24;
    for (const L of this.lanes) {
      const space = L.gap + L.size;
      const h = L.cfg.h;
      L.waves.forEach((w, wi) => {
        if (w.after !== undefined) {
          const prevWave = L.waves[w.after];
          if (prevWave && prevWave.landed < prevWave.units.length) return;
        }
        if (!this.open.has('spec')) return;
        // a work-in-progress limit while a step ahead is still closed, and a steady pace out of the spec
        const gridTop = w.units.length ? w.units[0].slot.y : Infinity;
        const closed = STOPS.some((id) => !this.open.has(id) && L.y[id] > w.y0 && L.y[id] < gridTop);
        let flying = 0;
        for (const u of w.units) if (u.st === 1) flying++;
        const spawnFast = w.y0 < vt || w.y0 > vb ? HURRY : 1;
        w.clock = (w.clock || 0) + dt;
        let prev = null;
        for (const u of w.units) {
          if (u.st === 2) { prev = u; continue; }
          if (u.st === 0) {
            const room = !prev || prev.st === 2 || prev.d >= space + prev.v * h;
            if (!room || (closed && flying >= L.cfg.wip)) break;
            if (w.clock < L.cfg.every / spawnFast) { moved = true; break; }
            u.st = 1; u.d = 0; u.v = prev && prev.st === 1 ? prev.v : 0;
            w.clock = 0; flying++;
            moved = true;
          }
          const yy = u.y0 + Math.min(u.d, u.exit);
          const fast = yy < vt || yy > vb ? HURRY : 1;
          const vmax = L.cfg.v * fast;
          let v = Math.min(vmax, u.v + ACC * fast * dt);
          let lim = Math.min(u.len, this.stopFor(L, u));
          // follow the unit ahead while it is still on this unit's way (a landed one sits in its own slot)
          if (prev && prev.st === 1 && (prev.row === u.row || prev.d < prev.exit + space)) {
            lim = Math.min(lim, prev.d - space - u.v * h);
          }
          const dn = Math.max(u.d, Math.min(u.d + v * dt, lim));
          if (dn - u.d > 0.001) moved = true;
          u.v = dt > 0 ? (dn - u.d) / dt : 0;
          u.d = dn;
          if (u.d >= u.len - 0.01) { u.d = u.len; u.st = 2; u.v = 0; w.landed++; moved = true; }
          L.reach = Math.max(L.reach, u.y0 + Math.min(u.d, u.exit));
          prev = u;
        }
      });
      this.count(L);
    }
    return moved;
  }

  count(L) {
    // how many units have crossed each check, and the counters that follow them
    const ship = L.waves.find((w) => w.kind === 'ship');
    if (ship) {
      L.passed = L.ticks.map((ty) => ship.units.reduce((n, u) => n + (u.st && u.y0 + Math.min(u.d, u.exit) >= ty ? 1 : 0), 0));
      L.checks.forEach((c, i) => { if (L.passed[i]) c.classList.add('is-pass'); });
      L.counters.forEach(({ i, c }) => c.set(L.passed[i] / ship.units.length, L.passed[i] > 0));
      L.shipCount?.set(ship.landed / ship.units.length, ship.landed > 0);
    }
    const ev = L.waves.find((w) => w.kind === 'eval');
    if (ev && L.evalCount) {
      const pass = ev.units.reduce((n, u) => n + (u.st === 2 && !u.fail ? 1 : 0), 0);
      L.evalCount.set(pass / L.evalCount.to, pass > 0);
    }
    const live = L.waves.find((w) => w.kind === 'live');
    if (live && L.shipCount) L.shipCount.set(live.landed / live.units.length, live.landed > 0);
  }

  // ---------------------------------------------------------------- draw what's on screen
  draw() {
    const c = this.ctx;
    if (!this.w || !this.lanes[0].waves) return;
    const sr = this.sys.getBoundingClientRect();
    const cr = this.cv.getBoundingClientRect();
    const ox = cr.left - sr.left, oy = cr.top - sr.top;
    const d = this.dpr;
    c.setTransform(d, 0, 0, d, -ox * d, -oy * d);
    c.clearRect(ox, oy, this.w, this.h);
    const top = oy - 30, bot = oy + this.h + 30;
    const px = (v) => Math.round(v * d) / d;

    for (const L of this.lanes) {
      const y0 = L.y.spec;
      // the rail, and the ink that has come down it
      c.fillStyle = BASE;
      c.fillRect(L.x - 0.5, y0, 1, L.railEnd - y0);
      c.fillStyle = INK;
      if (L.reach > y0) c.fillRect(L.x - 0.75, y0, 1.5, L.reach - y0);
      // a tick across the rail for each check
      L.ticks.forEach((ty, i) => {
        if (ty < top || ty > bot) return;
        c.fillStyle = L.passed && L.passed[i] ? INK : BASE;
        c.fillRect(L.x - 6, px(ty) - 0.75, 12, 1.5);
      });
      for (const w of L.waves) {
        const g = w.grid;
        const s = g.size;
        // the empty slots first
        c.fillStyle = GHOST;
        for (const u of w.units) {
          if (u.st === 2) continue;
          const sl = u.slot;
          if (sl.y < top || sl.y > bot) continue;
          c.fillRect(px(sl.x - s / 2), px(sl.y - s / 2), s, s);
        }
        for (const u of w.units) {
          if (u.st === 0) continue;
          let x, y, z;
          if (u.st === 2) { x = u.slot.x; y = u.slot.y; z = s; }
          else if (u.d <= u.exit) { x = L.x; y = u.y0 + u.d; z = L.size; }
          else {
            const f = (u.d - u.exit) / Math.max(1, u.len - u.exit);
            x = L.x + (u.d - u.exit); y = u.slot.y; z = L.size + (s - L.size) * f;
          }
          if (y < top || y > bot) continue;
          const rx = px(x - z / 2), ry = px(y - z / 2);
          if (u.st === 2) {
            if (u.fail) {
              c.strokeStyle = GREY; c.lineWidth = 1;
              c.strokeRect(rx + 0.5, ry + 0.5, z - 1, z - 1);
              c.beginPath();
              c.moveTo(rx + z * 0.26, ry + z * 0.26); c.lineTo(rx + z * 0.74, ry + z * 0.74);
              c.moveTo(rx + z * 0.74, ry + z * 0.26); c.lineTo(rx + z * 0.26, ry + z * 0.74);
              c.stroke();
            } else {
              c.fillStyle = INK;
              c.fillRect(rx, ry, z, z);
            }
            continue;
          }
          const ry2 = u.y0 + Math.min(u.d, u.exit);
          if (w.kind !== 'eval' && ry2 >= L.personY + L.size) {
            // a person has applied it
            c.fillStyle = HL; c.fillRect(rx, ry, z, z);
            c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(rx + 0.5, ry + 0.5, z - 1, z - 1);
          } else if (w.kind === 'live' || (w.kind === 'ship' && ry2 >= L.dPassY + L.size)) {
            // it passed the gates
            c.fillStyle = GREY; c.fillRect(rx, ry, z, z);
          } else {
            // a proposal: an outline until the gates pass it
            c.fillStyle = '#FFFFFF'; c.fillRect(rx, ry, z, z);
            c.strokeStyle = OUT; c.lineWidth = z > 9 ? 1.5 : 1;
            const ins = c.lineWidth / 2;
            c.strokeRect(rx + ins, ry + ins, Math.max(1, z - 2 * ins), Math.max(1, z - 2 * ins));
          }
        }
      }
    }
  }
}

onPage('front-uniform', () => {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };
  const still = reduced();
  const io = (els, fn, opts) => {
    const list = [...els];
    if (!list.length) return;
    const o = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }), opts);
    list.forEach((el) => o.observe(el));
    off.push(() => o.disconnect());
  };

  // ---------------------------------------------------------------- the gate wipe, the rails, the bars
  const wipeIn = (el) => el.classList.add('is-in');
  if (still) {
    document.querySelectorAll('.w').forEach(wipeIn);
  } else {
    const load = [...document.querySelectorAll('[data-wipe="load"]')];
    let started = false;
    const start = () => { if (started) return; started = true; load.forEach(wipeIn); };
    const t = setTimeout(start, 260);
    document.fonts?.ready.then(start);
    off.push(() => clearTimeout(t));
    io(document.querySelectorAll('[data-wipe="view"]'), wipeIn, { rootMargin: '0px 0px -8% 0px' });
  }

  // ---------------------------------------------------------------- the flow
  const sys = document.querySelector('.sys');
  const bands = [...document.querySelectorAll('.band')];
  const flow = sys ? new Flow(sys) : null;
  let raf = 0, last = 0, visible = true;
  const frame = (now) => {
    raf = 0;
    if (!flow) return;
    const dt = last ? Math.min(40, now - last) : 16;
    last = now;
    const sr = sys.getBoundingClientRect();
    flow.view.top = -sr.top;
    flow.view.bot = -sr.top + window.innerHeight;
    const active = !still && visible ? flow.step(dt) : false;
    flow.draw();
    if (active) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const lightNodes = (id) => flow?.lanes.forEach((L) => L.nodes[id]?.classList.add('is-on'));
  const flowOpen = (id) => { if (!flow || flow.open.has(id)) return; flow.open.add(id); lightNodes(id); kick(); };
  const reveal = (b) => {
    if (b.classList.contains('is-open')) return;
    b.classList.add('is-open');
    b.querySelector('.band-word')?.classList.add('is-in');
    b.querySelector('.cnode')?.classList.add('is-on');
    // the Path's windows start loading two bands early, so they never open as empty frames
    if (b.dataset.band === 'person') document.querySelectorAll('.glimpse img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    flowOpen(b.dataset.band);
  };

  // ---------------------------------------------------------------- the path's lane
  const plane = document.querySelector('[data-prail]');
  const pnodes = plane ? [...plane.querySelectorAll('.pnode')] : [];
  const prail = { t0: 0, len: 0, k: 0, at: [], fill: -1 };
  const prailLayout = () => {
    if (!plane || !pnodes.length) return;
    const pr = plane.getBoundingClientRect();
    const ys = pnodes.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 - pr.top; });
    const ship = pnodes.findIndex((n) => n.closest('[data-shipping]'));
    prail.t0 = ys[0];
    prail.len = Math.max(0, ys[ys.length - 1] - ys[0]);
    prail.at = ys.map((y) => y - ys[0]);
    prail.k = ship >= 0 ? prail.at[ship] : prail.len;
    plane.style.setProperty('--t0', `${prail.t0.toFixed(1)}px`);
    plane.style.setProperty('--len', `${prail.len.toFixed(1)}px`);
    plane.style.setProperty('--k', `${prail.k.toFixed(1)}px`);
    prail.fill = -1;
  };
  const prailScan = () => {
    if (!plane || !prail.len) return;
    // the head of the lane rides the 62% line of the screen
    const f = still ? prail.len : Math.max(0, Math.min(prail.len, window.innerHeight * 0.62 - (plane.getBoundingClientRect().top + prail.t0)));
    if (Math.abs(f - prail.fill) < 0.5) return;
    prail.fill = f;
    plane.style.setProperty('--fill', `${f.toFixed(1)}px`);
    plane.classList.toggle('is-shipping', f >= prail.k - 0.5);
    plane.classList.toggle('is-done', f >= prail.len - 0.5);
    pnodes.forEach((n, i) => n.classList.toggle('is-on', f >= prail.at[i] - 0.5));
  };

  if (flow) {
    flow.layout();
    prailLayout();
    if (still) {
      bands.forEach((b) => { b.classList.add('is-open'); flow.open.add(b.dataset.band); lightNodes(b.dataset.band); });
      flow.finish();
    } else {
      flow.reset();
    }
    kick();

    // a band opens as its top passes 80% of the screen, and stays open
    let sraf = 0, armed = still;
    const scan = () => {
      sraf = 0;
      const H = window.innerHeight;
      if (!still && armed) bands.forEach((b) => { if (!b.classList.contains('is-open') && b.getBoundingClientRect().top < H * 0.8) reveal(b); });
      // the pills sit on white while the white bands (the system down to the contact) are under them
      const top = sys.getBoundingClientRect().top;
      const bottom = (bands[bands.length - 1] || sys).getBoundingClientRect().bottom;
      if (top <= 40 && bottom > 40) document.body.style.setProperty('--scrim', '#FFFFFF');
      else document.body.style.removeProperty('--scrim');
      prailScan();
      kick();
    };
    on(window, 'scroll', () => { if (!sraf) sraf = requestAnimationFrame(scan); }, { passive: true });
    scan();
    if (!still) {
      // the spec opens as the hero settles, so the work is already coming down when it has
      const t = setTimeout(() => { armed = true; reveal(bands[0]); scan(); }, 420);
      off.push(() => clearTimeout(t));
    }
    off.push(() => { cancelAnimationFrame(sraf); cancelAnimationFrame(raf); document.body.style.removeProperty('--scrim'); });

    // nothing runs while the band is off screen
    const vis = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); });
    vis.observe(sys);
    off.push(() => vis.disconnect());

    // geometry follows the layout (fonts arriving, a resize, the phone's address bar)
    let rw = 0;
    const relayout = () => { flow.layout(); if (still) flow.finish(); prailLayout(); prailScan(); kick(); };
    const ro = new ResizeObserver(() => { cancelAnimationFrame(rw); rw = requestAnimationFrame(relayout); });
    ro.observe(sys);
    if (plane) ro.observe(plane);
    document.fonts?.ready.then(relayout);
    off.push(() => { ro.disconnect(); cancelAnimationFrame(rw); });

    const again = document.querySelector('[data-run-again]');
    if (again && !still) {
      again.hidden = false;
      on(again, 'click', () => { flow.reset(); kick(); });
    }
  }

  // ---------------------------------------------------------------- reveals (the windows grow out of the time line)
  const pending = new Set(document.querySelectorAll('[data-reveal]'));
  const show = (el) => { el.classList.add('is-in'); pending.delete(el); };
  if (still) {
    pending.forEach(show);
  } else {
    let rraf = 0;
    const check = () => {
      rraf = 0;
      const H = window.innerHeight;
      pending.forEach((el) => {
        const r = el.getBoundingClientRect();
        const edge = el.classList.contains('glimpse') ? r.top + r.height * (window.innerWidth < 900 ? 0.25 : 0.55) : r.top;
        if (edge < H * 1.04) show(el);
      });
      if (!pending.size) stop();
    };
    const queue = () => { if (!rraf) rraf = requestAnimationFrame(check); };
    const stop = () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    check();
    const late = [setTimeout(check, 120), setTimeout(check, 700)];
    on(document, 'r3:door-reveal', queue);
    on(document, 'r3:door-closed', queue);
    off.push(() => { stop(); cancelAnimationFrame(rraf); late.forEach(clearTimeout); });
  }

  // ---------------------------------------------------------------- the door rows, exactly as on /lab/r3/
  const rows = [...document.querySelectorAll('.srow--door')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  rows.forEach((row) => {
    const g = row.querySelector('.glimpse');
    const link = row.querySelector('a[data-door]');
    if (g && link) on(g, 'click', () => link.click());
  });
  if (!still && fine) {
    rows.forEach((row) => {
      const art = row.querySelector('.glimpse-art');
      if (!art) return;
      on(row, 'pointermove', (e) => {
        const r = row.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        art.style.setProperty('--gx', `${(-nx * 14).toFixed(1)}px`);
        art.style.setProperty('--gy', `${(-ny * 10).toFixed(1)}px`);
      });
      on(row, 'pointerleave', () => { art.style.setProperty('--gx', '0px'); art.style.setProperty('--gy', '0px'); });
    });
  }
  const quiet = new WeakSet();
  if (!fine && 'IntersectionObserver' in window) {
    const dio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (quiet.has(e.target)) {
          if (!e.isIntersecting) quiet.delete(e.target);
          e.target.classList.remove('is-open');
          return;
        }
        e.target.classList.toggle('is-open', e.isIntersecting);
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    rows.forEach((r) => dio.observe(r));
    off.push(() => dio.disconnect());
  }
  let hold = 0;
  on(document, 'r3:door-closing', (e) => {
    const row = e.target.closest?.('.srow--door');
    if (!row) return;
    quiet.add(row);
    row.classList.remove('is-open');
    row.classList.add('is-returning');
    clearTimeout(hold);
    hold = setTimeout(() => row.classList.remove('is-returning'), 900);
    if (fine) {
      row.classList.add('is-still');
      let x0 = null, y0 = null;
      const wake = () => { row.classList.remove('is-still'); row.removeEventListener('pointermove', move); row.removeEventListener('pointerleave', wake); };
      const move = (ev) => {
        if (x0 === null) { x0 = ev.clientX; y0 = ev.clientY; return; }
        if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 8) wake();
      };
      row.addEventListener('pointermove', move);
      row.addEventListener('pointerleave', wake);
    }
  });
  off.push(() => clearTimeout(hold));

  // ---------------------------------------------------------------- the form: inline errors, then a normal submit to Netlify
  const form = document.querySelector('form[name="contact"]');
  if (form) {
    on(form, 'submit', (ev) => {
      ev.preventDefault();
      form.querySelectorAll('.cf-error').forEach((n) => n.remove());
      form.querySelectorAll('[aria-invalid]').forEach((n) => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
      const fail = (input, msg) => {
        const p = document.createElement('p');
        p.className = 'cf-error';
        p.id = `${input.id}-error`;
        p.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', p.id);
        input.insertAdjacentElement('afterend', p);
      };
      const name = form.querySelector('#cf-name');
      const email = form.querySelector('#cf-email');
      const message = form.querySelector('#cf-message');
      if (!name.value.trim()) fail(name, 'Add your name.');
      if (!email.value.trim()) fail(email, 'Add your email address so I can reply.');
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) fail(email, 'That email address looks incomplete.');
      if (message.value.trim().length < 2) fail(message, 'Write a short message.');
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) { first.focus(); return; }
      form.submit();
    });
  }

  return () => off.forEach((f) => f());
});
