// Only the lake below the far shore moves. The photograph and its blue-hour
// grade are sampled once per resize and never read back during a frame.
// The moving water is adapted from kite v5 (r7); the framing and grade are new.
type Pen = CanvasRenderingContext2D;
import { drawWater, type Drop, type Tick, type Update } from './waves';
const { floor, max, min } = Math;

function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

// Where things are in the original 3648×2736 photograph, as fractions.
const ASPECT = 3648 / 2736;
const WATER = .397;   // the far waterline
const SKY = .150;     // a little sky above the tallest spire
const FOCUS = .535;   // halfway between the Fraumünster and the Grossmünster
const crops = {
  wide: { x0: 0, x1: 1, y0: .02, y1: .66 },
  phone: { x0: .22, x1: .86, y0: .02, y1: .66 },
};

/** Place the far waterline on `shore` and keep the three towers in frame. */
function photograph(pen: Pen, image: HTMLImageElement, shore: number) {
  const { width: w } = pen.canvas;
  const crop = image.naturalWidth / image.naturalHeight < 1.6 ? crops.phone : crops.wide;
  const cover = w / (ASPECT * (crop.x1 - crop.x0));
  const sky = shore / (WATER - SKY);
  const zoom = w / (ASPECT * .46);
  const scale = max(cover, min(sky, zoom));
  const half = w / (2 * scale);
  const centre = min(crop.x1 * ASPECT - half, max(crop.x0 * ASPECT + half, FOCUS * ASPECT));
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(
    image,
    w / 2 - (centre - crop.x0 * ASPECT) * scale,
    shore - (WATER - crop.y0) * scale,
    (crop.x1 - crop.x0) * ASPECT * scale,
    (crop.y1 - crop.y0) * scale,
  );
  return scale;
}

function nightSky(pen: Pen, shore: number, unit: number) {
  const { width: w, height: h } = pen.canvas;
  pen.save();
  pen.globalCompositeOperation = 'multiply';
  pen.fillStyle = '#465f8c';
  pen.fillRect(0, 0, w, h);
  pen.globalCompositeOperation = 'source-over';
  const shade = pen.createLinearGradient(0, 0, 0, h);
  const at = (y: number) => min(1, max(0, y / h));
  shade.addColorStop(0, '#0c2a52');
  shade.addColorStop(at(shore - unit * .33), '#0c2a52ee');
  shade.addColorStop(at(shore - unit * .2), '#0d2c5594');
  shade.addColorStop(at(shore - unit * .06), '#12345c4d');
  shade.addColorStop(at(shore), '#050f2c40');
  shade.addColorStop(1, '#021b3aa8');
  pen.fillStyle = shade;
  pen.fillRect(0, 0, w, h);
  // Windows and street lamps along the far shore stay fixed while their
  // reflections move. Seeded, so the town looks the same on every visit.
  let seed = 4711;
  const pick = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const dot = max(1, min(2.2, w / 820));
  for (let i = 0; i < 64; i++) {
    const x = pick() * w;
    const y = shore - (.004 + pick() * pick() * .05) * unit;
    const hue = i % 4 === 0 ? '#fff6cf' : '#ffcb74';
    pen.fillStyle = hue;
    pen.shadowBlur = 3 * dot;
    pen.shadowColor = hue;
    const n = 1 + floor(pick() * 6);
    for (let j = 0; j < n; j++) {
      pen.globalAlpha = .4 + pick() * .6;
      pen.fillRect(x + j * 3.2 * dot, y + pick() * 2 * dot, (pick() * .9 + .6) * dot, .9 * dot);
    }
  }
  pen.restore();
}

/** Each lamp on the shore lays a beam on the water. The chosen one is brighter. */
function lampLight(pen: Pen, root: HTMLElement, water: HTMLElement, key: string) {
  const { width: w, height: h } = pen.canvas;
  const box = water.getBoundingClientRect();
  if (!box.width) return;
  for (const lamp of root.querySelectorAll<HTMLElement>('[data-light]')) {
    const current = key === lamp.dataset.light;
    const dot = lamp.querySelector('.lamp')!.getBoundingClientRect();
    const centre = ((dot.left + dot.width / 2 - box.left) / box.width) * w;
    const size = min(w / 52, h / 9) * (current ? 1.7 : .7);
    pen.save();
    pen.translate(centre, -.01 * h);
    pen.scale(size, h * (current ? 1.4 : .8));
    const beam = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    beam.addColorStop(0, current ? '#fff0a6dc' : '#ffefae78');
    beam.addColorStop(1, '#ffb13b00');
    pen.fillStyle = beam;
    pen.fillRect(-1, 0, 2, 1);
    pen.restore();
  }
}

