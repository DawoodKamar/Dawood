// Only the lake below the horizon moves. The still and its blue-hour grade
// are sampled once per resize, never read back during a frame.
type Pen = CanvasRenderingContext2D;
import { drawWater, type Drop, type Tick, type Update } from '../v7/waves';
const { floor, max, min } = Math;

function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

function photograph(pen: Pen, image: HTMLImageElement, shore: number) {
  const { width: w, height: h } = pen.canvas;
  const aspect=image.naturalWidth/image.naturalHeight;
  const isStack=image.currentSrc.includes('stack-');
  const city=image.currentSrc.includes('spires-');
  const narrow=image.currentSrc.includes('-phone');
  // Align the different waterfronts just above the moving surface.
  const opera = narrow ? min(.542, .469 + .096*h/w) : min(.564, .461 + .44*h/w);
  const y=isStack ? (narrow ? .593 : .614) : city ? (narrow ? .606 : .625) : opera;
  const reserve=isStack ? 1.16 : 1;
  const width=max(w*(isStack ? (narrow?1.065:1.293) : 1.002),aspect*max(shore/y,(h-shore)/(1-y))*reserve);
  const height=width/aspect;
  pen.save();
  if(isStack){
    pen.translate((narrow?.5:.27)*w,shore);
    pen.rotate(-.051);
    pen.drawImage(image,-width*(narrow?.5:.232),-height*y,width,height);
  }else{
    pen.drawImage(image,(w-width)/2,shore-height*y,width,height);
  }
  pen.restore();
  return isStack ? shore : shore - height*(city ? .045 : .022);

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
  shade.addColorStop(.45, '#16406333');
  shade.addColorStop(.59, '#050f2c42');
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
  const signature = root.querySelector<HTMLElement>('[data-signature=day] [data-script]:not([hidden])')!;
  const scale = min(w * .68 / 850, h * .57 / 190);
  pen.save();
  pen.translate((w - 850 * scale) / 2, h * .105 + scale * 187);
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
  const photo = source.querySelector<HTMLImageElement>('[data-use]:not([hidden]) img[data-table]:not([hidden])')
    ?? source.querySelector<HTMLImageElement>('[data-site-image]:not([hidden]) img, img[data-reflect]');
  const layer = buffer(w, h);
  layer.save();
  layer.translate(w / 2, 0);
  layer.scale(1, -1);
  const size = min(.92 * w, 3.55 * h);
  // Mirror the marks themselves, without putting upside-down headings
  // behind Play water and Day job. Build each strip once per interaction.
  const open=source.querySelector('[data-use]:not([hidden])');
  if (key==='run' && open) {
    const bars=source.querySelectorAll<HTMLElement>('.weeks i');
    const step=size*.85/bars.length;
    bars.forEach((bar,i)=>{
      const extent=parseFloat(bar.style.getPropertyValue('--v'))/100;
      layer.fillStyle=bar.classList.contains('changed')?'#a4eaea':i<12?'#ffdf9f':'#a3c9e9';
      layer.fillRect(-size*.425+step*i,-h*.07,step*.66,-h*.72*extent);
    });
  } else if (key==='mac') {
    const bars=source.querySelectorAll<HTMLElement>('.sound i');
    const span=size*.45;
    const step=span/bars.length;
    bars.forEach((item,i)=>{
      const height=parseFloat(item.style.height)/30*h*.56;
      layer.fillStyle='#ffdf9f';
      layer.fillRect(-span*.5+step*i,-h*.33+height/2,step*.52,-height);
    });
  } else if (photo?.matches('[data-reflect], [data-table]') && photo.naturalWidth) {
    layer.drawImage(photo, -size*.45, -h*.74, size*.9, h*.72);
    if(key==='trucks'){
      const road=source.querySelector<HTMLImageElement>('img[data-ink-copy]');
      if(road?.naturalWidth)layer.drawImage(road,-size*.45,-h*.74,size*.9,h*.72);
    }
  } else if (photo?.naturalWidth) {
    layer.drawImage(photo, -size / 2, -h * 1.1, size, h * 1.1);
  }
  layer.restore();
  layer.globalCompositeOperation = 'destination-in';
  const depth = layer.createLinearGradient(0, 0, 0, h);
  depth.addColorStop(0, '#fff0');
  depth.addColorStop(.11, '#ffffff65');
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
    pen.translate(center, .135 * h);
    pen.scale(size, h * (current ? .95 : .68));
    const beam = pen.createRadialGradient(0,0,0,0,0,1);
    beam.addColorStop(0, current ? '#fff2a9d2' : '#fff2ae7d');
    beam.addColorStop(1, '#ffb13b00');
    pen.fillStyle = beam;
    pen.fillRect(-1,-.15,2,1.15);
    pen.restore();
  });
}

