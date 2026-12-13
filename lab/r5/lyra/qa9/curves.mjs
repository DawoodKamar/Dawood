import {start,open,dir,context,sizes,tap,position} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const v=process.argv[2]||'v9',folder=dir(v),b=await start()
const results=[]
try {
for(const [w,h]of sizes){
 const {p,c,errors}=await context(b,w,h)
 await p.addInitScript(()=>{
  const previous=Element.prototype.animate
  window.timings=[]
  Element.prototype.animate=function(frames,params){
    if(this.closest('main,footer,.dock'))timings.push({from:this.className?.baseVal||this.className||this.id,duration:params.duration,easing:params.easing||[...new Set(frames.map(f=>f.easing).filter(Boolean))]})
    return previous.call(this,frames,params)
  }
 })
 await open(p,v);await p.waitForTimeout(930)
 await tap(p,'.machine');await p.waitForTimeout(520)
 const styles=await p.evaluate(()=>{
   const result=new Map()
   for(const el of document.querySelectorAll('.r3-skip,main,main *,footer,footer *,.dock,.dock *')){
    for(const pseudo of [null,'::after','::before']){
     const cs=getComputedStyle(el,pseudo)
     if(pseudo&&cs.content==='none')continue
     for(const prop of ['transition','animation']){
      const times=cs[prop+'Duration'].split(', ')
      const curves=cs[prop+'TimingFunction'].split(/, (?=[a-z])/)
      times.forEach((duration,i)=>{
        if(duration==='0s')return
        const id=[duration,curves[i%curves.length]].join(' ')
        if(!result.has(id))result.set(id,el.className?.baseVal||el.className||el.id||el.localName)
      })
     }
    }
   }
   return [...result]
 })
 for(const tag of ['.archive','.checks','.change-count','.door-row.workshop']){
  await position(p,tag);await p.waitForTimeout(tag==='.archive'?1450:450)
  if(tag==='.archive'){await tap(p,'[data-stop="3"]');await p.waitForTimeout(400)}
  if(tag==='.change-count')await tap(p,tag)
 }
 const animations=await p.evaluate(()=>timings),durations=[...new Set(animations.map(a=>a.duration))]
 const curves=[...new Set(animations.flatMap(a=>a.easing))]
 console.log(w,styles,durations,curves,errors)
 const validCSS=styles.every(([rule])=>['0.32s cubic-bezier(0.16, 1, 0.3, 1)','0.8s cubic-bezier(0.16, 1, 0.3, 1)'].includes(rule))
 if(!validCSS||durations.some(t=>![320,800].includes(t))||curves.some(e=>e!=='cubic-bezier(.16,1,.3,1)')||errors.length)process.exitCode=1
 results.push({w,styles,animations,errors})
 await c.close()
}
}finally{await b.close()}
writeFileSync(folder+'/curves.json',JSON.stringify(results,null,1)+'\n')
