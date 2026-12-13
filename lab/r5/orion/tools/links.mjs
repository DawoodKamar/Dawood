import {browserFor,visit,dir,addr,version} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const report=[];
const step=(name,pass,info)=>{report.push({name,pass,info});console.log(pass?'ok':'FAIL',name,info)};
for(const [w,h] of [[390,844],[1440,900]]){
 const {context,p,errors}=await visit(b,w,h);
 if (process.argv[3]==='trace'){
  p.on('console',msg=>{if(['debug','log'].includes(msg.type()))console.log(msg.type(),msg.text().slice(0,250))});
  p.on('framenavigated',frame=>console.log('url',frame.url()));
  await p.evaluate(()=>{
   for(const event of ['astro:before-preparation','astro:after-swap','astro:page-load','focusin','r3:door-closed'])document.addEventListener(event,e=>{
    console.log(JSON.stringify([event,performance.timeOrigin,Math.round(performance.now()),e.navigationType,document.body.dataset.page,document.querySelector('[data-count]')?.textContent,document.querySelector('input[name=name]')?.value,document.activeElement?.dataset.door,scrollY,history.state?.scrollY]));
   });
  });
 }
 const follow=async selector=>w<500?p.locator(selector).first().tap():p.locator(selector).first().click();
 const idle=async ms=>p.waitForTimeout(ms||1100);
 const state=async()=>p.evaluate(()=>({url:location.pathname,t0:performance.timeOrigin,scroll:scrollY,draft:document.querySelector('input[name=name]')?.value,q:document.querySelector('input[name=quarter]:checked')?.value,n:document.querySelector('[data-count]')?.textContent,focus:document.activeElement?.className,photos:[...document.querySelectorAll('.prints img')].map(s=>s.naturalWidth)}));
 try {
  await follow('.console label:first-of-type');
  await idle(800);
  for(const [path,selector] of [['cv','.dock .cv'],['thoughts','footer a[href*="thoughts"]']]){
   await p.locator(selector).first().scrollIntoViewIfNeeded();
   await idle(450);
   const was=await state();
   await follow(selector);
   await p.waitForURL('**/lab/r3/'+path+'/',{timeout:5500});
   await idle();
   step(w+' opens '+path,(await state()).url==='/lab/r3/'+path+'/',await p.title());
   await p.goBack();
   await p.waitForURL(addr+'**',{timeout:6000});
   await idle();
   const s=await state();
   step(w+' restores after '+path,s.q==='0'&&s.n==='6' && Math.abs(s.scroll-was.scroll)<2,{...s,y0:was.scroll});
  }
  await follow('.dock [data-index=work]');await idle(1650);
  const work=await p.evaluate(()=>({top:document.querySelector('#work').getBoundingClientRect().top,focus:document.activeElement?.id,current:document.querySelector('[aria-current]')?.dataset.index}));
  step(w+' dock, work',Math.abs(work.top)<2&&work.focus==='work'&&work.current==='work',work);
  for(const side of [1,0]){
   await p.locator('.compare button').nth(side).click();await idle(900);
   await p.locator('.prints').evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForTimeout(120);
   const detail=await p.evaluate(()=>[...document.querySelectorAll('.prints a')].map(a=>{
     const r=a.getBoundingClientRect();
     const live=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('a');
     return {src:a.href,visible:live===a,current:!a.hasAttribute('aria-hidden')&&a.tabIndex===0,img:a.querySelector('img').naturalWidth};
   }));
   step(w+' proof '+side,detail.every((d,i)=>d.img>0&&d.visible===(side===i)&&d.current===d.visible),detail);
  }
  if(await p.locator('.trigger').count()){
   await p.locator('.trigger').scrollIntoViewIfNeeded();await idle();
   await follow('.trigger');await idle();
   step(w+' sync demos',await p.locator('.tour i.lit').count()===19,await p.locator('.trigger').innerText());
  }
  if(await p.locator('.formation').count()){
   for(const [name,kind,cols,rows,expected] of [['calls','.voice',12,5,52],['pull requests','.tester',31,7,217]]){
    await p.locator(kind).evaluate(e=>e.scrollIntoView({block:'center'}));
    await idle(870);
    await follow(kind+' .formation');await idle(950);
    const measured=await p.locator(kind+' canvas').evaluate((c,{cols,rows})=>{
      const ctx=c.getContext('2d');
      const data=ctx.getImageData(0,0,c.width,c.height).data;
      const phone=cols===12;
      const gap=phone?1.43:1.6;
      const h=phone?.58:.7;
      const pad=phone?2.5:2.2;
      const y1=(rows-1)*gap;
      const u=Math.min(960/(cols-1+pad),670/(y1+h+pad+.65));
      const x0=(960-u*(cols-1))/2,y0=(670-u*(y1-h))*.5-u*.07;
      let copper=0,silver=0;
      for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
       const x=Math.round((x0+u*col)*c.width/960);
       const y=Math.round((y0+u*(gap*r-h))*c.width/960);
       const i=4*(c.width*y+x);
       const R=data[i],G=data[i+1],B=data[i+2];
       if(R>173&&G<192&&B<122)copper++;
       if(R>121&&B>120&&Math.abs(R-B)<40)silver++;
      }
      return {copper,silver};
    },{cols,rows});
    step(w+' '+name+' rendered grid',measured.copper===expected&&measured.silver===cols*rows-expected,measured);
    await p.locator(kind+' .formation').focus();
    await p.keyboard.press('Space');await idle(890);
    step(w+' '+name+' keyboard toggle',await p.locator(kind+' .formation').getAttribute('aria-pressed')==='false');
   }
  } else {
   if(await p.locator('.requests').count()){
    const n=await p.locator('.requests i').count();
    step(w+' PR count',n===217,n);
   }
   step(w+' calls',await p.locator('.bank i.passed').count()===52&&await p.locator('.bank i').count()===60,await p.locator('.voice figcaption').innerText());
  }
  await follow('.dock [data-index=contact]');await idle(1500);
  await p.locator('input[name=name]').fill('Test name');
  await follow('.dock [data-index=past]');await idle(1300);
  await follow('.door[data-door=chemistry] .portal');await p.waitForURL('**/lab/r3/chemistry/');await idle(1600);
  await p.keyboard.press('Escape');await p.waitForURL(addr+'**');await idle(1300);
  step(w+' keeps draft and slider',(await p.locator('input[name=name]').inputValue())==='Test name'&&(await state()).q==='0',await state());
  await follow('.dock .start');await idle(1500);
  step(w+' home restores',!((await state()).scroll),await state());
 }catch(err){step(w+' error',false,err.message.slice(0,320))}
 step(w+' console',!errors.length,errors);
 await context.close();
}
for(const [w,h] of [[360,640],[1440,900]]){
 const {context,p,errors}=await visit(b,w,h,{javaScriptEnabled:false},'',300);
 const check=await p.evaluate(()=>({image:document.querySelector('.poster')?.naturalWidth,titles:document.querySelector('h1')?.getAttribute('aria-label'),overflow:document.documentElement.scrollWidth-innerWidth,doors:document.querySelectorAll('[data-door]').length,form:document.querySelector('form')?.method}));
 step(w+' no JS fallback',check.image>0&&check.overflow===0&&check.titles==='Dawood Kamar'&&check.doors===3&&check.form==='post'&&!errors.length,check);
 await context.close();
}
fs.writeFileSync(dir+'/links.json',JSON.stringify(report,null,2));
if(report.some(r=>!r.pass))process.exitCode=1;
await b.close();
