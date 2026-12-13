// The drawing is an orthographic projection with one impression for each
// submission. The counter on top and the relief below come from one datum.
import {makeType} from './digits.js';

const sin=Math.sin,cos=Math.cos,PI=Math.PI;
const models=new Map();
function letterpress(n){
  if(models.has(n))return models.get(n);
  const type=makeType(n,26),path=new Path2D();
  for(const {d,x} of type.items)path.addPath(new Path2D(d),new DOMMatrix().translate(x-type.width/2,-200));
  const model={path,width:type.width};
  models.set(n,model);
  return model;
}

function gradient(ctx,x,y,u,v,stops){
  const out=ctx.createLinearGradient(x,y,u,v);
  for(const [step,color] of stops)out.addColorStop(step,color);
  return out;
}

function ramps(light,dark,steps=96){
  return Array.from({length:steps},(_,i)=>{
    const f=i/(steps-1);
    return 'rgb('+dark.map((lo,k)=>Math.round(lo+(light[k]-lo)*f)).join(',')+')';
  });
}
const wedge=ramps([27,54,187],[2,9,62]);
const cut=ramps([86,148,255],[29,62,223]);
const styles=[
  {x:-113,y:101,roll:-.09,sy:.92,twist:-.12,bend:.08,dip:.03,slant:0},
  {x:-107,y:138,roll:-.055,sy:.88,twist:-.09,bend:.106,dip:.075,slant:.01},
  {x:91,y:98,roll:-.075,sy:.89,twist:.24,bend:.29,dip:-.03,slant:-.08},
  {x:86,y:142,roll:-.03,sy:.88,twist:.14,bend:.035,dip:.065,slant:-.066},
  {x:-132,y:105,roll:-.04,sy:.92,twist:-.1,bend:.02,dip:.058,slant:.01},
  {x:0,y:142,roll:.03,sy:.84,twist:.23,bend:.22,dip:.06,slant:0},
  {x:-52,y:93,roll:0,sy:1,twist:0,bend:.07,dip:0,slant:0},
];

export const dimensions=[814,692];
export function imprint(ctx,n,layers=n,{pose=5,throwX=0,turn=0,shear=0,white=false,x=0,y=0}={}){
  const {path,width}=letterpress(n);
  const [W,H]=dimensions;
  const ratio=ctx.canvas.width/W;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  const opt=styles[pose];
  const k=Math.min(1,layers/51);
  const stretch=1.04+(1-k)*.10;
  const gap=.23+.77*k;
  const yScale=1-(1-opt.sy)*(.54+.46*k);
  const twist=opt.twist*(1-turn*.75)+throwX*.23;
  const bend=opt.bend+Math.abs(throwX)*.062;
  const nudge=(1-k)*.04;
  ctx.lineJoin='round';
  const ink=gradient(ctx,-250,-210,235,235,[[0,'#376aff'],[.24,'#244dff'],[.48,'#163fff'],[.73,'#1436dc'],[1,'#1c39ec']]);
  const rim=gradient(ctx,80,-228,85,215,[[0,'#98c7ff'],[.39,'#5e91ff'],[.8,'#1c24b1'],[1,'#2335c8']]);
  for(let i=0;i<layers;i++){
    const t=i/Math.max(1,layers-1);
    const roll=(opt.roll+twist*(t-1)-nudge+throwX*.04)*(1-turn)+.013*turn;
    const pitch=1-turn*(.97-.033*t);
    const u=cos(roll),v=sin(roll);
    const ma=u*stretch*ratio,mb=v*stretch*ratio;
    const mc=(-v+opt.slant+shear)*stretch*ratio,md=u*yScale*stretch*ratio*pitch;
    const dx=W/2+x+(opt.x*(.5-t)+bend*(sin(t*PI)-.50)*width)*gap*(1-turn*.84);
    const dy=H/2+y+(opt.y*(.5-t)+opt.dip*(sin(t*PI)-.50)*400)*gap*(1-turn*.35);
    ctx.setTransform(ma,mb,mc,md,dx*ratio,dy*ratio);
    const top=i===layers-1;
    const brightness=Math.floor((.45+.22*cos(t*PI*3.1+.4)+.24*sin(t*PI*1.3-.9))*95);
    ctx.fillStyle=top?(white?'#f8f7f3':ink):wedge[brightness];
    ctx.strokeStyle=top?rim:cut[brightness];
    ctx.lineWidth=top?2.1:1.22;
    ctx.fill(path,'evenodd');ctx.stroke(path);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  // One separate softbox across the complete print keeps lighting coherent
  // without applying the same full-size gradient on every single plane.
  ctx.globalCompositeOperation='source-atop';
  ctx.fillStyle=gradient(ctx,28,54,780,602,[[0,'#8cceff3d'],[.22,'#3177fc1f'],[.37,'#2049ff03'],[.64,'#00027324'],[.77,'#255bff25'],[1,'#00002042']]);
  ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='source-over';
  ctx.resetTransform();
}
