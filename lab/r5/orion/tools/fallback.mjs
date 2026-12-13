import {browserFor,visit,dir} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
try{
for(const [w,h] of [[390,844],[1440,900]]){
 const {context,p,errors}=await visit(b,w,h,{javaScriptEnabled:false},'',930);
 if(w===390)await p.screenshot({path:dir+'/noscript.png'});
 const show=async(s,shot)=>{
  await p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
  await p.waitForTimeout(200);
  if(w===390&&shot)await p.screenshot({path:dir+'/noscript-'+shot+'.png'});
 };
 await show('.proof','proof');
 const result=await p.evaluate(()=>({
  version:document.body.dataset.page,
  hero:document.querySelector('.poster').naturalWidth,
  paths:[...document.querySelectorAll('.static-shots a')].map(a=>a.getAttribute('href')),
  first:document.querySelector('.static-shots a')?.offsetHeight,
  inactive:[...document.querySelectorAll('button[type=button]')].filter(b=>b.offsetHeight&&!b.disabled).length,
  rate:document.querySelector('[data-count]').textContent,
  flash:document.querySelector('.console .thumb').offsetWidth,
  doors:document.querySelectorAll('.door').length,
  post:document.querySelector('form').method
 }));
 const pass=result.paths.length===2&&result.first>=44&&!result.inactive&&result.hero>1000&&!result.flash&&result.rate==='51'&&result.doors===3&&result.post==='post'&&!errors.length;
 console.log(w,pass?'ok':'FAIL',result,errors);
 report.push({w,h,pass,result,errors});
 await context.close();
}
}finally{await b.close()}
fs.writeFileSync(dir+'/noscript.json',JSON.stringify(report,null,2));
