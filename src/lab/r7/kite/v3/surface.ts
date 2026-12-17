// Only the lake below the horizon moves. The still and its blue-hour grade
// are sampled once per resize, never read back during a frame.
type Pen = CanvasRenderingContext2D;
type Drop = { x: number; y: number; born: number };
const { sin, cos, abs, floor, max, min } = Math;

function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

function photograph(pen: Pen, image: HTMLImageElement) {
  const { width, height } = pen.canvas;
  const css = getComputedStyle(image);
  const w = parseFloat(css.width);
  const h = parseFloat(css.height);
  const crop = parseFloat(css.objectPosition) / 100;
  const fit = max(w / image.naturalWidth, h / image.naturalHeight);
  const fullW = fit * image.naturalWidth;
  const fullH = fit * image.naturalHeight;
  const x = -w / 2 + (w - fullW) * crop;
  pen.save();
  pen.translate(width / 2, height / 2);
  pen.scale(width / image.parentElement!.clientWidth, height / image.parentElement!.clientHeight);
  pen.rotate(-Math.PI / 60);
  pen.drawImage(image, x, -fullH / 2, fullW, fullH);
  pen.restore();
  return .5 + (x + .277 * fullW) / image.parentElement!.clientWidth;
}

function nightSky(pen: Pen, shore: number) {
  const { width: w, height: h } = pen.canvas;
  pen.save();
  pen.globalCompositeOperation = 'multiply';
  pen.fillStyle = '#384e70';
  pen.fillRect(0, 0, w, h);
  pen.globalCompositeOperation = 'source-over';
  const shade = pen.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, '#0c2a52');
  shade.addColorStop(.125, '#0c2a52e8');
  shade.addColorStop(.39, '#16406333');
  shade.addColorStop(.52, '#050f2c42');
  shade.addColorStop(1, '#021b3aa0');
  pen.fillStyle = shade;
  pen.fillRect(0, 0, w, h);
  // Distant strings of light stay fixed while their reflections move.
  let seed = 150;
  const pick = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const scale = max(1, min(2, w / 900));
  pen.scale(scale, scale);
  for (let i = 0; i < 38; i++) {
    const x = pick() * w / scale;
    const y = (shore - (.015 + pick() * .036) * h) / scale;
    const hue = i % 3 ? '#ffcd73' : '#fff8cb';
    pen.fillStyle = hue;
    pen.shadowBlur = 3 * scale;
    pen.shadowColor = hue;
    const n = 2 + floor(pick() * 7);
    for (let j = 0; j < n; j++) {
      pen.globalAlpha = .36 + pick() * .63;
      pen.fillRect(x + j * 3, y + pick() * 2, pick() + .5, .9);
    }
  }
  pen.restore();
}

function nameReflection(pen: Pen, root: HTMLElement) {
  const { width: w, height: h } = pen.canvas;
  const signature = root.querySelector<SVGSVGElement>('[data-script]:not([hidden])')!;
  const scale = min(w * .68 / 850, h * .6 / 190);
  pen.save();
  pen.translate((w - 850 * scale) / 2, h * .06 + scale * 187);
  pen.scale(scale, -scale * .94);
  pen.lineCap = 'round';
  pen.strokeStyle = '#eef7ff96';
  for (const path of signature.querySelectorAll('path')) {
    pen.lineWidth = Number(path.getAttribute('stroke-width')) * 1.65;
    pen.stroke(new Path2D(path.getAttribute('d')!));
  }
  pen.restore();
}

