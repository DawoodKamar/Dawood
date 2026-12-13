/**
 * Studio render of the conversion instrument. Two finishes on identical relief
 * allow the browser to expose the enamel one tooth at a time without WebGL.
 * Run with 'node lab/r5/vega/forge/instrument-v1.mjs 1400'.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const target = new URL('../../../../public/lab/r5/vega/v1/', import.meta.url);
const { sin, cos, atan2, PI, sqrt, min, max, exp, pow, abs, floor, hypot } = Math;
const size = Number(process.argv[2] || 860);
const w = size + 6, R = size * .498, cx = w / 2 - .5, TAU = 2 * PI;
const N = 51;
let state = 43496;
function noise(){
  state = Math.imul(state, 1664525) + 1013904223 | 0;
  return (state >>> 0) / 4294967296 - .5;
}
const clamp = (x, l = 0, h = 1) => min(h, max(l,x));
const gauss = x => exp(-x*x*.5);
function fall(x,l,h){
  const f = clamp((x-l)/(h-l));
  return f*f*(3-2*f);
}
function fillet(x,r){
  const t = clamp(x/r);
  return r*(sqrt(1 - (1-t)**2) - 1);
}
const m = new Uint8Array(w*w);
const H = new Float32Array(w*w);
const face = 1, satin = 2, bright = 3, gasket = 4, fin = 5, core = 6;
function lathe(r,a,i){
  // Sandblasted inner face, concentric diamond-cut bevel, recessed gasket.
  if(r < .60){m[i]=face; return .183 + fillet(.600-r,.012) - .003*(r/.60)**2}
  if(r < .606){m[i]=satin; return .168 - (r-.60)*.8}
  if(r < .619){m[i]=bright; return .163+fillet(r-.606,.004)+fillet(.619-r,.003)}
  if(r < .622){m[i]=gasket; return .158}
  if(r < .665){m[i]=satin; return .159+fillet(r-.622,.005)+fillet(.665-r,.012) - (r-.622)*.2}
  if(r < .670){m[i]=bright; return .136-1.5*(r-.665)}
  if(r < .694){m[i]=gasket; return .102+fillet(.694-r,.007)}
  // A rotor with slightly swept, individually rounded vanes.
  const sector = ((a/TAU+.5) * N - (r-.7)*.66);
  const u = sector - floor(sector) - .5;
  const side = (.487-abs(u))*TAU*r/N;
  const end = min(1-r,r-.689);
  const q = .012;
  const d = min(side,end) >= q ? min(side,end) : min(q, min(side,end)) - (side<q && end<q ? hypot(q-side,q-end) - max(q-side,q-end) : 0);
  if(d >= 0){
    m[i]=fin;
    const knurl = .00145*pow(.5+.5*cos(u*TAU*5),2)*fall(r,.874,.915)*fall(r,.995,.98)*fall(abs(u),.445,.28);
    return .163 + .025*gauss((r-.82)/.11) + .041*u + knurl
      - .012*pow(u*2,2) + fillet(d,.0095) + fillet(1-r,.069) + fillet(r-.689,.042);
  }
  if(r < .96){m[i]=core;return .052 + fillet(.96-r,.025)}
  return 0;
}
for(let y=0;y<w;++y) for(let x=0;x<w;++x){
  const i = y*w+x, dx = (x-cx)/R, dy = (y-cx)/R;
  H[i] = lathe(hypot(dx,dy),atan2(dx,-dy),i);
}

// Softbox light reflected from a virtual studio. The darker flags define the
// shoulder of each tooth, and a large area light models the flat enamel.
function studio(x, y, z, rough) {
  const key = gauss((x+.5)/(.27+rough))*gauss((y+.7)/(.48+rough))*max(0,z+1);
  const strip = gauss((.83*x-.56*y+.36)/(.067+rough)) * fall(y,.21,-.14);
  const strip2 = gauss((x-.74)/(.12+rough)) * fall(y,.88,.33);
  const strip3 = gauss((x+.80)/(.10+rough)) * fall(y,.26,.65);
  const flag = fall(z,-.4,.8) * (.065+.15*fall(y,.58,-.68));
  return flag + (key*.55 + strip*1.5 + strip2*.7 + strip3*.46)/(1+rough*6);
}
const idle = Buffer.alloc(w*w*4), enamel = Buffer.alloc(w*w*4);
for(let y=1;y<w-1;++y) for(let x=1;x<w-1;++x){
  const i=y*w+x, part=m[i];
  if(!part) continue;
  const dx=(x-cx)/R, dy=(y-cx)/R, r=hypot(dx,dy);
  const ax=dx/r, ay=dy/r, h=H[i];
  const fleck=noise()+noise();
  const machined=(noise()*.5 + .3*sin(r*3060) + .2*sin(r*1753));
  const rawX = (H[i-1]-H[i+1])*.5*R;
  const rawY = (H[i-w]-H[i+w])*.5*R;
  const a = part===satin || part===bright ? machined*.132 : .01*noise();
  const nx0=rawX+ax*a, ny0=rawY+ay*a;
  const invlen=1/sqrt(1+nx0*nx0+ny0*ny0);
  const nx=nx0*invlen, ny=ny0*invlen, nz=invlen;
  const spec = studio(2*nz*nx,2*nz*ny,2*nz*nz-1,part===bright?.012:part===satin?.07:.17);
  const light= max(0,.61*nz-.36*nx-.70*ny);
  const fill = max(0,.36*nz+nx*.89-ny*.26);
  const rim = max(0,-.8*nx+.4*ny+.2*nz);
  let shadow=1, ao=0;
  if(part!==face || r>.57){
    let shade=0;
    for(let k=.005;k<.22;k*=1.47){
      const off=i-Math.round(k*.47*R)-Math.round(k*.88*R)*w;
      if(off<0) break;
      shade=max(shade,(H[off]-h)/k);
    }
    shadow=1-fall(shade,.25,2.55)*.81;
    for(let k=.007;k<.11;k*=2.25){
      const gap = Math.round(k*R);
      const f = j=>clamp(((H[j]||0)-h)/k);
      ao+=f(i-gap)+f(i+gap)+f(i+gap*w)+f(i-gap*w);
    }
  }
  const amb = max(.19,1-ao*.064);
  const v = (light*shadow + .22*fill+.16*rim);
  const diffuse = (.35+.84*v)*amb;
  const sparkle = 2.5*fleck;
  const steel = part===bright ? 34 + 196*spec + v*45 : 104+v*89+spec*116 + 14*machined;
  function output(buf, red,green,blue) {
    const p=i*4; buf[p]=clamp(red+.5,0,255);buf[p+1]=clamp(green+.5,0,255);buf[p+2]=clamp(blue+.5,0,255);buf[p+3]=255;
  }
  if(part===face){
    const edge=fall(r,.588,.60);
    const met=242 - dx*9-dy*14 + sparkle*1.5+machined*1.7 + edge*(v*58-48+spec*29);
    output(idle,met*.991,met*.996,met);
  }else if(part===satin||part===bright){
    const index = abs(((atan2(dx,-dy)/TAU+.5)*N+.5)%1-.5);
    const met=steel*amb+sparkle - 102*fall(index,.036,.009)*fall(r,.626,.63)*fall(r,.651,.645);
    output(idle,met*.963,met*.978,met);
  }else if(part===fin){
    const cap=fall(r,.994,1);
    const amp=(1-cap*.21);
    const lightBand = .3 + .7*gauss((dy+.8*dx+.44)/.72);
    const s=(spec*130 * lightBand + pow(1-nz,3)*45)*amb*shadow+sparkle*2;
    const grey=(151*diffuse + s*.83 + 11)*amp;
    output(idle,grey*.965,grey*.984,grey*1.02);
    output(enamel,(2*diffuse+s*.79)*amp, (32*diffuse+s*.95)*amp,(193*diffuse+s*.92)*amp);
  }else{
    const shade = (13+17*v+spec*32)*amb;
    output(idle,shade,shade+1,shade+6);
  }
  if(part!==fin) enamel.writeUInt32LE(idle.readUInt32LE(i*4),i*4);
}
for(const [id,buf] of [['alloy',idle],['read',enamel]]){
  const file=fileURLToPath(new URL(id+'-'+size+'.webp',target));
  await sharp(buf,{raw:{width:w,height:w,channels:4}}).extract({left:3,top:3,width:size,height:size}).webp({quality:88,effort:5,smartSubsample:true}).toFile(file);
  console.log(file);
}
