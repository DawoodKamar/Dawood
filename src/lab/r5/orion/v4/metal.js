const sy=.724;
const {PI}=Math;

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

// One shared set of polished steel and copper surfaces for every field.
let set;
export function finishes() {
  return set ??= {
    iron: Array.from({length:9}, (_,i)=>material(false, i*.096)),
    copper: material(true,0),
    white: Array.from({length:7},(_,i)=>nickel(i*.045)),
    plan: [material(false,.54,true),material(true,0,true)],
  };
}

// Deposit a cap, a length of shaft and the rounded foot. Positions are
// measured at the centre of the bottom face, in screen-space pixels.
export function cast(ctx,sprite,x,y,d,h){
  const left=x-d*34/64;
  const top=y-h-sy*d*.5-d/32;
  const foot=Math.min(h*.5, d*22/64);
  const px=h+d*(sy+.1)-foot;
  const size=d*68/64;
  ctx.drawImage(sprite,0,0,68,64*px/d,left,top,size,px);
  ctx.drawImage(sprite,0,sprite.height-22,68,22,left,top+px-.5,size,foot+.5);
}
