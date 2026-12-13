import {browserFor,visit,dir,version} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
for(const [w,h,scale] of [[390,844,2],[1440,900,1]]){
 const {p,context,errors}=await visit(b,w,h,{deviceScaleFactor:scale});
 const result=await p.evaluate(async()=>{
  function test(name,action,ms=850){
    return new Promise(resolve=>{
      const delta=[];
      let start,prior;
      function frame(t){
        if(start==null){start=t;prior=t}else delta.push(t-prior);
        action((t-start)/ms,delta.length);
        prior=t;
        if(t-start<ms){requestAnimationFrame(frame);return}
        delta.sort((a,b)=>a-b);
        const N=x=>Number(x.toFixed(1));
        resolve({name,n:delta.length,fps:N(1000*delta.length/(t-start)),median:N(delta[Math.floor(delta.length*.5)]),p95:N(delta[Math.floor(delta.length*.95)]),max:N(delta.at(-1)),over35ms:delta.filter(dt=>dt>35).length});
      }
      requestAnimationFrame(frame);
    });
  }
  const rows=[];
  const tap=selector=>async(s,i)=>{if(i===0)document.querySelector(selector)?.click()};
  rows.push(await test('settled',()=>{},520));
  rows.push(await test('51 to 6',tap('.console label:first-of-type')));
  rows.push(await test('6 to 51',tap('.console label:last-of-type')));
  rows.push(await test('top-down count',tap('.plan')));
  rows.push(await test('back into relief',tap('.plan')));
  const height=document.documentElement.scrollHeight-innerHeight;
  rows.push(await test('full scroll',s=>scrollTo(0,Math.round(height*s)),3900));
  for(const [label,root,button] of [['217 grid','.gate','.tester button'],['60 grid','.calls','.voice button'],['19 demos','.ring','.trigger']]){
    if(!document.querySelector(button))continue;
    document.querySelector(root).scrollIntoView({block:'center',behavior:'instant'});
    await new Promise(r=>setTimeout(r,210));
    rows.push(await test(label,tap(button)));
  }
  return rows;
 });
 console.log(w);console.table(result);report.push({w,h,scale,result,errors});await context.close()
}
fs.writeFileSync(dir+'/frames.json',JSON.stringify(report,null,2));await b.close();
