import {browserFor,addr,dir} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const results=[];
const errs=[];
try{
 const context=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 await context.addInitScript(()=>{delete Document.prototype.startViewTransition});
 const p=await context.newPage();
 if(process.env.ORION_STABLE==='1')await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:4321\//,()=>{});
 p.on('pageerror',err=>errs.push(err.message));
 p.on('console',msg=>{if(msg.type()==='error')errs.push(msg.text())});
 await p.goto(addr);await p.waitForTimeout(950);
 const disabled=await p.evaluate(()=>!document.startViewTransition);
 for(const id of ['chemistry','hazmat','workshop']){
  const selector='[data-door="'+id+'"]';
  await p.locator(selector).evaluate(el=>el.scrollIntoView({block:'center'}));
  await p.waitForTimeout(250);
  const y=await p.evaluate(()=>scrollY);
  await p.locator(selector).tap({timeout:5000});
  await p.waitForURL('**/lab/r3/'+id+'/',{timeout:6000});
  await p.waitForTimeout(1050);
  await p.locator('a[data-back]').first().tap({timeout:5000});
  await p.waitForURL(addr+'**',{timeout:5000});
  await p.waitForTimeout(950);
  const r=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset.door,stuck:document.documentElement.dataset.r3Trip||null}));
  const pass=disabled&&r.y===y&&r.focus===id&&!r.stuck&&!errs.length;
  console.log(id,pass?'ok':'FAIL',y,r,errs);
  results.push({id,pass,disabled,expected:y,...r});
 }
 await context.close();
}finally{
 await b.close();
 fs.writeFileSync(dir+'/plain-rooms.json',JSON.stringify({results,errs},null,2));
}
