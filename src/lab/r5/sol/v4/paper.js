// One perforated business form per submission per thousand page views.
// Only the three reported rates have printed faces. Between them the leaves move.
const { sin, cos, PI, max, min, ceil } = Math;
const W = 325, H = 426, PAD = 46;
const ORANGE='#ff6b22', INK='#2035c4', WHITE='#fffef7';
const counts = [6, 24, 51];
const digits = {
  1: 'M6 20Q29 18 33 0H62V116H32V43Q19 49 6 48Z',
  2: 'M3 44Q3 0 47 0Q86 0 86 34Q86 56 59 72L36 90H86V116H2V108Q2 86 22 70L46 50Q57 41 57 33Q57 23 46 23Q32 23 32 44Z',
  4: 'M44 1H79V70H91V94H79V116H50V94H1V66ZM50 32L26 70H50Z',
  5: 'M7 2H83V26H31L29 45Q38 37 54 37Q89 37 89 74Q89 118 44 118Q3 118 1 82H31Q33 94 45 94Q60 94 60 77Q60 59 45 59Q36 59 31 66H3Z',
  6: 'M87 34H57Q55 23 46 23Q31 23 31 51Q39 41 55 41Q89 41 89 78Q89 118 47 118Q2 118 2 62Q2 0 48 0Q83 0 87 34ZM31 79Q31 96 46 96Q60 96 60 79Q60 62 46 62Q31 62 31 79Z',
};
function printNumber(c, number, x, y, w, h) {
  const chars = String(number).split('');
  const total = chars.reduce((sum, ch) => sum + (ch === '1' ? 62 : 90), 0) + 4*(chars.length-1);
  c.save();
  const sx = min(1.1* h/116, w/total);
  c.translate(x + (w - sx * total)/2, y);
  c.scale(sx, h/118);
  for (const ch of chars) {
    c.fill(new Path2D(digits[ch]), 'evenodd');
    c.translate(ch === '1' ? 66 : 94, 0);
  }
  c.restore();
}
function sheet(which, backing, resolution) {
  const face = which >= 0;
  const stock = face || backing ? WHITE : ORANGE;
  const ink = face || backing ? INK : '#371e1b';
  const paper = document.createElement('canvas');
  const d = resolution;
  paper.width = Math.ceil((W+PAD*2)*d);
  paper.height = Math.ceil((H+PAD*2)*d);
  const c = paper.getContext('2d');
  c.scale(d,d); c.translate(PAD,PAD);
  const shape = new Path2D();
  shape.roundRect(0,0,W,H,2);
  for (let y=17; y<H-8; y+=23) {
    for (const x of [12,W-12]) {
      shape.moveTo(x+5.6,y);
      shape.arc(x,y,5.6,0,PI*2);
    }
  }
  // Occlusion from this leaf falls on the one below. These layers are
  // rendered into the sprite only once, never blurred in the draw loop.
  c.save();
  c.shadowColor = 'rgba(31,14,13,.62)';
  c.shadowOffsetX = -3*d; c.shadowOffsetY = 3*d; c.shadowBlur = 12*d;
  c.fillStyle = stock; c.fill(shape,'evenodd');
  c.shadowOffsetX = -1.1*d; c.shadowOffsetY = 1.2*d; c.shadowBlur = 2.6*d;
  c.fill(shape,'evenodd');
  c.restore();
  c.clip(shape,'evenodd');
  c.lineWidth=2;
  c.strokeStyle='#fff6d455';c.stroke(shape);
  // Fine fibres in the stock. One small seamless tile per printed face.
  if(face) {
    const tile=document.createElement('canvas');
    tile.width=tile.height=173;
    const tc=tile.getContext('2d'), papergrain=tc.createImageData(173,173);
    let rnd=327;
    for(let i=0;i<papergrain.data.length;i+=4) {
      rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;
      const tone=rnd&1 ? 255 : 0;
      papergrain.data[i]=papergrain.data[i+1]=papergrain.data[i+2]=tone;
      papergrain.data[i+3]=rnd>>>28;
    }
    tc.putImageData(papergrain,0,0);
    c.fillStyle=c.createPattern(tile,'repeat'); c.fillRect(0,0,W,H);
  }
  c.strokeStyle = ink; c.fillStyle = ink;
  c.setLineDash([3,3]); c.lineWidth = 1;
  c.beginPath();
  for (const x of [23,W-23]) { c.moveTo(x,0); c.lineTo(x,H); }
  c.stroke(); c.setLineDash([]);
  const l = 36, r = W-l;
  for (const [y,h] of [[18,5],[78,2],[279,2.4],[348,2],[403,5]]) c.fillRect(l,y,r-l,h);
  for (let j=0; j<6; j++) c.fillRect(l+j*8,32,4,36);
  if (face) {
    c.font = 'bold 46px Arial, sans-serif'; c.textAlign = 'right';
    c.fillText('squirro.com',r,62,r-l-56);
    printNumber(c,counts[which],l,95,r-l,168);
    c.textAlign = 'center'; c.font='bold 48px Arial, sans-serif';
    c.fillText('Forms sent',W/2,330,r-l);
    c.font='bold 37px Arial, sans-serif';
    c.fillText('per 1,000 page views',W/2,387,r-l);
  }
  const light=c.createLinearGradient(0,0,W,H);
  light.addColorStop(0,'#fffede1c');
  light.addColorStop(.34,'#fff0');
  light.addColorStop(.71,'#2413110a');
  light.addColorStop(1,'#18101820');
  c.fillStyle=light; c.fillRect(0,0,W,H);
  return paper;
}

