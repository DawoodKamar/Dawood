// Sample the actual painted controls, including sticky phases and the
// reduced-motion and short-viewport layouts, as they pass the edge ticket.
import {pw,base,goto,folder,sizes} from './browser.mjs'
import fs from 'node:fs'
const out=folder('v7'),url=base+'/lab/r5/sol/v7/'
const b=await pw.chromium.launch(),report=[],issues=[],errors=[]
try{
for(const [w,h,rm] of [[360,640],[390,844],[412,915],[430,932],[768,980],[820,860],[844,390],[1024,768],[1440,900],[1920,1080],[390,844,true]]){
 const p=await b.newPage(sizes(w,h,{reducedMotion:rm?'reduce':'no-preference'}))
 p.setDefaultTimeout(4600)
 p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 await goto(p,url,145)
 const result=await p.evaluate(async()=>{
   const q=s=>document.querySelector(s),nav=q('.dock')
   const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
   const pill=[...nav.querySelectorAll('a')].slice(1)
   const marks=[...document.querySelectorAll('.tab, h2, .line, .fields span, .original, .inline, .tear, .repeat, .letter button, .check-ink strong, .foot a, .quarters button, .half p, .story p, .lesson p, .test-left p, .test-right p, .after p')]
   const issues=[],entries=[],hits=[],widths=[]
   let last,marked=0,hitTests=0
   const base=q('.contact').getBoundingClientRect().top
   const height=document.documentElement.scrollHeight-innerHeight
   const frames=()=>new Promise(requestAnimationFrame)
   const from=e=>e.getBoundingClientRect()
   const intersect=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
   const fail=(type,x)=>{if(issues.length<12)issues.push([type,Math.round(scrollY),x])}
   const step=innerWidth===390?53:115
   const stops=[0,56,75,77,97,200,420,...Array.from({length:Math.floor(height/step)},(_,i)=>(i+1)*step).filter(x=>x>425),height,base-30,base-185,Math.round(height*.52),0]
   for(const y of stops){
     scrollTo(0,Math.round(y)); await frames();await frames()
     const r=from(nav),style=getComputedStyle(nav)
     const visible=style.pointerEvents!=='none'&&+style.opacity>0
     if(visible!==last)entries.push([Math.round(scrollY),visible,r.x,r.y])
     last=visible
     if(!visible&&scrollY+innerHeight<base-4)fail('missing ticket',r.x)
     if(visible){
       for(const a of pill){
         const z=from(a),x=(z.left+z.right)*.5,y=(z.top+z.bottom)*.5
         if(z.width<43.9||z.height<43.9)fail('target',z.width)
         hitTests++
         if(document.elementFromPoint(x,y)?.closest('a')!==a)fail('blocked',a.textContent)
       }
       for(const el of marks){
         if(el.closest('[inert]')||getComputedStyle(el).visibility==='hidden'||el.classList.contains('sr'))continue
         const c=from(el)
         if(!c.width||!c.height)continue
         marked++
         if(intersect(c,r))fail('overlap',[el.className,el.innerText.slice(0,25),Math.round(c.right),Math.round(r.left)])
       }
     }
   }
   for(const el of document.querySelectorAll('.tab strong')){
     const line=parseFloat(getComputedStyle(el).fontSize)
     const tab=from(el.closest('.tab')),door=from(el.closest('.door'))
     widths.push([el.innerText,Math.round(100*el.offsetHeight/line)/100,Math.round(door.right-tab.right)])
     if(tab.right>door.right+2)fail('label clipped',el.textContent)
   }
   return {quiet,issues,entries,hitTests,marked,widths,stops:stops.length}
 })
 console.log(w,h,rm?'reduced':'motion',result.stops,result.hitTests,result.issues.length,result.widths.map(a=>a[1]),JSON.stringify(result.issues[0]||[]))
 if(result.issues.length)issues.push([w,h,result.issues])
 report.push({w,h,...result})
 await p.close()
 fs.writeFileSync(out+'attention.json',JSON.stringify({report,issues,errors},null,2))
}
}finally{await b.close()}
if(issues.length||errors.length)process.exitCode=1
