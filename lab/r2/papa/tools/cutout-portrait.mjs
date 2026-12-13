// Cuts the ink-wash portrait out of its paper rectangle.
// Nothing is repainted: every pixel of the figure keeps its colour, only the paper around it becomes transparent.
// Usage: node lab/r2/papa/tools/cutout-portrait.mjs <in.webp|png> <out.webp>
import sharp from 'sharp';

const [src, out] = process.argv.slice(2);
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

// paper colour: median of a border strip
const strip = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (x < 24 || x >= W - 24 || y < 24) strip.push((y * W + x) * 3);
}
const med = (c) => { const v = strip.map((i) => data[i + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
const paper = [med(0), med(1), med(2)];
console.log('paper', paper);

// ink amount per pixel: magenta ink is chromatic, paper is neutral
const ink = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);
  const dark = (paper[0] + paper[1] + paper[2] - r - g - b) / 3;
  const a = Math.max((chroma - 16) / 30, (dark - 40) / 50);
  ink[i] = Math.min(1, Math.max(0, a));
}

const blur = (srcArr, rad) => {
  // separable box blur, three passes
  let a = Float32Array.from(srcArr), b = new Float32Array(N);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) {
      let acc = 0, cnt = 0;
      for (let x = -rad; x < W; x++) {
        const xi = x + rad, xo = x - rad - 1;
        if (xi < W) { acc += a[y * W + xi]; cnt++; }
        if (xo >= 0) { acc -= a[y * W + xo]; cnt--; }
        if (x >= 0) b[y * W + x] = acc / cnt;
      }
    }
    for (let x = 0; x < W; x++) {
      let acc = 0, cnt = 0;
      for (let y = -rad; y < H; y++) {
        const yi = y + rad, yo = y - rad - 1;
        if (yi < H) { acc += b[yi * W + x]; cnt++; }
        if (yo >= 0) { acc -= b[yo * W + x]; cnt--; }
        if (y >= 0) a[y * W + x] = acc / cnt;
      }
    }
  }
  return a;
};

// close small gaps in the outline, flood the paper from the border, then pull the edge back in
const solid = new Float32Array(N);
for (let i = 0; i < N; i++) solid[i] = ink[i] > 0.9 ? 1 : 0;
const grown = blur(solid, 9);
const wall = new Uint8Array(N);
for (let i = 0; i < N; i++) wall[i] = grown[i] > 0.2 ? 1 : 0;
const outside = new Uint8Array(N);
const stack = [];
for (let x = 0; x < W; x++) { stack.push(x); }
for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
while (stack.length) {
  const i = stack.pop();
  if (outside[i] || wall[i]) continue;
  outside[i] = 1;
  const x = i % W, y = (i / W) | 0;
  if (x > 0) stack.push(i - 1);
  if (x < W - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - W);
  if (y < H - 1) stack.push(i + W);
}
const inside = new Float32Array(N);
for (let i = 0; i < N; i++) inside[i] = outside[i] ? 0 : 1;
const shrunk = blur(inside, 9);
const body = new Float32Array(N);
for (let i = 0; i < N; i++) body[i] = shrunk[i] > 0.8 ? 1 : 0;
// the sunlit forehead has almost no outline, so the flood leaks into it: mark that highlight as part of the head
const patch = [[284, 256], [296, 238], [309, 194], [331, 154], [357, 127], [420, 140], [400, 262]].map(([x, y]) => [x * W / 864, y * H / 1152]);
const inPoly = (x, y) => {
  let c = false;
  for (let i = 0, j = patch.length - 1; i < patch.length; j = i++) {
    const [xi, yi] = patch[i], [xj, yj] = patch[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
for (let y = 100; y < 270; y++) for (let x = 280; x < 440; x++) if (inPoly(x, y)) body[y * W + x] = 1;
const bodySoft = blur(body, 1);

// alpha: the solid figure, plus the soft washes that bleed out of it
const outBuf = Buffer.alloc(N * 4);
const target = [0xee, 0xf2, 0xf1];
for (let i = 0; i < N; i++) {
  const a = Math.max(bodySoft[i], Math.min(1, ink[i] * 1.15));
  for (let c = 0; c < 3; c++) {
    // shift the paper white to the page colour so highlights sit flush in the water
    outBuf[i * 4 + c] = Math.max(0, Math.min(255, Math.round(data[i * 3 + c] * target[c] / paper[c])));
  }
  outBuf[i * 4 + 3] = Math.round(a * 255);
}
await sharp(outBuf, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 88, alphaQuality: 90 }).toFile(out);
await sharp(outBuf, { raw: { width: W, height: H, channels: 4 } }).flatten({ background: '#DB0F76' }).png().toFile(out.replace(/\.webp$/, '-check.png'));
console.log('wrote', out);