function nightReflection(pen: Pen, root: HTMLElement, key: string) {
  const { width: w, height: h } = pen.canvas;
  const source = root.querySelector<HTMLElement>(`[data-exhibit="${key}"]`)!;
  const photo = source.querySelector('img');
  const layer = buffer(w, h);
  layer.save();
  layer.translate(w / 2, 0);
  layer.scale(1, -1);
  const size = min(.92 * w, 3.55 * h);
  if (photo?.naturalWidth) {
    layer.drawImage(photo, -size / 2, -h * 1.1, size, h * 1.1);
  } else {
    layer.fillStyle = '#ffdfaa';
    layer.font = '400 ' + floor(min(w * .094, h * .48)) + 'px Audiowide, sans-serif';
    layer.textAlign = 'center';
    layer.fillText(source.querySelector('h2')!.textContent!, 0, -h * .17, size * .92);
  }
  layer.restore();
  layer.globalCompositeOperation = 'destination-in';
  const depth = layer.createLinearGradient(0, 0, 0, h);
  depth.addColorStop(0, '#fff0');
  depth.addColorStop(.11, '#ffffff77');
  depth.addColorStop(.74, '#ffffff16');
  depth.addColorStop(1, '#fff0');
  layer.fillStyle = depth;
  layer.fillRect(0, 0, w, h);
  const sides = layer.createLinearGradient((w-size)/2, 0, (w+size)/2, 0);
  sides.addColorStop(0, '#fff0');
  sides.addColorStop(.13, '#fff');
  sides.addColorStop(.87, '#fff');
  sides.addColorStop(1, '#fff0');
  layer.fillStyle = sides;
  layer.fillRect(0, 0, w, h);
  pen.drawImage(layer.canvas, 0, 0);
  const lamps = root.querySelectorAll<HTMLElement>('[data-light]');
  const extent = w * min(1, 68 * parseFloat(getComputedStyle(document.documentElement).fontSize) / root.clientWidth);
  lamps.forEach((lamp, i) => {
    const current = key === lamp.dataset.light;
    const center = (w - extent) / 2 + (i+.5)/lamps.length * extent;
    const size = min(w / 56, h / 11) * (current ? 1.6 : .7);
    pen.save();
    pen.translate(center, -.01 * h);
    pen.scale(size, h * (current ? 1.35 : .8));
    const beam = pen.createRadialGradient(0,0,0,0,0,1);
    beam.addColorStop(0, current ? '#fff2a9d2' : '#fff2ae7d');
    beam.addColorStop(1, '#ffb13b00');
    pen.fillStyle = beam;
    pen.fillRect(-1,0,2,1);
    pen.restore();
  });
}

// Blend packed opaque RGBA samples. Fractional source coordinates keep even
// the thin blue-pen strokes continuous between crests.
function blend(a: number, b: number, t: number) {
  const rb = (((a & 0xff00ff) * (256-t) + (b & 0xff00ff) * t) >>> 8) & 0xff00ff;
  const g = (((a & 0xff00) * (256-t) + (b & 0xff00) * t) >>> 8) & 0xff00;
  return 0xff000000 | rb | g;
}

