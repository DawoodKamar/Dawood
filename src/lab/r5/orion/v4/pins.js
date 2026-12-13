import { finishes } from './metal.js';
import { raised } from './figures.js';
import { letter, signature } from './letters.js';
// Orthographic pin bed. One view per position, sorted back to front.
// Bake each material once, then move the pins by translating sprites.
const { sin, cos, PI, exp, max, min, round } = Math;
const count = [6, 24, 51];
const cols = 40,
  rows = 25;
const yaw = 0.217,
  sy = 0.812,
  dx = cos(yaw),
  dz = sin(yaw);
const w = 51,
  h = 39,
  diameter = 0.958;
const origin = 23.72;
const clamp = (t) => max(0, min(t, 1));
const ease = (t) => t * t * (3 - 2 * t);

function bed() {
  const pins=[];
  for(let j=0;j<rows;j++){
    for(let i=0;i<cols;i++){
      const x=i-19.5, z=j-12;
      const depth=-x*dz-z*dx;
      const X=x*dx-z*dz+w/2, Y=depth*sy+origin;
      const silver=count.map(n=>raised(n,i,j));
      const mark=signature(i,j);
      const type=letter(i,j);
      // After the six in the signature, each new column of three
      // represents three more form submissions per 1,000 views.
      const hot=count.map(n=>{
        const first=Math.floor(20-(n-6)/6);
        return mark||(j<3&&i>=first&&i<first+(n-6)/3);
      });
      const surface=3.35+.10*cos(.29*x+.14*z)+.14*sin(.43*z+.054*x)+.09*sin(.31*x-.32*z);
      const nameHeight=mark?4.6:type?4.85+.08*cos(x*.24):surface;
      const heights=count.map((_,k)=>silver[k]?7.4+.2*cos(.21*x+.2*z):surface+.37*sin(.31*x-.32*z));
      pins.push({i,j,X,Y,depth,heights,hot,silver,type,nameHeight});
    }
  }
  return pins.sort((a,b)=>a.depth-b.depth);
}

function shadow(ctx) {
  const layer = document.createElement('canvas');
  layer.width = ctx.canvas.width;
  layer.height = ctx.canvas.height;
  const pen = layer.getContext('2d');
  const unit = layer.width / w;
  pen.scale(unit, unit);
  for (const [x, y, blur, opacity] of [
    [0.21, 0.32, 0.52, 0.56],
    [0.7, 0.87, 1.24, 0.34],
    [1.3, 1.14, 2.3, 0.21],
  ]) {
    pen.save();
    pen.translate(w / 2 + x, origin + y);
    pen.scale(1, sy);
    pen.rotate(-yaw);
    pen.shadowBlur = blur * unit;
    pen.shadowColor = 'rgba(22,20,16,' + opacity + ')';
    pen.fillStyle = '#1e1e1c';
    pen.shadowOffsetX = 2 * layer.width;
    pen.translate(-2 * w * dx, -2 * w * dz);
    pen.fillRect(-19.84, -12.35, 39.68, 24.7);
    pen.restore();
  }
  return layer;
}

