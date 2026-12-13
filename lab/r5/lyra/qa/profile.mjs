import {start,context,open,dir,drag,tap} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v3',factor='1']=process.argv.slice(2)
const b=await start()
const {p,c,errors}=await context(b,390,844,{deviceScaleFactor:+factor})
try{
 await p.addInitScript(()=>{
   window.timing={frames:[],long:[],shifts:[],marks:[]}
   const mark=label=>timing.marks.push({label,time:performance.now()})
   window.mark=mark
   let previous
   function frame(t){
     if(previous)timing.frames.push({at:t,dt:t-previous})
     previous=t
     requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
   new PerformanceObserver(entries=>{for(const entry of entries.getEntries())timing.long.push([entry.startTime,entry.duration])}).observe({type:'longtask',buffered:true})
   new PerformanceObserver(entries=>{for(const entry of entries.getEntries())if(!entry.hadRecentInput)timing.shifts.push([entry.startTime,entry.value])}).observe({type:'layout-shift',buffered:true})
   addEventListener('DOMContentLoaded',()=>mark('poster'))
 })
 await open(p,v)
 await p.waitForTimeout(1390)
 await p.evaluate(()=>mark('control'))
 await drag(p,'.machine',.81,.13,25,13)
 await p.waitForTimeout(430)
 await tap(p,'[data-rate="51"]')
 await p.waitForTimeout(490)
 await p.evaluate(async()=>{
   mark('scroll')
   const y=document.documentElement.scrollHeight-innerHeight
   const start=performance.now()
   await new Promise(resolve=>{
    function animate(t){
      const k=Math.min(1,(t-start)/8500)
      scrollTo(0,k*y)
      if(k<1)requestAnimationFrame(animate)
      else resolve()
    }
    requestAnimationFrame(animate)
   })
   mark('rest')
 })
 await p.waitForTimeout(660)
 const results=await p.evaluate(()=>{
   const {frames,marks,long,shifts}=timing
   const sections=marks.map(({time,label},i)=>{
     let d=frames.filter(f=>f.at>=time&&f.at<(marks[i+1]?.time||Infinity)).map(a=>a.dt).sort((a,b)=>a-b)
     const q=k=>Number((d[Math.floor(d.length*k)]||0).toFixed(1))
     return {label,frames:d.length,median:q(.5),p95:q(.95),p99:q(.99),worst:q(.999),over25ms:d.filter(n=>n>25).length,over50ms:d.filter(n=>n>50).length}
   })
   const resource=performance.getEntriesByType('resource')
   const totals={}
   for(const r of resource){
     const kind=r.name.split('?')[0].split('.').at(-1)
     if(['webp','woff2','svg','png','jpg'].includes(kind))totals[kind]=(totals[kind]||0)+r.encodedBodySize
   }
   return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,sections,long,shifts,totals,paint:performance.getEntriesByType('paint').map(n=>[n.name,Math.round(n.startTime)])}
 })
 console.log(results,errors)
 writeFileSync(dir(v)+'/profile-'+factor+'.json',JSON.stringify({...results,errors},null,2)+'\n')
}finally{await c.close();await b.close()}
