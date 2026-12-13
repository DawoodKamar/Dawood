import {browser,open,load,visit,slide,out,version} from './browser.mjs';
import fs from 'node:fs';
const b=await browser();
const results=[];
for(const [w,h,rm] of [[390,844,false],[1440,900,false],[390,844,true],[640,360,false],[844,390,false]]){
 const phone=w<1024;
 const {p,c,problems}=await open(b,w,h,{hasTouch:phone,isMobile:phone,reducedMotion:rm?'reduce':'no-preference'});
 const run={w,h,rm,problems};results.push(run);
 const pause=ms=>p.waitForTimeout(ms);
 const select=async el=>phone?el.tap():el.click();
 const verify=(flag,key,detail)=>{if(!flag)problems.push(key);run[key]=detail??flag};
 p.setDefaultTimeout(4800);
 try{
   await load(p);await pause(970);
   const check=async n=>{
     const panel=await p.evaluate(()=>{
       const q=s=>document.querySelector(s);
       const selected=q('.dates [aria-pressed=true]');
       return {pos:+q('[data-wheel]').getAttribute('aria-valuenow'),units:+q('[data-units]').innerText,
       value:+selected.dataset.count,rate:selected.dataset.rate,
       amount:+getComputedStyle(q('.housing')).getPropertyValue('--length'),cut:q('[data-tips]').getAttribute('d'),
       above:q('.dates').getBoundingClientRect().bottom<=innerHeight+1};
     });
     const k=[6,24,51][n];
     verify(panel.pos===n&&panel.units===k&&panel.value===k&&Math.abs(panel.amount-k/51)<.00001&&panel.above,'reading'+n,panel);
   };
   await check(2);
   if(phone){
     const d=await p.locator('.dates').boundingBox();
     const session=await c.newCDPSession(p);
     const send=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:d.x+x*d.width,y:d.y+d.height+(h>560?3:-3)}]:[]});
     await send('touchStart',.83);
     for(let i=0;i<15;i++){await send('touchMove',.83-.72*i/14);await pause(13)}
     await send('touchEnd');await session.detach();await pause(375);
   }else{await slide(p,'.dates',.85,.1);await pause(375)}
   await check(0);
   await select(p.locator('[data-count="24"]'));await pause(355);await check(1);
   if(w<800&&h<500)await p.screenshot({path:out+'/'+w+'-reading.png'});
   const overlap=await p.evaluate(()=>{
     const entries=[...document.querySelectorAll('.dock a')].map(a=>a.getBoundingClientRect()).filter(b=>b.width>0);
     return entries.slice(1).map((r,i)=>r.left-entries[i].right);
   });
   verify(overlap.every(v=>v>=-1),'dockSpacing',overlap);
   await visit(p,'.proof',h<500?.07:.16);await pause(330);
   const stage=async (k,key)=>{
     const value=await p.evaluate(()=>{
       const active=document.querySelector('.proof [aria-pressed=true]');
       const readout=document.querySelector('[data-stage-readout]');
       return {stage:active.textContent,value:readout.textContent,matching:readout.textContent===active.dataset.stage,
       lines:Math.round(readout.offsetHeight/parseFloat(getComputedStyle(readout).lineHeight))};
     });
     verify(value.stage===['Prototype','Rebuild','Audit','Launch'][k]&&value.matching&&value.lines===1,key,value);
   };
   for(let i=0;i<4;i++){
     const ctrl=p.locator('[data-stage]').nth(i);
     await select(ctrl);await pause(rm?45:370);await stage(i,'stop'+i);
     if(i===0&&w===390&&!rm)await p.screenshot({path:out+'/390-prototype.png'});
   }
   if(h>560){
     await slide(p,'.proof',.95,.08);await pause(350);await stage(0,'rewound');
     const first=p.locator('[data-stage]').first();await first.focus();await p.keyboard.press('ArrowRight');await pause(352);
     await stage(1,'stepKey');await p.keyboard.press('End');await pause(352);await stage(3,'lastKey');
   }
   if(w===390&&!rm){
     await visit(p,'[data-lens]',.59);await pause(340);await p.screenshot({path:out+'/390-portal-tilted.png'});
     await visit(p,'[data-lens]',.31);await pause(250);
     const a=p.locator('[data-lens]');
     await a.focus();await p.keyboard.press('ArrowRight');await pause(380);
     verify((await a.getAttribute('aria-label')).includes('Chemistry'),'lensKeys');
     await p.keyboard.press('ArrowLeft');await pause(380);
     verify((await a.getAttribute('aria-label')).includes('Trucks'),'lensKeysBack');
   }
   await visit(p,'#contact');await p.locator('[name=name]').fill('    ');
   verify(await p.locator('[name=name]').evaluate(el=>!el.validity.valid),'whitespaceRejected');
   await p.locator('[name=name]').fill('Dawood');await p.locator('[name=email]').fill('invalid');
   verify(await p.locator('[name=email]').evaluate(el=>!el.validity.valid),'badEmailRejected');
 }catch(err){problems.push(err.message)}
 console.log(version,w,rm,problems,run.dockSpacing);
 await c.close();
}
await b.close();
fs.writeFileSync(out+'/tape.json',JSON.stringify(results,null,2)+'\n');
if(results.some(r=>r.problems.length))process.exitCode=1;
