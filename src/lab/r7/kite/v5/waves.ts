// This part depends only on a pair of prepared pixel buffers and the user's
// current gesture. It also works on browsers without a worker canvas.
export type Drop = {x:number; y:number; born:number};
export type Textures = { day:Uint32Array; night:Uint32Array; width:number; height:number; ratio:number; blended?:Uint32Array };
export type Tick = { seconds:number; dusk:number; drops:Drop[] };
export type Update =
  | { canvas:OffscreenCanvas }
  | { size:Textures }
  | { day:Uint32Array }
  | { night:Uint32Array }
  | { tick:Tick };
const {min,max,abs,sin,cos} = Math;

// Blend packed opaque RGBA samples. Fractional source coordinates keep even
// the thin blue-pen strokes continuous between crests.
function blend(a: number, b: number, t: number) {
  const rb = (((a & 0xff00ff) * (256-t) + (b & 0xff00ff) * t) >>> 8) & 0xff00ff;
  const g = (((a & 0xff00) * (256-t) + (b & 0xff00) * t) >>> 8) & 0xff00;
  return 0xff000000 | rb | g;
}

export function drawWater(out:Uint32Array, textures:Textures, frame:Tick) {
  const {width,height,ratio,day,night}=textures;
  const {seconds,dusk,drops}=frame;
  const mix = Math.round(256 * dusk);
  let source = mix < 256 ? day : night;
  // Blend before sampling, so both reflections have subpixel edges all the
  // way through a sunset, even when the direction changes under a finger.
  if (mix > 0 && mix < 256) {
    source = textures.blended ??= new Uint32Array(out.length);
    for (let i=0;i<source.length;i++) source[i]=blend(day[i],night[i],mix);
  }
  // Work in physical pixels. Evaluate the smooth displacement field at
  // short intervals along each row and interpolate to every source sample.
  const stride = max(4, Math.round(6 * ratio));
  let index = 0;
  for (let y = 0; y < height; y++) {
    const d = y / height;
    const f = min(1, d * 10) * ratio * (.39 + d * 1.04);
    const v = Math.log1p(d * 3) * height / ratio;
    const phase = v * .275 + seconds * 1.48;
    const angle = v * .117 - seconds * .86;
    const fine = v * .675 - seconds * 2.34;
    const period = 1 / (ratio * (15 + d * 33));
    let ox = 0, oy = 0;
    for (let col = 0; col <= width + stride; col += stride) {
      const u = (col - width*.5) * period;
      const wave = sin(u*.31 + angle) * 1.3 + sin(phase - u*.76) + .23 * cos(fine + u*1.44 + sin(u*.84));
      let nx = f * (sin(u + angle) * 1.45 + cos(phase + u*.6));
      let ny = f * wave * 1.29;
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
        out[index] = blend(top, bottom, fy);
      }
      ox = nx;
      oy = ny;
    }
  }
}