export function createSurface(root: HTMLElement) {
  const area = root.querySelector<HTMLElement>('[data-panorama]')!;
  const water = root.querySelector<HTMLElement>('[data-water]')!;
  const still = root.querySelector<HTMLImageElement>('.picture')!;
  const grade = root.querySelector<HTMLCanvasElement>('[data-grade]')!;
  const canvas = water.querySelector('canvas')!;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const frame = grade.getContext('2d')!;
  const drops: Drop[] = [];
  let day: Uint32Array;
  let night: Uint32Array;
  let dayImage: Pen;
  let nightImage: Pen;
  let pixels: ImageData;
  let out: Uint32Array;
  let width = 0, height = 0, ratio = 1;
  let last = 0;

  function sample(pen: Pen, draw: (s: Pen) => void) {
    const layer = buffer(width, height);
    layer.drawImage(pen.canvas, 0, 0);
    draw(layer);
    return new Uint32Array(layer.getImageData(0, 0, width, height).data.buffer);
  }
  function sign() {
    if (width) day = sample(dayImage, s => nameReflection(s, root));
  }
  function light(key: string) {
    if (width) night = sample(nightImage, s => nightReflection(s, root, key));
  }
  function resize(key: string) {
    const w = area.clientWidth;
    const h = area.clientHeight;
    const surface = water.clientHeight;
    if (!still.naturalWidth || !w || !h || !surface) return;
    // Keep the actual shore at source resolution. Limit moving pixels only.
    const scale = min(devicePixelRatio, 2, 1840 / w);
    const image = buffer(Math.round(w * scale), Math.round(h * scale));
    const sun = photograph(image, still);
    root.style.setProperty('--sun-x', (sun * 100).toFixed(2) + '%');
    ratio = min(1.6, devicePixelRatio, Math.sqrt(155000 / (w * surface)));
    width = canvas.width = Math.round(w * ratio);
    height = canvas.height = Math.round(surface * ratio);
    pixels = ctx.createImageData(width, height);
    out = new Uint32Array(pixels.data.buffer);
    const horizon = image.canvas.height * (1 - surface / h);
    const portion = () => {
      const layer = buffer(width, height);
      layer.drawImage(image.canvas, 0, horizon, image.canvas.width, image.canvas.height-horizon, 0, 0, width, height);
      return layer;
    };
    dayImage = portion();
    nightSky(image, horizon);
    grade.width = image.canvas.width;
    grade.height = image.canvas.height;
    frame.drawImage(image.canvas, 0, 0);
    nightImage = portion();
    sign();
    light(key);
  }
  function ripple(x: number, y: number) {
    if (drops.length === 5) drops.shift();
    drops.push({ x:x * ratio, y:y * ratio, born:last });
  }
  function paint(seconds: number, dusk: number) {
    if (!width) return;
    last = seconds;
    const mix = Math.round(256 * dusk);
    const source = mix < 256 ? day : night;
    const crossfade = mix > 0 && mix < 256;
    while (drops.length && seconds - drops[0].born > 1.9) drops.shift();
    // Work in physical pixels. Evaluate the smooth displacement field at
    // short intervals along each row and interpolate to every source sample.
    const stride = max(4, Math.round(6 * ratio));
    let index = 0;
    for (let y = 0; y < height; y++) {
      const d = y / height;
      const f = min(1, d * 10) * ratio * (.52 + d * 1.25);
      const v = Math.log1p(d * 3) * height / ratio;
      const phase = v * .415 + seconds * 1.48;
      const angle = v * .117 - seconds * .86;
      const fine = v * 1.14 - seconds * 2.34;
      const period = 1 / (ratio * (15 + d * 33));
      let ox = 0, oy = 0;
      for (let col = 0; col <= width + stride; col += stride) {
        const u = (col - width*.5) * period;
        const wave = sin(u*.31 + angle) * 1.3 + sin(phase - u*.76) + .47 * cos(fine + u*1.44 + sin(u*.84));
        let nx = f * (sin(u + angle) * 1.45 + cos(phase + u*.6));
        let ny = f * wave * 1.6;
        for (let i = 0; i < drops.length; i++) {
          const drop = drops[i];
          const age = seconds - drop.born;
          const dx = col - drop.x;
          const dy = (y - drop.y) * 2.3;
          const radius = age * 162 * ratio;
          if (abs(dx) > radius + 54 * ratio || abs(dy) > radius + 54 * ratio) continue;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const crest = (distance - radius) / ratio;
          if (abs(crest) >= 54) continue;
          const fade = (1-age/1.9) * (1-abs(crest)/54);
          const slope = sin(crest * .235) * fade * fade * ratio / max(1, distance);
          nx += 17 * dx * slope;
          ny += 14 * dy * slope;
        }
        const sx = (nx - ox) / stride;
        const sy = (ny - oy) / stride;
        let x = col - stride;
        const end = min(width, col);
        if (x >= 0) for (; x < end; x++, index++, ox+=sx, oy+=sy) {
          const px = min(width-1.001, max(0, x + ox));
          const py = min(height-1.001, max(0, y + oy));
          const a = py | 0, b = px | 0;
          const pos = a * width + b;
          const fx = (px - b) * 256 | 0;
          const fy = (py - a) * 256 | 0;
          const top = blend(source[pos], source[pos+1], fx);
          const bottom = blend(source[pos+width], source[pos+width+1], fx);
          const rgb = blend(top, bottom, fy);
          out[index] = crossfade ? blend(rgb, night[pos], mix) : rgb;
        }
        ox = nx;
        oy = ny;
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return { resize, paint, ripple, sign, light };
}
