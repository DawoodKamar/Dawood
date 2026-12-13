import {browserFor,visit,dir} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
for(const [w,h] of [[390,844],[360,640],[1440,900]]){
 const {context,p,errors}=await visit(b,w,h,{reducedMotion:'reduce'},'',130);
 const order=[];
 for(let i=0;i<42;i++){
  await p.keyboard.press('Tab');
  await p.waitForTimeout(42);
  const r=await p.evaluate(()=>{
   const el=document.activeElement;
   if(el===document.body)return;
   const name=(el.getAttribute('aria-label')||el.getAttribute('name')||el.innerText||'').trim().slice(0,25);
   const box=el.getBoundingClientRect();
   // A focused control must expose its centre. Inline links have an
   // enlarged hit area, so check the centre of the actual control.
   const cx=box.left+box.width/2,cy=box.top+box.height/2;
   const hit=document.elementFromPoint(cx,cy);
   const ok=hit && (el.contains(hit)||hit.contains(el));
   return {name,ok:!!ok,tag:el.localName,rect:[box.x,box.y,box.width,box.height].map(Math.round),scroll:scrollY,blocker:ok?null:hit?.outerHTML.slice(0,72)};
  });
  if(!r||i>1&&r.name===order[0]?.name)break;
  order.push(r);
  if(!r.ok)await p.screenshot({path:dir+'/blocked-'+w+'-'+i+'.png'});
 }
 const bad=order.filter(e=>!e.ok);
 console.log(w,order.length,'controls.',bad.length,'hidden.',bad,errors);
 report.push({w,h,order,errors});
 await context.close();
}
fs.writeFileSync(dir+'/keyboard.json',JSON.stringify(report,null,2));
await b.close();
