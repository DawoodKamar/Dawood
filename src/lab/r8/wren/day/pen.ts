// Pen strokes, generated at build time. A seeded wobble keeps every mark a
// little uneven, like a hand, and identical on every build.
function seeded(seed: number) {
  let s = seed % 2147483647;
  return () => ((s = (s * 48271) % 2147483647) / 2147483647) * 2 - 1;
}
const n = (v: number) => Math.round(v * 10) / 10;

/** A loop drawn round something, starting top left and overshooting its start. */
export function ring(cx: number, cy: number, rx: number, ry: number, seed = 1) {
  const r = seeded(seed * 7919 + 13);
  const points: [number, number][] = [];
  const turns = 1.12, steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = (-0.62 + (i / steps) * turns) * Math.PI * 2;
    const grow = 1 + (i / steps) * .07;
    points.push([cx + Math.cos(t) * rx * grow * (1 + r() * .035), cy + Math.sin(t) * ry * grow * (1 + r() * .06)]);
  }
  return smooth(points);
}

/** A strike or underline from (x1,y) to (x2,y) with a slight rise and waver. */
export function stroke(x1: number, y1: number, x2: number, y2: number, seed = 1, waver = .035) {
  const r = seeded(seed * 104729 + 7);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const points: [number, number][] = [];
  const steps = Math.max(3, Math.round(length / 70));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + r() * length * waver * (i === 0 || i === steps ? .3 : 1)]);
  }
  return smooth(points);
}

/** A tall bracket on the left of a block, pointing left. */
export function bracket(x: number, y1: number, y2: number, depth = 26, seed = 1) {
  const r = seeded(seed * 31337 + 3);
  const mid = (y1 + y2) / 2 + r() * 6;
  const j = () => r() * 3;
  return `M${n(x + depth + j())} ${n(y1)}C${n(x + j())} ${n(y1 + 4)} ${n(x + depth * .9)} ${n(mid - 22)} ${n(x - depth * .45)} ${n(mid)}C${n(x + depth * .9)} ${n(mid + 22)} ${n(x + j())} ${n(y2 - 4)} ${n(x + depth + j())} ${n(y2)}`;
}

/** A tick, the mark of something approved. */
export function tick(x: number, y: number, size = 24) {
  return `M${n(x)} ${n(y + size * .55)}C${n(x + size * .18)} ${n(y + size * .62)} ${n(x + size * .3)} ${n(y + size * .85)} ${n(x + size * .38)} ${n(y + size)}C${n(x + size * .55)} ${n(y + size * .5)} ${n(x + size * .85)} ${n(y + size * .12)} ${n(x + size * 1.15)} ${n(y - size * .08)}`;
}

/** Catmull-Rom through the points, written as cubic Béziers. */
function smooth(points: [number, number][]) {
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}