export function createSurface(root: HTMLElement) {
  const area = root.querySelector<HTMLElement>('[data-panorama]')!;
  const water = root.querySelector<HTMLElement>('[data-water]')!;
  const still = root.querySelector<HTMLImageElement>('.picture')!;
  const grade = root.querySelector<HTMLCanvasElement>('[data-grade]')!;
  let canvas = water.querySelector('canvas')!;
  let ctx: CanvasRenderingContext2D;
  let worker: Worker | undefined;
  let busy = false;
  let queued: Tick | undefined;
  const post = (msg:Update) => worker?.postMessage(msg);
  const frame = grade.getContext('2d')!;
  const daylight = root.querySelector<HTMLCanvasElement>('[data-day-plate]')!;
  const paper = daylight.getContext('2d')!;
  const drops: Drop[] = [];
  let day: Uint32Array;
  let night: Uint32Array;
  let dayImage: Pen;
  let nightImage: Pen;
  let pixels: ImageData;
  let out: Uint32Array;
  let blended: Uint32Array;
  let width = 0, height = 0, ratio = 1;
  let last = 0;

  function sample(pen: Pen, draw: (s: Pen) => void) {
    const layer = buffer(width, height);
    layer.drawImage(pen.canvas, 0, 0);
    draw(layer);
    return new Uint32Array(layer.getImageData(0, 0, width, height).data.buffer);
  }
  function sign() {
    if (!width) return;
    day = signed();
    post({day});
  }
  function signed() {
    // Keep the thin strokes of the reflection open even on a 1× display.
    const ink=buffer(width*2,height*2);
    nameReflection(ink,root);
    return sample(dayImage,s=>{
      s.imageSmoothingQuality='high';
      s.drawImage(ink.canvas,0,0,width,height);
    });
  }
  function light(key: string) {
    if (!width) return;
    night = sample(nightImage, s => nightReflection(s, root, key));
    post({night});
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
    ctx = canvas.getContext('2d',{alpha:false})!;
    if (width) {
      resizeLocal();
      paint(last,Number(document.documentElement.dataset.world==='night'));
    }
  }
  // One outstanding paint at most. A busy device always receives the latest
  // drag position instead of replaying a backlog after the finger is gone.
  if (typeof Worker === 'function' && typeof canvas.transferControlToOffscreen === 'function') {
    try {
      worker = new Worker(new URL('../v7/water.worker.ts',import.meta.url),{type:'module'});
      worker.onerror = local;
      worker.onmessage = () => {
        if (queued) {
          post({tick:queued});
          queued=undefined;
        } else busy=false;
      };
      const target = canvas.transferControlToOffscreen();
      worker.postMessage({canvas:target},[target]);
      canvas.dataset.engine = 'worker';
    } catch { local(); }
  } else local();
  function resize(key: string) {
    const w = area.clientWidth;
    const h = area.clientHeight;
    const surface = water.clientHeight;
    if (!still.naturalWidth || !w || !h || !surface) return;
    // Keep the actual shore at source resolution. Limit moving pixels only.
    const scale = min(devicePixelRatio, 3, 3280 / w);
    const image = buffer(Math.round(w * scale), Math.round(h * scale));
    const horizon = image.canvas.height * (1 - surface / h);
    const coast=photograph(image, still, horizon);
    daylight.width = image.canvas.width;
    daylight.height = image.canvas.height;
    paper.drawImage(image.canvas,0,0);
    ratio = min(2, devicePixelRatio, Math.sqrt((worker && w<800 ? 158000 : 131000) / (w * surface)));
    width = Math.round(w * ratio);
    height = Math.round(surface * ratio);
    if (!worker) resizeLocal();
    const portion = () => {
      const layer = buffer(width, height);
      layer.drawImage(image.canvas, 0, horizon, image.canvas.width, image.canvas.height-horizon, 0, 0, width, height);
      return layer;
    };
    dayImage = portion();
    nightSky(image, coast);
    grade.width = image.canvas.width;
    grade.height = image.canvas.height;
    frame.drawImage(image.canvas, 0, 0);
    nightImage = portion();
    day = signed();
    night = sample(nightImage, s => nightReflection(s, root, key));
    post({size:{width,height,ratio,day,night}});
  }
  function ripple(x: number, y: number) {
    if (drops.length === 5) drops.shift();
    drops.push({ x:x * ratio, y:y * ratio, born:last });
  }
  function paint(seconds: number, dusk: number) {
    if (!width) return;
    last = seconds;
    while (drops.length && seconds - drops[0].born > 1.9) drops.shift();
    const tick = {seconds,dusk,drops};
    if (worker) {
      if (busy) queued = tick;
      else {
        busy=true;
        post({tick});
      }
    } else {
      drawWater(out, {width,height,ratio,day,night,blended}, tick);
      ctx.putImageData(pixels,0,0);
    }
  }
  return { resize, paint, ripple, sign, light };
}

