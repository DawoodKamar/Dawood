// Optional sound, off by default. Everything is synthesised: no files.
let ctx = null;
let on = false;
let master = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4200;
  master.connect(lp).connect(ctx.destination);
  return ctx;
}

export const sound = {
  get on() { return on; },
  set(v) {
    on = v;
    try { sessionStorage.setItem('lima-sound-session', v ? '1' : '0'); } catch (e) { /* storage blocked */ }
    if (v) { ensure(); ctx && ctx.resume(); }
  },
  restore() {
    // sound stays off on every new visit; the stored value only survives page changes in a session
    try { if (sessionStorage.getItem('lima-sound-session') === '1') on = true; } catch (e) { /* storage blocked */ }
    return on;
  },
  remember() { try { sessionStorage.setItem('lima-sound-session', on ? '1' : '0'); } catch (e) { /* storage blocked */ } },
  // a water drop: a short sine that falls in pitch, with a little click on impact
  drop(size = 1) {
    if (!on || !ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    const f0 = 1500 / Math.sqrt(size), f1 = 380 / Math.sqrt(size);
    o.frequency.setValueAtTime(f0 * 0.6, t);
    o.frequency.exponentialRampToValueAtTime(f0, t + 0.012);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * Math.min(size, 1.4), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.25);
  },
  // the endpoint: a slow low swell
  swell() {
    if (!on || !ensure()) return;
    const t = ctx.currentTime;
    [110, 164.8, 220].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12 / (i + 1), t + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 2.7);
    });
  },
  tick() {
    if (!on || !ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = 2400;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.05);
  },
};
