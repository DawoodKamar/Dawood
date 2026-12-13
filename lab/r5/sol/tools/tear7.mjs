// Three ways to read the same eight fields. Record the live tear, its reverse,
// and the unmodified originals separately from the performance harness.
import {pw,sizes,base,goto,folder} from './browser.mjs'
import {grid} from './study.mjs'
import {renameSync,writeFileSync} from 'node:fs'
const out=folder('v7'),film=folder('v7/motion'),url=base+'/lab/r5/sol/v7/'
const browser=await pw.chromium.launch(),results=[],issues=[],errors=[]
const [mode='all',tag='tear']=process.argv.slice(2)
try{
for(const [w,h,quiet,noscript] of [[390,844],[1440,900],[360,640],[844,390],[390,844,true],[1440,900,true],[390,844,false,true]]){
 if(mode!=='all'&&mode!==String(w))continue
 const video=(w===390||w===1440)&&!quiet&&!noscript,phone=w<600
 const ctx=await browser.newContext(sizes(w,h,{reducedMotion:quiet?'reduce':'no-preference',javaScriptEnabled:!noscript,...video?{recordVideo:{dir:film,size:{width:w,height:h}}}:{}}))
 const p=await ctx.newPage()
 p.setDefaultTimeout(4800)
 const wait=t=>p.waitForTimeout(t),q=s=>p.locator(s)
 const check=(rule,label,data)=>{if(!rule)issues.push([w,h,label,data])}
 p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 await goto(p,url,video?1080:370)
 const active=async()=>p.evaluate(()=>{
   const q=s=>document.querySelector(s)
   const visible=s=>getComputedStyle(q(s)).visibility==='visible'&&!q(s).inert
   const m=q('main')
   return {y:scrollY,wordCount:m.innerText.trim().split(/\s+/).length-4,
     states:[visible('.c0'),visible('.c1')],moving:q('.proof').hasAttribute('data-moving'),focus:document.activeElement.className,
     bar:Math.round(q('.book').getBoundingClientRect().top),height:document.documentElement.scrollHeight,
     heads:[q('.c0 strong').innerText,q('.c1 strong').innerText],
     originals:[...m.querySelectorAll('.capture')].map(a=>a.getAttribute('href')),
     n:[...m.querySelectorAll('.fields')].map(f=>f.children.length)}
 })
 const entry={w,h,quiet:!!quiet,noscript:!!noscript,start:await active()}
 results.push(entry)
 check(entry.start.n.join()==='8,1','field count',entry.start.n)
 if(quiet||noscript){
   check(entry.start.states.every(Boolean),'missing static evidence',entry.start)
   check(!await q('.tear').isVisible(),'static control',entry.start)
   await q('.proof').evaluate(n=>n.scrollIntoView({block:'start'}))
   await wait(165)
   await p.screenshot({path:out+'screens/'+(quiet?'quiet':'nojs')+'-work-'+w+'.png'})
 }else{
   const oldY=await q('.proof').evaluate(n=>Math.round(n.getBoundingClientRect().top+scrollY-62))
   const scroll=async y=>p.evaluate(to=>scrollTo(0,to),y)
   await scroll(oldY);await wait(380)
   const old=entry.old=await active()
   check(old.states.join()==='true,false','opening selection',old)
   const read=async i=>{
     const link=q('.capture').nth(i)
     if(phone)await link.tap()
     else {await link.focus();await p.keyboard.press('Enter')}
     await q('dialog[open] img').evaluate(img=>img.decode());await wait(380)
     const modal=await q('dialog').evaluate(d=>({src:d.querySelector('img').getAttribute('src'),focus:document.activeElement.className,active:d.dataset.capture,alt:d.querySelector('img').alt}))
     check(+modal.active===i&&new URL(modal.src,base).pathname===old.originals[i]&&modal.alt.length>15,'modal source',modal)
     if(video)await p.screenshot({path:out+'screens/source-'+i+'-'+w+'.png'})
     await p.keyboard.press('Escape');await wait(130)
     check(await link.evaluate(n=>document.activeElement===n),'dialog return focus',i)
   }
   const frames=[]
   if(video)frames.push(await p.screenshot())
   const toggle=async()=>{
      if(phone)await q('.tear').tap()
      else {await q('.tear').focus();await p.keyboard.press('Enter')}
   }
   const sample=async()=>{
     const began=performance.now()
     for(const ms of [55,140,200,268,343,455,625,940]){
       const remaining=began+ms-performance.now()
       if(remaining>0)await wait(remaining)
       if(video)frames.push(await p.screenshot())
     }
   }
   await toggle();await sample()
   const after=entry.after=await active()
   check(after.states.join()==='false,true'&&!after.moving&&after.height===old.height,'tear or layout shift',after)
   await wait(130)
   await toggle();await sample()
   const returned=entry.returned=await active()
   check(returned.states.join()==='true,false'&&!returned.moving&&returned.height===old.height,'feed or layout shift',returned)
   if(video){
     await grid('v7-'+tag+'-frames-'+w,frames,phone?6:4,phone?182:332,phone?394:208)
     await read(0);await toggle();await wait(920);await read(1)
   }
   await toggle();await wait(95);await toggle();await wait(1010)
   const interrupted=entry.interrupted=await active()
   check(!interrupted.moving&&interrupted.states.join()=== (video?'false,true':'true,false'),'interrupted',interrupted)
   // Exit the interaction, roll back to the cover and read down naturally.
   await p.evaluate(()=>document.activeElement.blur());await scroll(0);await wait(165)
   await scroll(oldY+Math.max(244,Math.max(0,760-h)));await wait(1050)
   const natural=entry.natural=await active()
   check(natural.states.join()==='false,true'&&!natural.moving,'auto',natural)
   await scroll(oldY-145);await wait(910)
   const backwards=entry.up=await active()
   check(backwards.states.join()==='true,false'&&!backwards.moving,'scroll back',backwards)
 }
 console.log(w,h,entry.quiet,entry.noscript,entry.start.wordCount,entry.after?.wordCount,issues.length,errors.length)
 const rec=p.video()
 await ctx.close()
 if(video)renameSync(await rec.path(),film+tag+'-'+w+'.webm')
 writeFileSync(out+tag+'.json',JSON.stringify({results,issues,errors},null,2))
}
}finally{
  await browser.close()
  writeFileSync(out+tag+'.json',JSON.stringify({results,issues,errors},null,2))
  console.log('Issues',JSON.stringify(issues).slice(0,580),'Errors',errors)
}
if(issues.length||errors.length)process.exitCode=1
