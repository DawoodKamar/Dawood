import {browserFor,visit,dir} from './shared.mjs';
const b=await browserFor();
const {p,context}=await visit(b,390,844);
p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
await p.evaluate(()=>{
 const log=type=>{
  const row=document.querySelector('.door[data-door=hazmat]')?.getBoundingClientRect();
  const data={t:Math.round(performance.now()),page:document.body.dataset.page,y:scrollY,width:innerWidth,len:document.documentElement.scrollHeight,offset:row&&row.top+scrollY,top:row?.top,sector:document.querySelector('.work')?.getBoundingClientRect().height,state:document.documentElement.dataset.r3Trip,from:sessionStorage.getItem('r3-door')};
  console.log(type+' '+JSON.stringify(data));
 };
 for(const name of ['pointerdown','astro:before-preparation','astro:before-swap','astro:after-swap','astro:page-load','r3:door-closed','r3:door-reveal','scroll'])document.addEventListener(name,e=>log(name),{passive:true});
 document.addEventListener('astro:page-load',()=>{[16,64,256,700,1000].forEach(ms=>setTimeout(()=>log(String(ms)),ms))});
});
for(const id of ['chemistry','hazmat','workshop']){
 await p.locator('.door[data-door='+id+']').evaluate(e=>e.scrollIntoView({block:'center'}));
 await p.waitForTimeout(570);
 await p.evaluate(()=>scrollBy(0,31));
 await p.waitForTimeout(300);
 const y=await p.evaluate(()=>scrollY);
 console.log('expected '+y);
 await p.locator('.door[data-door='+id+']').tap();
 await p.waitForTimeout(1780);
 if(id==='chemistry')await p.keyboard.press('Escape');
 if(id==='hazmat')await p.goBack();
 if(id==='workshop')await p.locator('a[data-back]').first().tap();
 await p.waitForTimeout(1520);
 console.log('actual '+(await p.evaluate(()=>scrollY)));
}
await b.close()
