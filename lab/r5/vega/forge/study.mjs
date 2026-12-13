// Design studies for the paper mechanism. Run locally under Chromium.
import {browser,here} from '../browser.mjs';
const b=await browser();
const p=await b.newPage({viewport:{width:1416,height:1416},deviceScaleFactor:1});
await p.setContent('<body style="margin:0;background:#f5f6f4;display:grid;grid-template-columns:repeat(3,1fr)">'+('<canvas height="940" width="940" style="width:470px;height:470px"></canvas>').repeat(9));
await p.evaluate(()=>{
 function study(c,k){
  const g=c.getContext('2d'),u=c.width;
  const {PI,cos,sin,min,max,sqrt,pow,abs}=Math;
  const tau=2*PI;
  g.translate(u/2,u/2);g.scale(u*.42,u*.42);
  const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const mul=(a,j)=>a.map(v=>v*j);
  const unit=a=>mul(a,1/Math.hypot(...a));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const rx=(a,[x,y,z])=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
  const ry=(a,[x,y,z])=>[x*cos(a)+z*sin(a),y,-x*sin(a)+z*cos(a)];
  const mix=(a,b,p)=>plus(mul(a,1-p),mul(b,p));
  const cards=[];
  const tilt=[.38,.42,.60,.21,.26,.5,.12,.45,.42][k];
  const look=v=>rx(tilt,ry(-.18,v));
  for(let i=0;i<51;i++){
    const t=i/51,a=-1.5+tau*t;
    const dir=[cos(a),sin(a),0],tang=[-sin(a),cos(a),0],n=[0,0,1];
    let o=mul(dir,.744),W=.52,H=.38,rot=0,pan=0,pitch=0,thick=.015;
    switch(k){
      case 0:rot=a*.5-1.1;pitch=1.45;H=.28;break;
      case 1:rot=a-.3;pitch=1.06;break;
      case 2:rot=a*.5+.9;pitch=1.68;W=.46;H=.57;thick=.026;break;
      case 3:rot=0;pitch=.8;pan=.56;W=.50;H=.42;break;
      case 4:rot=.35*sin(a*2);pitch=.39;pan=.35;W=.5;H=.31;break;
      case 5:rot=.3*sin(a*2-1);pitch=1.1;W=.49;H=.46;break;
      case 6:rot=.35;pitch=1.00;pan=1.06;W=.56;H=.3;break;
      case 7:rot=0;pitch=.70+.65*sin(a-1);pan=.22;W=.5;H=.50;break;
      case 8:rot=a*.5;pitch=1.48;pan=.30;W=.46;H=.48;thick=.04;break;
    }
    // Card frame expressed in radial, tangent, axial coordinates
    const spread=plus(mul(tang,cos(pitch)),mul(n,sin(pitch)));
    const A=plus(mul(dir,cos(rot)),mul(spread,sin(rot)));
    const B=plus(mul(spread,cos(rot)),mul(dir,-sin(rot)));
    const orient=([x,y,z])=>look([x*cos(pan)-y*sin(pan),x*sin(pan)+y*cos(pan),z]);
    const X=mul(orient(A),W*.5),Y=mul(orient(B),H*.5);
    const Z=mul(unit(cross(X,Y)),thick*.5);
    const center=look(o);
    const point=(x,y,z)=>plus(plus(plus(center,mul(X,x)),mul(Y,y)),mul(Z,z));
    const light=unit([-.5,-.95,.65]);
    for(const [v,l,h] of [[Z,X,Y],[X,Y,Z],[Y,Z,X]]){
      const normal=mul(unit(v),Math.sign(v[2]));
      const origin=plus(center,mul(v,Math.sign(v[2])));
      const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>plus(plus(origin,mul(l,x)),mul(h,y)));
      const lit=max(0,dot(normal,light))+.2*abs(normal[0]);
      const radiance= min(1,.12+.85*lit+(v===Z?0:.15));
      cards.push({points,origin,light:radiance,i,top:v===Z});
    }
  }
  const rgb=(lum,j)=>'rgb('+[9+55*lum**2,17+98*lum,82+196*lum].map(ch=>Math.round(min(255,ch*j))).join(',')+')'
  const zbuf = new Float32Array(u*u);zbuf.fill(-10);
  const image=g.createImageData(u,u);
  // Render planar surfaces into a depth buffer to keep interleaved folds visible.
  for(const {points,origin,light:L,i,top} of cards){
    const [o,j,,h]=points.map(p=>[u*.5+p[0]*u*.42,u*.5+p[1]*u*.42,p[2]]);
    const xdir=plus(j,mul(o,-1)),ydir=plus(h,mul(o,-1));
    const det=xdir[0]*ydir[1]-xdir[1]*ydir[0];
    const xx=points.map(p=>u*.5+p[0]*u*.42),yy=points.map(p=>u*.5+p[1]*u*.42);
    const startX=Math.floor(max(0,min(...xx))),endX=min(u,max(...xx)),startY=Math.floor(max(0,min(...yy))),endY=min(u,max(...yy));
    for(let x=startX;x<endX;x++)for(let y=startY;y<endY;y++){
      const s=((x-o[0])*ydir[1]-(y-o[1])*ydir[0])/det;
      const t=(-(x-o[0])*xdir[1]+(y-o[1])*xdir[0])/det;
      if(min(s,t,1-s,1-t)<0)continue;
      const z=o[2]+xdir[2]*s+ydir[2]*t;
      const idx=x+y*u;
      if(z<zbuf[idx])continue;
      zbuf[idx]=z;
      const edge=top?Math.max(0,1-120*min(s,t,1-s,1-t))*.7:0;
      const a=Math.min(1,L*.65+.36+z*.53);
      const v=(.76+z*.25+s*.21+(top?t*.25:0));
      image.data[idx*4]=4+v*49*(a**3)+edge*80;
      image.data[idx*4+1]=11+v*80*(a**2)+edge*92;
      image.data[idx*4+2]=45+v*190*(a**1.6)+edge*110;
      image.data[idx*4+3]=255;
    }
  }
  g.putImageData(image,0,0);
 }
 document.querySelectorAll('canvas').forEach(study);
});
await p.screenshot({path:here+'/review/volumes.png'});await b.close()
