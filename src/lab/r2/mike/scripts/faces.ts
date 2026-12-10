// Paints placard faces into canvases. These become textures on the 3D placard.
// The same faces exist as real DOM text and as static SVG for every non-WebGL path.
import type { Face } from '../data';

const S = 1024;

const ICONS: Record<string, string> = {
  flask: 'M-9 -30 h18 v4 h-4 v14 l17 30 a5 5 0 0 1 -4 8 h-36 a5 5 0 0 1 -4 -8 l17 -30 v-14 h-4 z',
  lens: 'M-6 -28 a20 20 0 1 0 0.1 0 z M-6 -19 a11 11 0 1 1 -0.1 0 z M8 4 l8 -8 l18 18 a5.6 5.6 0 0 1 -8 8 z',
  sheet: 'M-18 -30 h26 l12 12 v40 h-38 z M-10 -8 h22 v5 h-22 z M-10 2 h22 v5 h-22 z M-10 12 h14 v5 h-14 z',
  drop: 'M0 -32 c10 15 20 26 20 38 a20 20 0 0 1 -40 0 c0 -12 10 -23 20 -38 z',
  wrench:
    'M10 -30 a15 15 0 0 0 -13 21 l-25 25 a6.5 6.5 0 0 0 9 9 l25 -25 a15 15 0 0 0 20 -17 l-9 9 l-9 -2 l-2 -9 l9 -9 a15 15 0 0 0 -5 -2 z',
};

function diamond(ctx: CanvasRenderingContext2D, c: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(c, c - r);
  ctx.lineTo(c + r, c);
  ctx.lineTo(c, c + r);
  ctx.lineTo(c - r, c);
  ctx.closePath();
}

// small deterministic random, so every load paints the same wear
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawFace(face: Face, wear?: CanvasImageSource | null): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const c = S / 2;
  const R = S / 2;
  const I = R * 0.905;
  const font = (px: number) => `900 ${px}px "Big Shoulders", "Arial Narrow", sans-serif`;

  ctx.fillStyle = face.bg;
  ctx.fillRect(0, 0, S, S);

  if (face.kind === 'class9') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c - I, c);
    ctx.lineTo(c, c - I);
    ctx.lineTo(c + I, c);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#000';
    const band = (I * 2) / 13;
    for (let i = 0; i < 7; i++) ctx.fillRect(c - I + i * 2 * band, c - I, band, I);
    ctx.restore();

    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = font(R * 0.52);
    ctx.fillText('9', c, c + R * 0.69);
    ctx.fillRect(c - R * 0.125, c + R * 0.735, R * 0.25, R * 0.046);
  }

  if (face.kind === 'verb') {
    // symbol above the hinge, the verb just below it, the number in the bottom corner
    ctx.fillStyle = face.ink;
    ctx.save();
    ctx.translate(c, c - R * 0.4);
    const k = R * 0.0112;
    ctx.scale(k, k);
    ctx.fill(new Path2D(ICONS[face.icon ?? 'drop']), 'evenodd');
    ctx.restore();

    const word = (face.word ?? '').toUpperCase();
    let px = R * 0.36;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    (ctx as any).letterSpacing = '3px';
    ctx.font = font(px);
    const max = R * 1.16;
    const w = ctx.measureText(word).width;
    if (w > max) {
      px *= max / w;
      ctx.font = font(px);
    }
    ctx.fillText(word, c, c + R * 0.085 + px * 0.76);
    (ctx as any).letterSpacing = '0px';

    ctx.font = font(R * 0.3);
    ctx.fillText(face.num ?? '', c, c + R * 0.75);
  }

  if (face.kind === 'cv') {
    // the sheet symbol above the hinge, the two letters below it
    ctx.fillStyle = face.ink;
    ctx.save();
    ctx.translate(c, c - R * 0.4);
    const k = R * 0.0112;
    ctx.scale(k, k);
    ctx.fill(new Path2D(ICONS.sheet), 'evenodd');
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const px = R * 0.58;
    ctx.font = font(px);
    ctx.fillText('CV', c, c + R * 0.085 + px * 0.76);
  }

  // inner border line, as on a real placard
  ctx.strokeStyle = face.ink;
  ctx.lineWidth = R * 0.017;
  ctx.lineJoin = 'round';
  diamond(ctx, c, I);
  ctx.stroke();

  // wear: either a photographed enamel texture, or painted scuffs
  if (wear) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(wear, 0, 0, S, S);
    ctx.restore();
  }
  const rand = rng(face.id.length * 7919 + face.id.charCodeAt(0) * 31);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const len = 20 + rand() * 150;
    const a = rand() * Math.PI;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.10)';
    ctx.lineWidth = 0.6 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
    const r = 0.5 + rand() * 1.8;
    ctx.beginPath();
    ctx.arc(rand() * S, rand() * S, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return cv;
}

export function drawShadow(): HTMLCanvasElement {
  const n = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const ctx = cv.getContext('2d')!;
  ctx.filter = 'blur(14px)';
  ctx.fillStyle = '#000';
  diamond(ctx, n / 2, n * 0.33);
  ctx.fill();
  return cv;
}
