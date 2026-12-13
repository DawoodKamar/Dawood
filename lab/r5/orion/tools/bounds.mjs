import {browserFor,visit,dir} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const {context,p,errors}=await visit(b,390,844,{reducedMotion:'reduce'},'',150);
const cases=[],result=[];
const samples=[360,368,375,380,389,390,393,400,412,414,428,430,432,450];
for(const w of samples){
 for(const h of [Math.round(w*1.645),Math.round(w*1.78),740,741,Math.round(w*2.16)])cases.push([w,h,'normal']);
 for(const h of [Math.round(w*1.76),Math.round(w*2.16)])cases.push([w,h,'safe']);
}
for(const w of [500,540,590,600,601,650,700,750,800,850,885,900,901,920,965,1000]){
 for(const h of [660,741,760,810,900,1000])cases.push([w,h,'tablet']);
}
for(const w of [600,640,650,680,740,780,844,896,926]){
 for(const h of [360,390,450,520])cases.push([w,h,'landscape']);
}
for(let w=360;w<=1920;w+=17)cases.push([w,Math.round(Math.max(760,w*.585)),'sweep']);
for(const [w,h,kind] of cases){
 await p.setViewportSize({width:w,height:h});
 const r=await p.evaluate(kind=>{
   const root=document.documentElement.style;
   if(kind==='safe'){
      root.setProperty('--offset','34px');root.setProperty('--orion-top','47px');
   }else{
      root.removeProperty('--offset');root.removeProperty('--orion-top')
   }
   const rect=s=>document.querySelector(s).getBoundingClientRect();
   const out=Math.round(document.documentElement.scrollWidth-innerWidth);
   const margin=Math.round(rect('.dock').y-rect('.console').bottom);
   const stage=Math.round(rect('.readout').top-rect('.stage').bottom);
   const over=Math.round(rect('.intro').height-innerHeight);
   const role=+getComputedStyle(document.querySelector('.role')).fontSize.replace('px','');
   return {out,margin,stage,over,role};
 },kind);
 result.push({w,h,kind,...r});
}
await context.close();await b.close();
fs.writeFileSync(dir+'/bounds.json',JSON.stringify(result,null,1));
const outside=result.filter(a=>a.out||a.role<12.99);
const hidden=result.filter(a=>a.margin<0);
console.log(cases.length,'screens, overflow or text',outside.length,'control below dock',hidden.length,'errors',errors);
for(const kind of new Set(cases.map(row=>row[2]))){
 const list=result.filter(a=>a.kind===kind);
 console.log(kind,'min margin',Math.min(...list.map(a=>a.margin)),list.filter(a=>a.margin<0).map(a=>a.w+'x'+a.h+':'+a.margin).join(', '));
}