export function createSurface(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>('.lake-image')!;
  const area = root.querySelector<HTMLElement>('[data-panorama]')!;
  const water = root.querySelector<HTMLElement>('[data-water]')!;
  const still = root.querySelector<HTMLImageElement>('.picture')!;
  const grade = root.querySelector<HTMLCanvasElement>('[data-grade]')!;
  let canvas = water.querySelector('canvas')!;
  let ctx: CanvasRenderingContext2D;
  let worker: Worker | undefined;
  let busy = false;
  let queued: Tick | undefined;
  const post = (msg: Update) => worker?.postMessage(msg);
  const graded = grade.getContext('2d')!;
  const town = root.querySelector<HTMLCanvasElement>('[data-night-town]')!;
  const daylight = root.querySelector<HTMLCanvasElement>('[data-day-plate]')!;
  const paper = daylight.getContext('2d')!;
  const drops: Drop[] = [];
  let day: Uint32Array;
  let night: Uint32Array;
  let nightImage: Pen;
  let pixels: ImageData;
  let out: Uint32Array;
  let blended: Uint32Array;
  let width = 0, height = 0, ratio = 1;
  let last = 0;

  const read = (pen: Pen) => new Uint32Array(pen.getImageData(0, 0, width, height).data.buffer);
  function light(key: string) {
    if (!width) return;
    const layer = buffer(width, height);
    layer.drawImage(nightImage.canvas, 0, 0);
    lampLight(layer, root, water, key);
    night = read(layer);
    post({ night });
  }
  function resizeLocal() {
    canvas.width = width;
    canvas.height = height;
    pixels = ctx.createImageData(width, height);
    out = new Uint32Array(pixels.data.buffer);
    blended = new Uint32Array(out.length);
  }
  function local() {
    if (worker) {
      worker.terminate();
      worker = undefined;
      const replacement = canvas.cloneNode(false) as HTMLCanvasElement;
      canvas.replaceWith(replacement);
      canvas = replacement;
    }
    canvas.dataset.engine = 'local';
    ctx = canvas.getContext('2d', { alpha: false })!;
    if (width) {
      resizeLocal();
      paint(last, Number(document.documentElement.dataset.world === 'night'));
    }
  }
  // One outstanding paint at most. A busy device always receives the latest
  // drag position instead of replaying a backlog after the finger is gone.
  if (typeof Worker === 'function' && typeof canvas.transferControlToOffscreen === 'function') {
    try {
      worker = new Worker(new URL('./water.worker.ts', import.meta.url), { type: 'module' });
      worker.onerror = local;
      worker.onmessage = () => {
        if (queued) {
          post({ tick: queued });
          queued = undefined;
        } else busy = false;
      };
      const target = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: target }, [target]);
      canvas.dataset.engine = 'worker';
    } catch { local(); }
  } else local();

  function resize(key: string) {
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    const surface = water.clientHeight;
    if (!still.naturalWidth || !w || !h || !surface) return;
    // Keep the far shore at source resolution. Limit the moving pixels only.
    const scale = min(devicePixelRatio, 2, 1840 / w);
    const image = buffer(Math.round(w * scale), Math.round(h * scale));
    const shore = image.canvas.height * (1 - surface / h);
    const unit = photograph(image, still, shore);
    daylight.width = image.canvas.width;
    daylight.height = image.canvas.height;
    paper.drawImage(image.canvas, 0, 0);
    ratio = min(2, devicePixelRatio, Math.sqrt((worker && w < 800 ? 158000 : 131000) / (w * surface)));
    width = Math.round(w * ratio);
    height = Math.round(surface * ratio);
    if (!worker) resizeLocal();
    const portion = () => {
      const layer = buffer(width, height);
      layer.drawImage(image.canvas, 0, shore, image.canvas.width, image.canvas.height - shore, 0, 0, width, height);
      return layer;
    };
    day = read(portion());
    still_water(day);
    nightSky(image, shore, unit);
    grade.width = image.canvas.width;
    grade.height = image.canvas.height;
    graded.drawImage(image.canvas, 0, 0);
    town.width = image.canvas.width;
    town.height = image.canvas.height;
    town.getContext('2d')!.drawImage(image.canvas, 0, 0);
    nightImage = portion();
    const lit = buffer(width, height);
    lit.drawImage(nightImage.canvas, 0, 0);
    lampLight(lit, root, water, key);
    night = read(lit);
    post({ size: { width, height, ratio, day, night } });
    void area;
  }
  // Only water moves. Boats, buoys and the pontoon keep the sharp photograph:
  // a soft key on how blue each pixel is becomes a mask over the moving layer.
  let maskUrl = '';
  function still_water(pixels: Uint32Array) {
    const layer = buffer(width, height);
    const data = layer.createImageData(width, height);
    const alpha = new Float32Array(width * height);
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      const blue = (b - r - 22) / 34;             // water is far bluer than hulls, covers and decking
      const pale = (r + g + b - 610) / 60;        // sunlit white stays put
      alpha[i] = max(0, min(1, blue)) * (1 - max(0, min(1, pale)));
    }
    // Shrink the key by one pixel so the edge of a hull never swims.
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x;
      let a = alpha[i];
      if (x > 0) a = min(a, alpha[i - 1]);
      if (x < width - 1) a = min(a, alpha[i + 1]);
      if (y > 0) a = min(a, alpha[i - width]);
      if (y < height - 1) a = min(a, alpha[i + width]);
      data.data[i * 4 + 3] = a * 255;
    }
    layer.putImageData(data, 0, 0);
    const soft = buffer(width, height);
    soft.filter = `blur(${max(1, ratio * 1.4)}px)`;
    soft.drawImage(layer.canvas, 0, 0);
    soft.canvas.toBlob(blob => {
      if (!blob) return;
      if (maskUrl) URL.revokeObjectURL(maskUrl);
      maskUrl = URL.createObjectURL(blob);
      const target = water.querySelector('canvas')!;
      target.style.maskImage = target.style.webkitMaskImage = `url(${maskUrl})`;
      target.style.maskSize = target.style.webkitMaskSize = '100% 100%';
    });
  }
  function ripple(x: number, y: number) {
    if (drops.length === 5) drops.shift();
    drops.push({ x: x * ratio, y: y * ratio, born: last });
  }
  function paint(seconds: number, dusk: number) {
    if (!width) return;
    last = seconds;
    while (drops.length && seconds - drops[0].born > 1.9) drops.shift();
    const tick = { seconds, dusk, drops };
    if (worker) {
      if (busy) queued = tick;
      else {
        busy = true;
        post({ tick });
      }
    } else {
      drawWater(out, { width, height, ratio, day, night, blended }, tick);
      ctx.putImageData(pixels, 0, 0);
    }
  }
  return { resize, paint, ripple, light };
}
