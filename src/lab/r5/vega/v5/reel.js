import {contours} from './weave.js';
import {clamp} from './motion.js';

// Orthographic view of a hollow cylinder. A point on the wall is located by
// an angle around its axis and a fraction of the tape's width. The top rim
// rotates about the very same axis. The photograph stays level behind it.
const {sin,cos,PI}=Math;
function shade(ctx,r,swatches){
  const gradient=ctx.createLinearGradient(.5-r,0,.5+r,0);
  for(const [t,col] of swatches)gradient.addColorStop(t,col);
  return gradient;
}
const blue=[
  [0,'#0c1d74'],[.035,'#2e49cf'],[.08,'#0a28bd'],[.19,'#1549ff'],
  [.32,'#1039fa'],[.43,'#183acc'],[.56,'#0c26bb'],[.72,'#1845fe'],
  [.87,'#0d25a8'],[.965,'#081762'],[.99,'#2943b6'],[1,'#132374']
];
const white=[[0,'#91a7f9'],[.23,'#f6faff'],[.5,'#fff'],[.78,'#e3efff'],[1,'#9fa8ce']];
function wall(ctx,year,scale,cosine,depth){
  const radius=.464*scale;
  const top=.5-.5*depth;
  const center=.5+.5*depth;
  const ry=cosine*radius;
  const edge=(t,v)=>[.5+sin(t)*radius,.5+cos(t)*ry+v*depth];
  ctx.beginPath();
  ctx.ellipse(.5,top,radius,ry,0,PI,0,true);
  ctx.ellipse(.5,center,radius,ry,0,0,PI);
  ctx.closePath();
  ctx.fillStyle=shade(ctx,radius,blue);ctx.fill();
  const ink=shade(ctx,radius,white);
  for(const sign of [-1,1]){
    ctx.beginPath();
    ctx.lineWidth=.0055;
    ctx.ellipse(.5,.5+sign*depth*.485,radius,ry,0,0,PI);
    ctx.strokeStyle=sign<0?'#041253':'#294bdf';ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth=.0018;ctx.globalAlpha=.64;
    for(let i=-25;i<=25;i++){
      const t=i*.059;
      ctx.moveTo(...edge(t,sign*.46));
      ctx.lineTo(...edge(t,sign*(i%5?.405:.36)));
    }
    ctx.strokeStyle=ink;ctx.stroke();ctx.globalAlpha=1;
  }
  // The first year comes from the selected room, even when it is changed by
  // keyboard or reached via history. No synthetic dates pass across the reel.
  ctx.globalAlpha=clamp((depth-.065)/.10);
  ctx.beginPath();
  for(const ring of contours(year)){
    let first=true;
    for(const [u,v] of ring){
      const p=edge(u*.718,v*.64);
      if(first)ctx.moveTo(...p);else ctx.lineTo(...p);
      first=false;
    }
    ctx.closePath();
  }
  ctx.fillStyle=ink;ctx.fill('evenodd');ctx.globalAlpha=1;
}

export function makeReel(lens,signal){
  const canvas=lens.querySelector('.wall');
  const ctx=canvas.getContext('2d');
  const crown=lens.querySelector('.crown');
  if(!ctx)return ()=>{};
  let lastP=-1,lastYear='';
  function paint(p,year,force=false){
    if(lastP===p && lastYear===year && !force)return;
    lastP=p;lastYear=year;
    const d=canvas.width;
    ctx.resetTransform();ctx.clearRect(0,0,d,d);
    if(p>=.999){
      crown.style.removeProperty('transform');
      crown.style.removeProperty('--level');
      crown.style.removeProperty('--shade');
      crown.style.removeProperty('--guide');
      return;
    }
    const angle=(1-p)*1.238;
    const cosine=cos(angle);
    const scale=.81+.19*p;
    const depth=.421*scale*sin(angle);
    crown.style.transform='translateY('+(-50*depth)+'%) scale('+scale+') rotateX('+angle+'rad)';
    crown.style.setProperty('--level',1/cosine);
    crown.style.setProperty('--shade',clamp((1-p)*1.32));
    crown.style.setProperty('--guide',clamp((p-.61)/.39));
    ctx.scale(d,d);
    wall(ctx,year,scale,cosine,depth);
  }
  const resize=()=>{
    const d=Math.min(1180,Math.round(lens.clientWidth*Math.min(2.4,devicePixelRatio)));
    if(!d||canvas.width===d)return;
    canvas.width=canvas.height=d;
    if(lastP>=0)paint(lastP,lastYear,true);
  };
  const ro=new ResizeObserver(resize);
  ro.observe(lens);
  signal.addEventListener('abort',()=>ro.disconnect(),{once:true});
  resize();
  return paint;
}
