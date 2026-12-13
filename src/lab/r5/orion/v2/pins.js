import { raised } from './figures.js';
// Orthographic pin bed. One view per position, sorted back to front.
// Bake each material once, then move the pins by translating sprites.
const { sin, cos, PI, exp, max, min, round } = Math;
const count = [6, 24, 51];
const cols = 40,
  rows = 25;
const yaw = 0.344,
  sy = 0.724,
  dx = cos(yaw),
  dz = sin(yaw);
const w = 51,
  h = 39,
  diameter = 0.958;
const origin = 23.5;
const bell = (t) => exp(-t * t);
const clamp = (t) => max(0, min(t, 1));
const ease = (t) => t * t * (3 - 2 * t);

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [a, b] of stops) g.addColorStop(a, b);
  ctx.fillStyle = g;
}

function material(hot, shade, overhead = false) {
  const sprite = document.createElement('canvas');
  const s = 64,
    long = (overhead ? 1 : 24) * s;
  sprite.width = s + 4;
  sprite.height = long + 4;
  const ctx = sprite.getContext('2d');
  ctx.translate(2, 2);
  ctx.scale(s, s);
  const radius = overhead ? 0.5 : sy / 2;
  function ellipse(y, r = 1) {
    ctx.beginPath();
    ctx.ellipse(0.5, y, 0.5 * r, radius * r, 0, 0, 2 * PI);
  }
  if (!overhead) {
    ctx.beginPath();
    ctx.moveTo(0, radius);
    ctx.arcTo(0, 0, 0.5, 0, 0.25);
    ctx.lineTo(1, radius);
    ctx.ellipse(0.5, 24 - radius, 0.5, radius, 0, 0, PI);
    ctx.closePath();
    gradient(
      ctx,
      0,
      0,
      1,
      0,
      hot
        ? [
            [0, '#bd3002'],
            [0.08, '#ff6f0c'],
            [0.19, '#ff9c33'],
            [0.23, '#ff7212'],
            [0.49, '#ff4800'],
            [0.73, '#dd2c00'],
            [0.9, '#922205'],
            [1, '#fe6309'],
          ]
        : [
            [0, '#141619'],
            [0.055, '#37393b'],
            [0.13, '#4c5155'],
            [0.22, '#34373c'],
            [0.35, '#282a2e'],
            [0.62, '#14161a'],
            [0.84, '#070809'],
            [0.96, '#1c1f22'],
            [1, '#434446'],
          ],
    );
    ctx.fill();
    ctx.save();
    ctx.clip();
    gradient(ctx, 0, 0, 0, 24, [
      [0, '#0000'],
      [0.14, '#090c110e'],
      [0.6, '#0202084d'],
      [1, '#090a0eaa'],
    ]);
    ctx.fill();
    ctx.restore();
    ellipse(radius + 0.04);
    gradient(
      ctx,
      0,
      0,
      1,
      sy,
      hot
        ? [
            [0, '#ffdc7d'],
            [0.4, '#ff7a19'],
            [0.8, '#eb3e00'],
            [1, '#a32504'],
          ]
        : [
            [0, '#e6e7e5'],
            [0.4, '#797b7a'],
            [0.8, '#3c3e42'],
            [1, '#18191b'],
          ],
    );
    ctx.fill();
  }
  ellipse(radius);
  gradient(
    ctx,
    0,
    0,
    0.2,
    sy,
    hot
      ? [
          [0, '#fff3b1'],
          [0.43, '#ff9b28'],
          [1, '#ff5714'],
        ]
      : [
          [0, '#c0c5c8'],
          [0.45, '#717679'],
          [1, '#27282a'],
        ],
  );
  ctx.fill();
  ellipse(radius + 0.015, 0.921);
  gradient(
    ctx,
    0.8,
    0.1,
    0.23,
    sy,
    hot
      ? [
          [0, '#ff680b'],
          [0.47, '#ff7612'],
          [1, '#ff9a36'],
        ]
      : [
          [0, '#76797e'],
          [0.45, '#8e9196'],
          [1, '#a5a8ae'],
        ],
  );
  ctx.fill();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(3,5,7,' + shade + ')';
  ctx.fillRect(-1, -1, 3, 26);
  return sprite;
}