export function printer(canvas, mount) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const back = sheet(-1,false,1.15), carbon = sheet(-1,true,1.15);
  const fronts = counts.map((_,i)=>sheet(i,false,2.25));
  let screenW,screenH,printed=-1;
  const size=(width,height)=>{screenW=width;screenH=height};
  // Only the orange stock needs to be reprinted on every frame. The three
  // faces can keep their full-resolution ink, even while the pile moves.
  if(mount) {
    mount.hidden=true;
    fronts.forEach(f=>{f.hidden=true;mount.append(f)});
    mount.style.width=fronts[0].width+'px';
    mount.style.height=fronts[0].height+'px';
  }
  const leaves = Array.from({length:51},()=>({}));
  const faceMatrix = {};
  // A straight stack twists into a paper helix. Its end face remains readable,
  // and the two white dividers sit at the earlier reported counts, 6 and 24.
  function draw(progress=2, spread=1, swing=0, pressure=0, moving=false) {
    // A single composite gives the best edge smoothing at rest. A separate
    // face in motion pays off only where the display can resolve extra detail.
    const split=moving && mount && min(screenW,screenH*132/122)*devicePixelRatio>580;
    const p = max(0,min(progress,2));
    const data = p<1 ? 6+18*p : 24+27*(p-1);
    const n = ceil(data - .00001);
    const face = Math.round(p);
    let xmin=10000, ymin=10000, xmax=-10000, ymax=-10000;
    for (let i=0; i<n; i++) {
      // Keep each sheet in its own place. The last one slides out of its neighbour.
      const depth = min(i,data-1);
      const ratio = depth/(data-1);
      const u = depth/50;
      const opening=max(.07,spread-.052*pressure*sin(PI*ratio));
      const fall=(1-opening)*sin(PI*ratio);
      const angle=.164 - 2.69*u*opening + .13*swing*cos(ratio*2.7) - .23*fall;
      const cs=cos(angle), sn=sin(angle);
      const x=-u*87*opening+swing*53*ratio;
      const y=-u*340*opening-18*pressure*sin(PI*ratio);
      const shear=-.071+swing*.062;
      const tilt=.86+.05*(1-p*.5);
      const a=cs+shear*sn*tilt, b=sn*tilt, k=-sn+shear*cs*tilt, d=cs*tilt;
      const tx=x-W*.5*a-H*.65*k, ty=y-W*.5*b-H*.65*d;
      leaves[i].a=a; leaves[i].b=b; leaves[i].k=k; leaves[i].d=d;
      leaves[i].tx=tx; leaves[i].ty=ty;
      xmin=min(xmin,tx+min(a*W,0)+min(k*H,0));
      xmax=max(xmax,tx+max(a*W,0)+max(k*H,0));
      ymin=min(ymin,ty+min(b*W,0)+min(d*H,0));
      ymax=max(ymax,ty+max(b*W,0)+max(d*H,0));
    }
    const w=canvas.width, h=canvas.height;
    const z=min(w*.832/max(500,xmax-xmin), h*.91/max(462,ymax-ymin));
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h);
    const x0=(w-z*(xmin+xmax))*.5, y0=(h-z*(ymin+ymax))*.5;
    for (let i=n-1; i>=(split ? 1 : 0); i--) {
      const {a,b,k,d,tx,ty}=leaves[i];
      c.setTransform(z*a,z*b,z*k,z*d,x0+z*tx,y0+z*ty);
      const texture = i===0 ? fronts[face] : i===5||i===23 ? carbon : back;
      c.imageSmoothingQuality=i===0?"medium":"low";
      c.drawImage(texture,-PAD,-PAD,W+2*PAD,H+2*PAD);
    }
    // The original sheet size and its exact affine transform travel into the archive.
    const first=leaves[0];
    Object.assign(faceMatrix,{w,h,a:z*first.a*W,b:z*first.b*W,k:z*first.k*H,d:z*first.d*H,
      x:x0+z*first.tx,y:y0+z*first.ty});
    if(mount && mount.hidden===Boolean(split))mount.hidden=!split;
    if(split) {
      const fit=min(screenW/w,screenH/h);
      const ox=(screenW-fit*w)*.5,oy=(screenH-fit*h)*.5;
      const sx=(W+PAD*2)*fit*z/fronts[0].width,sy=(H+PAD*2)*fit*z/fronts[0].height;
      const {a,b,k,d}=first;
      const x=ox+fit*(faceMatrix.x-z*PAD*(a+k));
      const y=oy+fit*(faceMatrix.y-z*PAD*(b+d));
      mount.style.transform='matrix('+[a*sx,b*sx,k*sy,d*sy,x,y].join(',')+')';
      if(printed!==face){
        if(printed!==-1)fronts[printed].hidden=true;
        fronts[face].hidden=false;
        printed=face;
      }
    }
    if(canvas.dataset.forms!==String(n)) canvas.dataset.forms=String(n);
  }
  return {draw,faceMatrix,size};
}
