// Project the fifty-one individually lit sheets at rest and in motion. The
// texture is rendered offline. This keeps all the offsets independent of
// device resolution and avoids spinning up a GPU context on the landing page.
import {leaves, extent, whiteOffset} from './atlas.js';
import {clamp, reduce} from './motion.js';
const centre=extent*.5;
const curve=x=>x*x*(3-2*x);

export function bindLeaves(figure,signal){
  const canvas=figure.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:true});
  const still=()=>delete figure.dataset.print;
  let decoded=false,ink=51,reading=2;
  let dpr=1;
  const image=new Image();
  image.decoding='async';

  function draw(){
    if(!decoded||reduce()||!ctx)return;
    const shift=(reading-2)*.195;
    const progress=Math.sin(Math.PI*(reading%1));
    const diameter=canvas.width;
    ctx.resetTransform();
    ctx.clearRect(0,0,diameter,diameter);
    ctx.imageSmoothingEnabled=true;
    for(const [i,sx,sy,w,h,x,y,cx,cy] of leaves){
      // Lifting a sheet exposes its blue face. A short crest travels a few
      // sheets ahead of the measurement and dies out at every actual stop.
      const delta=ink-i;
      const light=curve(clamp(delta));
      const wave=curve(clamp(1-Math.abs(delta-.5)/4.5))*progress;
      const reach=1+wave*.112;
      const spin=shift+.166*wave;
      const ax=cx-centre,ay=cy-centre;
      const c=Math.cos(shift),s=Math.sin(shift);
      const X=centre+reach*(ax*c-ay*s),Y=centre+reach*(ax*s+ay*c);
      const a=Math.cos(spin)*dpr,b=Math.sin(spin)*dpr;
      const lift=1+wave*.08;
      ctx.setTransform(a*lift,b*lift,-b,a,X*dpr,Y*dpr);
      if(light<1)ctx.drawImage(image,sx,sy+whiteOffset,w,h,x-cx,y-cy,w,h);
      if(light>0){
        ctx.globalAlpha=light;
        ctx.drawImage(image,sx,sy,w,h,x-cx,y-cy,w,h);
        ctx.globalAlpha=1;
      }
    }
    figure.dataset.print='ready';
  }
  function resize(){
    const ww=Math.ceil(canvas.getBoundingClientRect().width);
    const n=Math.min(extent,Math.ceil(ww*Math.min(devicePixelRatio||1,2.6)));
    if(n>0&&canvas.width!==n){
      canvas.width=canvas.height=n;
      dpr=n/extent;
    }else dpr=canvas.width/extent;
    draw();
  }
  function enable(){
    if(reduce()||!ctx){still();return}
    if(decoded){resize();return}
    image.src='/lab/r5/vega/v2/sheets.webp';
    image.decode().then(()=>{
      if(signal.aborted)return;
      decoded=true;
      resize();
    }).catch(still);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',enable,{signal});
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  enable();
  return (sheets,position)=>{
    ink=sheets;reading=position;
    if(reduce()||!decoded||!ctx){
      figure.style.setProperty('--rotation',reduce()?'0rad':(position-2)*.195+'rad');
      return;
    }
    draw();
  };
}
