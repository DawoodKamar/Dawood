import {browserFor,visit,dir,addr,version} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
for(const [w,h] of [[390,844],[1440,900]]){
 const {context,p,errors}=await visit(b,w,h,{reducedMotion:'reduce'});
 await p.addScriptTag({path:process.env.AXE_PATH||'../Sharp/node_modules/axe-core/axe.min.js'});
 const status=await p.evaluate(async ()=>{
   const audit=await window.axe.run(document.body,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
   const result={};
   for (const code of ['violations','incomplete']) result[code]=audit[code].map(v=>({rule:v.id,items:v.nodes.map(n=>[n.target,n.failureSummary])}));
   result.animations=document.getAnimations().filter(a=>a.playState==='running').length;
   result.words=document.querySelector('main').innerText.trim().split(/\s+/).length-3;
   result.min=Array.from(document.querySelectorAll('main,nav,footer')).flatMap(el=>[...el.querySelectorAll('*')]).filter(el=>el.getBoundingClientRect().width&&el.innerText&&el.children.length===0).reduce((v,el)=>Math.min(v,parseFloat(getComputedStyle(el).fontSize)),200);
   return result;
 });
 console.log(w,JSON.stringify(status).slice(0,2200));report.push({w,h,...status,errors});
 await context.close();
}
fs.writeFileSync(dir+'/accessibility.json',JSON.stringify(report,null,2));await b.close()
