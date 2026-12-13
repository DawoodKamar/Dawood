import {browser,open,load,visit,out,version} from './browser.mjs';
import fs from 'node:fs';
const b=await browser(),rows=[];
for(const [w,h,rm] of [[390,844,false],[1440,900,false],[390,844,true]]){
 const {p,c,problems}=await open(b,w,h,{reducedMotion:rm?'reduce':'no-preference'});
 const record={w,h,rm,problems};rows.push(record);
 p.setDefaultTimeout(6700);
 const press=async s=>w<500?p.locator(s).tap():p.locator(s).click();
 const wait=ms=>p.waitForTimeout(ms);
 try{
  await load(p);await wait(980);
  await press('[data-count="6"]');await wait(370);
  await visit(p,'[data-lens]',w<500?.08:.15);await wait(520);
  const state=()=>p.evaluate(()=>({y:scrollY,focus:document.activeElement.dataset.door,selected:document.querySelector('.room[data-selected=true]')?.dataset.door,quarter:document.querySelector('[data-instrument]')?.dataset.total}));
  record.start=await state();
  await p.evaluate(()=>{
    document.addEventListener('astro:before-swap',()=>{
      const active=document.querySelector('.iris .active');
      if(active)sessionStorage.setItem('vega-check-plate',JSON.stringify({clip:getComputedStyle(active).clipPath,ready:active.complete&&active.naturalWidth>0,number:active.dataset.plate}));
    },{once:true});
  });
  await press('[data-door=chemistry]');
  await p.waitForURL('**/lab/r3/chemistry/');await wait(1150);
  record.plate=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('vega-check-plate')));
  if(record.plate?.number!=='0'||!record.plate?.ready||!record.plate?.clip.startsWith('circle(50%'))problems.push('The new plate was still opening at capture.');
  await visit(p,'.r3-exit-next',.54);await wait(550);
  record.next=await p.locator('.r3-exit-next').getAttribute('href');
  await press('.r3-exit-next');await p.waitForURL('**/lab/r3/hazmat/');await wait(1230);
  await press('.r3-back[data-back]');await p.waitForURL('**/lab/r5/vega/'+version+'/**');await wait(1530);
  record.after=await state();
  if(record.after.y!==record.start.y)problems.push('Return y drifted');
  if(record.after.focus!=='hazmat'||record.after.selected!=='hazmat')problems.push('Origin was not the last room');
  if(record.after.quarter!==record.start.quarter)problems.push('Reading was lost');
  await p.screenshot({path:out+'/'+w+(rm?'-rm':'')+'-multi.png'});
 }catch(e){problems.push(e.message)}
 console.log(record);await c.close();
}
await b.close();fs.writeFileSync(out+'/multi.json',JSON.stringify(rows,null,2)+'\n');
if(rows.some(r=>r.problems.length))process.exitCode=1;
