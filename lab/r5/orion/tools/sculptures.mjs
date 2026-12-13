import {browserFor,visit,root,version} from './shared.mjs';
import fs from 'node:fs';
import sharp from 'sharp';
const b=await browserFor();
const {p,context}=await visit(b,390,844,{reducedMotion:'reduce'});
const drafts=await p.evaluate(async version=>{
 const m=await import('/src/lab/r5/orion/'+version+'/metal.js');
 const {iron,white,copper}=m.finishes();
 const {cos,sin,abs,PI,hypot,max,min}=Math;
 const points=[];
 const handle=(id)=>{
  const board=[];
  for(const sign of [-1,1]){
   const sizes=id===1?[3,4,5,5,5,2,2,2,2]:id===2?[3,4,5,6,6,2,2,2]:[3,4,5,5,5,2,2,2,2];
   const tops=id===1?[3.8,2.6,1.6,.88,.5,.24,.08,.02,0]:id===2?[4.4,3.25,2.22,1.18,.55,.3,.08,0]:[3.8,2.28,1.42,.88,.5,.24,.08,.02,0];
   for(const [i,n] of sizes.entries())for(let j=0;j<n;j++){
    const x=sign*(sizes.length-i-.5), y=tops[i]+j;
    board.push({x,y,h:1.14+.21*cos(x*.37),id:i,j,fail:j===n-1&&i<4});
   }
  }
  return board;
 };
 const glyph=()=>{
  const dots=[];
  const line=(x,y,a,b,c,d)=>{
   const vx=c-a,vy=d-b;
   const t=Math.min(1,Math.max(0,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy)));
   return hypot(x-a-vx*t,y-b-vy*t);
  }
  for(let j=0;j<28;j++)for(let i=0;i<38;i++){
   const shape=min(line(i,j,4,13,13,22),line(i,j,13,22,32,4));
   dots.push({x:i-18,y:j-14,h:2.2+.35*cos(i*.25+j*.5),score:shape+(Math.sin(i+j*.7)+1)*.001});
  }
  return dots.sort((a,b)=>a.score-b.score).slice(0,217);
 };
 const out=[];
 for(let mode=0;mode<9;mode++){
  const call=true;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const W=canvas.width=840,H=canvas.height=535;
  ctx.fillStyle=call?'#191a1b':'#f6f6f2';ctx.fillRect(0,0,W,H);
  const stones=call?handle(mode%3):glyph();
  let rot=[0,.14,-.12,.56,-.47,-.72,3.88,3.71,3.92][mode];
  let pitch=mode%3===1?.82:.87;
  const depth=mode>2&&mode<6?1.45:1;
  for(const dot of stones){
   const {x,y}=dot;
   dot.px=x*cos(rot)-y*sin(rot);dot.py=(y*cos(rot)+x*sin(rot))*pitch;dot.h*=depth;
  }
  const xmax=max(...stones.map(s=>s.px)),xmin=min(...stones.map(s=>s.px)),ymax=max(...stones.map(s=>s.py)),ymin=min(...stones.map(s=>s.py-s.h));
  const d=min(W/(xmax-xmin+3.1),H/(ymax-ymin+3.8));
  const coord=s=>[W*.5+(s.px-(xmax+xmin)*.5)*d,H*.48+(s.py-(ymax+ymin)*.5)*d];
  for(const s of stones){
   const [x,y]=coord(s);
   ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=d*.87;ctx.shadowOffsetX=d*.18;ctx.shadowOffsetY=d*.21;ctx.fillStyle='#0008';
   ctx.beginPath();ctx.ellipse(x,y,.47*d,.38*d,0,0,PI*2);ctx.fill();ctx.restore();
  }
  for(const s of stones.sort((a,b)=>a.py-b.py)){
   const [x,y]=coord(s);
   m.cast(ctx,s.fail?(white[2]):copper,x,y,d*.965,s.h*d);
  }
  out.push(canvas.toDataURL().split(',')[1]);
 }
 return out;
},version);
const file=root+'/study/handles.webp';
const parts=await Promise.all(drafts.map(async (src,i)=>({input:await sharp(Buffer.from(src,'base64')).resize(462).png().toBuffer(),left:(i%3)*465,top:Math.floor(i/3)*297})));
await sharp({create:{width:1392,height:888,channels:3,background:'#bbb'}}).composite(parts).webp({quality:92}).toFile(file);
await context.close();await b.close()
