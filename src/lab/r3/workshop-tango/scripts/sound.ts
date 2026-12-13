// Synthesized workshop acoustics wired to the shared chrome sound switch (`chrome.js`).
// Never produces audio while shared `sound.on` is false.

import { sound } from '../../shared/chrome.js';

class WorkshopAudio {
  private getContext(): AudioContext | null {
    if (!sound.on) return null;
    const ctx = sound.context as AudioContext | null;
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  // Crisp steel ratchet pawl click while torquing (pitch rises subtly under load)
  public playRatchetTick(load = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.2 + load * 0.14, t);
    master.connect(ctx.destination);

    const len = Math.floor(ctx.sampleRate * 0.024);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 + load * 1500, t);
    bp.Q.setValueAtTime(2.6, t);

    noise.connect(bp).connect(master);
    noise.start(t);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650 + load * 650, t);
    og.gain.setValueAtTime(0.085, t);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
    osc.connect(og).connect(master);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  // Calibrated torque-wrench break click at 100% spec
  public playTorqueBreak(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.5, t);
    master.connect(ctx.destination);

    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(195, t);
    thud.frequency.exponentialRampToValueAtTime(52, t + 0.12);
    tg.gain.setValueAtTime(0.85, t);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    thud.connect(tg).connect(master);
    thud.start(t);
    thud.stop(t + 0.16);

    for (const offset of [0, 0.022]) {
      const len = Math.floor(ctx.sampleRate * 0.065);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(offset === 0 ? 2200 : 3400, t + offset);
      bp.Q.setValueAtTime(1.4, t + offset);
      src.connect(bp).connect(master);
      src.start(t + offset);
    }

    for (const [freq, amp] of [
      [2180, 0.13],
      [3640, 0.075],
    ]) {
      const r = ctx.createOscillator();
      const rg = ctx.createGain();
      r.type = 'triangle';
      r.frequency.setValueAtTime(freq, t);
      rg.gain.setValueAtTime(amp, t);
      rg.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);
      r.connect(rg).connect(master);
      r.start(t);
      r.stop(t + 0.26);
    }
  }

  // Viscous lacquer sweep when painting the yellow torque-seal witness stripe
  public playPaintStroke(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 0.44;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      const env = Math.sin((i / len) * Math.PI);
      data[i] = last * 3.2 * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(780, t);
    filter.frequency.exponentialRampToValueAtTime(1950, t + dur);
    filter.Q.setValueAtTime(1.8, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.26, t);

    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t);
  }

  // Low chassis load vibration test
  public playVibrationTest(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 0.65;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, t);
    master.gain.linearRampToValueAtTime(0.2, t + 0.08);
    master.gain.setValueAtTime(0.2, t + dur - 0.14);
    master.gain.exponentialRampToValueAtTime(0.001, t + dur);
    master.connect(ctx.destination);

    for (const [freq, type, amp] of [
      [54, 'sawtooth', 0.45],
      [108, 'triangle', 0.25],
    ] as const) {
      const o = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const og = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(210, t);
      og.gain.setValueAtTime(amp, t);
      o.connect(lp).connect(og).connect(master);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  }

  // Subtle steel drawer / bin detent click
  public playBinLatch(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.045);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.06);
  }
}

export const workshopAudio = new WorkshopAudio();