export function field(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pins = bed();
  const {iron,copper,white,plan}=finishes();
  let backdrop, scale;
  const table = Array.from({ length: cols }, () => []);
  for (const p of pins) table[p.i][p.j] = p;
  function resize() {
    const width = min(1760, round(canvas.clientWidth * min(2, max(canvas.clientWidth < 550 ? 2 : 1.42,devicePixelRatio))));
    if (!width || (width === canvas.width && backdrop)) return;
    canvas.width = width;
    canvas.height = round((width * h) / w);
    scale = width / w;
    backdrop = shadow(ctx);
  }
  // Quarter changes strike the new number from left to right. Lifting the
  // camera retracts the steel numerals and exposes all 1,000 positions.
  function draw(position = 2, px = -100, py = -100, force = 0, grid = 0, assembly = 1, punch = 0) {
    if (!backdrop) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (grid < 1) {
      ctx.globalAlpha = (1 - grid) ** 5;
      ctx.drawImage(backdrop, 0, 0);
      ctx.globalAlpha = 1;
    }
    const zoom = 1 + 0.085 * grid;
    const raw = clamp(position / 2) * 2;
    const target = round(raw);
    const from = min(1, Math.floor(raw));
    const fraction = raw - from;
    const pitch = sy + (1 - sy) * grid;
    const angle = yaw * (1 - grid);
    const horizontal = cos(angle),
      vertical = sin(angle);
    for (const p of pins) {
      const f = ease(clamp(fraction * 2.45 - (p.X / w) * 1.45));
      const relief = p.silver[from] ? 1-f : 0;
      const stroke=ease(clamp(punch*1.65-(p.X/w)*.65));
      const numeral=relief+(p.silver[from+1]?f:0);
      p.raised = (Number(p.type)*(1-stroke)+numeral*stroke)*(1-grid);
      if (assembly < 1) p.raised *= ease(clamp(2.06*assembly - (p.X/w)*1.06));
      let base = p.heights[from] + (p.heights[from+1] - p.heights[from]) * f;
      base=p.nameHeight+(base-p.nameHeight)*stroke;
      if(p.hot[target])base=4.52+.12*cos(p.i*.24);
      // A sweep through the steel hands off from the six heads in the name.
      // Silhouette and parallax are tactile. Only colour encodes a reading.
      if (assembly < 1) {
        const k = clamp(assembly * 2.06 - p.X / w * 1.06);
        base = 3 + (base - 3) * ease(k) + 1.35 * sin(k * PI);
      }
      base += (position - raw) * 4 * sin(p.X * .14);
      const y = p.Y - base;
      const r = (p.X - px) ** 2 + (y - py) ** 2;
      p.value = base + force * (2.1 * exp(-r / 11) - 0.6 * exp(-r / 53));
      p.isHot = p.hot[target];
      const x = p.i - 19.5,
        z = p.j - 12;
      p.sx = w / 2 + zoom * (x * horizontal - z * vertical) + grid * (Math.floor(p.i / 10) - 1.5) * 0.38;
      p.depth = zoom * (-x * vertical - z * horizontal);
      p.sy = origin + (20.8-origin) * grid + p.depth * pitch - grid * (Math.floor(p.j / 5) - 2) * 0.21;
    }
    if (grid !== lastGrid) pins.sort((a, b) => a.depth - b.depth);
    lastGrid = grid;
    const d = diameter * scale * zoom * (1 - 0.17 * grid),
      sw = (68 * d) / 64;
    const cap = ((.724 + .10) * d * pitch) / .724;
    for (const p of pins) {
      const { i, j, value: v } = p;
      const left = p.sx * scale - sw / 2;
      if (grid === 1) {
        ctx.drawImage(plan[Number(p.isHot)], left, p.sy * scale - sw / 2, sw, sw);
        continue;
      }
      // Neighbours above a cap occlude its softbox reflection.
      const near = (a, b) => max(0, (table[a]?.[b]?.value ?? -10) - v + 0.31);
      const shade = clamp(
        0.32 +
          0.28 * near(i - 1, j) +
          0.15 * near(i + 1, j) +
          0.14 * near(i, j - 1) +
          0.26 * near(i, j + 1) -
          0.025 * v +
          0.17 * sin(p.X * 0.29 + p.Y * 0.17),
      );
      const face = p.raised > .46 && !p.isHot;
      const sprite = p.isHot ? copper : face ? white[round(6*shade)] : iron[round(8 * (shade * (1 - grid) + grid * 0.58))];
      const lift = v * scale * (1 - grid);
      const top = p.sy * scale - lift - (pitch * d) / 2 - d / 32;
      // Only the two exposed edges need the rounded foot. The rest
      // of the bed is drawn in one drawImage call per pin.
      const bottom = !i || !j ? min((22 * d) / 64, lift * 0.5) : 0;
      const height = cap + lift - bottom;
      ctx.drawImage(sprite, 0, 0, 68, (height * (.724 + .10) * 64) / cap, left, top, sw, height);
      if (bottom) {
        ctx.drawImage(sprite, 0, sprite.height - 22, 68, 22, left, top + height - 0.5, sw, bottom + 0.5);
      }
    }
  }
  let lastGrid = 0;
  resize();
  draw();
  return { draw, resize, w, h };
}
