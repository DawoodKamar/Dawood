// The hero panel. It replays a recorded stream of JSON lines at a fixed token rate and draws each element while
// its line is still arriving: a chart frame as soon as the stream says "chart", a title that types itself, a reading
// the moment its number is complete. The page is server-rendered in the finished state; this takes over from there.
import { RATE, tokenize, partial, place } from './stream-core.js';

const FIRST_TOKEN = 380; // ms of "waiting" before the first token, as with a real model
const SEG = 320;         // ms for a line segment to reach a new reading

const h = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const SVG = 'http://www.w3.org/2000/svg';

export function mountStream(panel, { reduced = false, play = true } = {}) {
  const lines = JSON.parse(panel.dataset.stream || '[]');
  const raw = panel.querySelector('[data-raw]');
  const out = panel.querySelector('[data-out]');
  const status = panel.querySelector('[data-status]');
  const tok = panel.querySelector('[data-tok]');
  const secs = panel.querySelector('[data-secs]');
  const replay = panel.querySelector('[data-replay]');
  if (!lines.length || !raw || !out) return () => {};

  // the recording: every token knows its line; a line break is a token too
  const tape = [];
  lines.forEach((l, i) => {
    if (i) tape.push({ line: i, text: '', br: true });
    tokenize(l).forEach((t) => tape.push({ line: i, text: t }));
  });
  const total = tape.length;

  let raf = 0;
  let t0 = 0;
  let sent = 0;
  let buf = [];       // text received so far, per line
  let rawNodes = [];  // one node per line in the raw pane
  let els = [];       // one renderer per line in the "what you see" pane
  let tweens = [];
  let caret = null;
  let running = false;

  const setState = (s, label) => { panel.dataset.state = s; if (status) status.textContent = label; };
  const meter = (n, ms) => {
    if (tok) tok.textContent = String(n);
    if (secs) secs.textContent = (ms / 1000).toFixed(1);
  };

  // ---------------------------------------------------------------- the elements
  function chartEl() {
    const root = h('div', 'w-el w-chart');
    root.setAttribute('role', 'img');
    const title = h('p', 'w-el-title');
    const read = h('p', 'w-chart-read');
    const now = h('b', 'w-chart-now');
    const from = h('span', 'w-chart-from');
    read.append(now, from);
    const plot = h('div', 'w-plot');
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    plot.append(svg);
    root.append(title, read, plot);
    let framed = false;
    let drawn = 0;
    let note = null;
    let last = null;
    let lastLabels = [];
    return {
      root,
      update(m, instant) {
        if (m.title != null && title.textContent !== m.title) title.textContent = m.title;
        const unit = m.$open === 'unit' ? '' : (m.unit || '');
        // the frame needs both domains before anything can be placed
        const ready = Array.isArray(m.x) && m.x.length === 2 && Array.isArray(m.y) && m.y.length === 2 && m.$open !== 'x' && m.$open !== 'y';
        if (ready && !framed) {
          framed = true;
          const [y0, y1] = m.y;
          for (let v = y0; v < y1; v += 2) {
            const g = h('span', `w-grid-l${v === y0 ? ' is-base' : ''}`);
            g.style.top = `${place(m, [m.x[0], v]).top}%`;
            g.append(h('em', '', `${v}${unit}`));
            plot.insertBefore(g, svg);
          }
        }
        const pts = ready && Array.isArray(m.points) ? m.points : [];
        const closed = m.$open !== 'points' && 'points' in m;
        for (; drawn < pts.length; drawn++) {
          const p = pts[drawn];
          const at = place(m, p);
          const edge = drawn === 0 ? 'start' : 'mid';
          if (last) {
            const seg = document.createElementNS(SVG, 'line');
            seg.setAttribute('class', 'w-seg');
            seg.setAttribute('x1', last.left); seg.setAttribute('y1', last.top);
            if (instant) { seg.setAttribute('x2', at.left); seg.setAttribute('y2', at.top); } else {
              seg.setAttribute('x2', last.left); seg.setAttribute('y2', last.top);
              tweens.push({ seg, a: last, b: at, t: performance.now() });
            }
            svg.append(seg);
            plot.querySelector('.w-pt.is-now')?.classList.remove('is-now');
          }
          const dot = h('i', 'w-pt is-now');
          dot.style.cssText = `left:${at.left}%;top:${at.top}%`;
          const v = h('span', 'w-pt-v', `${p[1]}${unit}`);
          v.dataset.edge = edge;
          v.style.cssText = `left:${at.left}%;top:${at.top}%`;
          const q = h('span', 'w-pt-q', p[0]);
          q.dataset.edge = edge;
          q.style.left = `${at.left}%`;
          // a reading waits for the line to reach it
          if (last && !instant) [dot, v, q].forEach((n) => { n.style.animationDelay = `${SEG - 80}ms`; });
          plot.append(dot, v, q);
          lastLabels = [v, q];
          now.textContent = `${p[1]}${unit}`;
          if (drawn > 0) from.textContent = `from ${pts[0][1]}${unit}`;
          last = at;
        }
        // once the list has closed, the last reading sits against the right edge
        if (closed && pts.length > 1) lastLabels.forEach((n) => { n.dataset.edge = 'end'; });
        if (m.note && m.$open !== 'note' && !note) { note = h('span', 'w-chart-note', m.note); read.append(note); }
        if (m.$done && pts.length) root.setAttribute('aria-label', `${m.title}: ${pts.map((p) => `${p[1]}${unit} in ${p[0]}`).join(', ')}. ${m.note || ''}`);
      },
    };
  }
  function statEl() {
    const root = h('div', 'w-el w-stat');
    const v = h('p', 'w-stat-v');
    const l = h('p', 'w-stat-l');
    root.append(v, l);
    return {
      root,
      update(m) {
        // a value shows only once it is whole; a label may type itself
        if (m.value != null && m.$open !== 'value' && v.textContent !== m.value) v.textContent = m.value;
        if (m.label != null && l.textContent !== m.label) l.textContent = m.label;
      },
    };
  }
  const KINDS = { chart: chartEl, stat: statEl };

  function renderLine(i, instant) {
    const m = partial(buf[i] || '');
    if (!m) return;
    if (!els[i]) {
      // nothing is drawn until the stream has said what the element is
      if (!m.el || m.$open === 'el' || !KINDS[m.el]) return;
      els[i] = KINDS[m.el]();
      out.append(els[i].root);
    }
    els[i].root.classList.toggle('is-streaming', !m.$done);
    els[i].update(m, instant);
  }

  // ---------------------------------------------------------------- the tape
  function reset() {
    cancelAnimationFrame(raf);
    raw.textContent = '';
    out.textContent = '';
    buf = []; rawNodes = []; els = []; tweens = [];
    sent = 0;
    caret = h('i', 'w-caret');
  }
  function feed(upTo, instant) {
    const dirty = new Set();
    for (; sent < upTo; sent++) {
      const t = tape[sent];
      if (t.br) { rawNodes[t.line - 1]?.classList.add('is-done'); continue; }
      if (!rawNodes[t.line]) { rawNodes[t.line] = h('span', 'w-raw-line'); raw.append(rawNodes[t.line]); buf[t.line] = ''; }
      buf[t.line] += t.text;
      if (instant) rawNodes[t.line].textContent = buf[t.line];
      else rawNodes[t.line].append(h('b', '', t.text));
      dirty.add(t.line);
    }
    dirty.forEach((i) => renderLine(i, instant));
    if (!instant && rawNodes.length) rawNodes[rawNodes.length - 1].append(caret);
  }
  function tween(now) {
    tweens = tweens.filter((w) => {
      const k = Math.min(1, (now - w.t) / SEG);
      const e = 1 - (1 - k) ** 3;
      w.seg.setAttribute('x2', w.a.left + (w.b.left - w.a.left) * e);
      w.seg.setAttribute('y2', w.a.top + (w.b.top - w.a.top) * e);
      return k < 1;
    });
  }
  function finish(ms) {
    cancelAnimationFrame(raf);
    running = false;
    feed(total, true);
    tween(Infinity);
    caret?.remove();
    rawNodes.forEach((n) => n.classList.add('is-done'));
    meter(total, ms ?? (total / RATE) * 1000);
    setState('done', 'Done');
    out.setAttribute('aria-busy', 'false');
  }
  function frame(now) {
    const ms = now - t0;
    if (ms >= 0) {
      const due = Math.min(total, Math.floor((ms / 1000) * RATE) + 1);
      if (due > sent) {
        if (!sent) setState('streaming', 'Streaming');
        feed(due, false);
      }
      meter(sent, ms);
    }
    tween(now);
    if (sent >= total && !tweens.length) {
      running = false;
      caret?.remove();
      rawNodes[rawNodes.length - 1]?.classList.add('is-done');
      meter(total, (total / RATE) * 1000);
      setState('done', 'Done');
      out.setAttribute('aria-busy', 'false');
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    reset();
    out.classList.add('is-live');
    out.setAttribute('aria-busy', 'true');
    setState('waiting', 'Waiting');
    meter(0, 0);
    running = true;
    t0 = performance.now() + FIRST_TOKEN;
    raf = requestAnimationFrame(frame);
  }

  // The stream starts as soon as the panel shows on screen (on a phone only its header does at first, and the token
  // count ticking there is the cue to scroll). Out of sight again, or in a hidden tab, it simply completes.
  let armed = false;
  const hasIO = 'IntersectionObserver' in window;
  const io = hasIO ? new IntersectionObserver((es) => {
    if (running && !es[es.length - 1].isIntersecting) finish();
  }, { threshold: 0 }) : null;
  const seen = hasIO ? new IntersectionObserver((es) => {
    if (armed && es[es.length - 1].isIntersecting) { armed = false; seen.disconnect(); start(); }
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0 }) : null;
  io?.observe(panel);
  seen?.observe(panel);
  const onVis = () => { if (running && document.hidden) finish(); };
  document.addEventListener('visibilitychange', onVis);
  const onReplay = () => { if (reduced) { reset(); finish(); return; } start(); };
  replay?.addEventListener('click', onReplay);

  // with reduced motion the finished, server-rendered state stays exactly as it is
  if (play && !reduced) {
    if (io) {
      // empty and waiting until it is seen
      reset();
      out.classList.add('is-live');
      setState('waiting', 'Waiting');
      meter(0, 0);
      armed = true;
    } else start();
  }

  return () => {
    cancelAnimationFrame(raf);
    io?.disconnect();
    seen?.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    replay?.removeEventListener('click', onReplay);
  };
}