// A third finish, white metal, is legible in outline even without colour.
function nickel(shade){
  const cap = material(false,0);
  const c = cap.getContext('2d');
  c.resetTransform();
  c.globalCompositeOperation='source-atop';
  gradient(c,0,0,68,0,[
    [0,'#54565a'],[.09,'#a5a7a4'],[.18,'#e0e1da'],[.22,'#f6f6ee'],[.34,'#c5c7bf'],
    [.57,'#a4a6a2'],[.77,'#565b5e'],[.9,'#323338'],[.97,'#838685'],[1,'#ababa8']
  ]);
  c.fillRect(0,0,68,cap.height);
  const line=(r,y,stops)=>{
    c.beginPath();
    c.ellipse(34,y+32*sy,r,r*sy,0,0,Math.PI*2);
    gradient(c,5,6,54,65*sy,stops);c.fill();
  };
  line(32,5,[[0,'#edede6'],[.8,'#797b7b'],[1,'#4a5050']]);
  line(32,2,[[0,'#ffffff'],[.49,'#e4e5e4'],[1,'#888886']]);
  line(29,3,[[0,'#d1d3d1'],[.56,'#e9e9e4'],[1,'#f9f9f4']]);
  c.fillStyle='rgba(15,18,22,'+shade+')';
  c.fillRect(0,0,68,cap.height);
  return cap;
}

function bed() {
  const pins=[];
  for(let j=0;j<rows;j++){
    for(let i=0;i<cols;i++){
      const x=i-19.5, z=j-12;
      const depth=-x*dz-z*dx;
      const X=x*dx-z*dz+w/2, Y=depth*sy+origin;
      const silver=count.map(n=>raised(n,i,j));
      // The front edge has three ranks. Each lit column counts three
      // submissions. Two columns become eight, then seventeen.
      const hot=count.map(n=>j<3 && i>=Math.floor(20-n/6) && i<Math.floor(20-n/6)+n/3);
      const heights=count.map((n,k)=>{
        const surf=3.8+.45*cos(.29*x+.14*z)+.37*sin(.43*z+.054*x)+.44*sin(.31*x-.32*z);
        return hot[k]?4.52+.5*cos(.24*x):silver[k]?7.7+.2*cos(.21*x+.2*z):surf;
      });
      pins.push({i,j,X,Y,depth,heights,hot,silver});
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
  const iron = Array.from({ length: 9 }, (_, i) => material(false, i * 0.096));
  const copper = material(true, 0);
  const white = Array.from({length:7},(_,i)=>nickel(i*.045));
  const plan = [material(false, 0.54, true), material(true, 0, true)];
  let backdrop, scale;
  const table = Array.from({ length: cols }, () => []);
  for (const p of pins) table[p.i][p.j] = p;
  function resize() {
    const width = min(1760, round(canvas.clientWidth * min(2, max(canvas.clientWidth < 850 ? 2 : 1.25,devicePixelRatio))));
    if (!width || (width === canvas.width && backdrop)) return;
    canvas.width = width;
    canvas.height = round((width * h) / w);
    scale = width / w;
    backdrop = shadow(ctx);
  }
  // Quarter changes strike the new number from left to right. Lifting the
  // camera retracts the steel numerals and exposes all 1,000 positions.
  function draw(position = 2, px = -100, py = -100, force = 0, grid = 0, assembly = 1) {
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
      p.raised = (relief + (p.silver[from+1]?f:0)) * (1-grid);
      if (assembly < 1) p.raised *= ease(clamp(2.06*assembly - (p.X/w)*1.06));
      let base = p.heights[from] + (p.heights[from+1] - p.heights[from]) * f;
      // A sweep through the steel hands off from the six heads in the name.
      // Silhouette and parallax are tactile. Only colour encodes a reading.
      if (assembly < 1) {
        const k = clamp(assembly * 2.06 - p.X / w * 1.06);
        base = 3 + (base - 3) * ease(k) + 1.6 * sin(k * PI);
      }
      base += (position - raw) * 4 * sin(p.X * .14);
      const y = p.Y - base;
      const r = (p.X - px) ** 2 + (y - py) ** 2;
      p.value = base + force * (2.45 * exp(-r / 11) - 0.6 * exp(-r / 53));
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
    const cap = ((sy + .10) * d * pitch) / sy;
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
      ctx.drawImage(sprite, 0, 0, 68, (height * (sy + .10) * 64) / cap, left, top, sw, height);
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
