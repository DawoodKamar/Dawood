import {browserFor,visit,dir} from './shared.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
const check=(name,pass,extra={})=>{console.log(pass?'ok':'FAIL',name,extra);report.push({name,pass,...extra})};
for(const [w,h,reduce] of [[390,844,false],[1440,900,false],[390,844,true]]){
 const id=w+(reduce?' quiet':'');
 const {context,p,errors}=await visit(b,w,h,{reducedMotion:reduce?'reduce':'no-preference'});
 const stamp=async()=>createHash('sha256').update(await p.locator('.stage canvas').evaluate(e=>e.toDataURL())).digest('hex').slice(0,12);
 const current=async()=>p.locator('[data-count]').textContent();
 const press=async()=>w<700?p.locator('.console label').last().tap():p.keyboard.press('Space');
 const name=await stamp();
 if(w>700)await p.locator('[name=quarter]').last().focus();
 await press();await p.waitForTimeout(reduce?100:500);
 const struck=await stamp();
 check(id+' repeat on 51',name!==struck && await current()==='51',{nameHash:name,struck});
 if(!reduce)await p.screenshot({path:dir+'/number-51-'+w+'.png'});
 if(reduce){await press();await p.waitForTimeout(100)}
 else await p.waitForTimeout(2300);
 const back=await stamp();
 check(id+' return to name',back===name && await current()==='51',{back});
 await p.locator('.plan').click();await p.waitForTimeout(reduce?100:910);
 const grid=await stamp();
 await p.locator('.console label').last().click();await p.waitForTimeout(350);
 check(id+' repeated selection in Grid',grid===await stamp()&&grid!==name&&grid!==struck,{grid});
 await p.locator('.plan').click();await p.waitForTimeout(reduce?100:920);
 check(id+' unchanged name after Grid',name===await stamp());
 check(id+' no console errors',!errors.length,{errors});
 await context.close();
}
await b.close();
fs.writeFileSync(dir+'/strike.json',JSON.stringify(report,null,2));
if(report.some(x=>!x.pass))process.exitCode=1;
