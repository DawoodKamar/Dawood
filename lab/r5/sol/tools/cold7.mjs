// Fresh contexts and no stored HTTP cache. Collect the first painted form
// and the actual animation separately from the outstanding page resources.
import {pw,base,folder,goto} from './browser.mjs'
import fs from 'node:fs'
const [version='v7',tag='cold',repeats='5',device='phone']=process.argv.slice(2)
const out=folder('v7/measure'),report=[]
const browser=await pw.chromium.launch()
try{
for(let i=0;i<+repeats;i++){
 const p=await browser.newPage(device==='phone'?{...pw.devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const session=await p.context().newCDPSession(p)
 await session.send('Network.enable')
 await session.send('Network.setCacheDisabled',{cacheDisabled:true})
 await p.addInitScript(()=>{
   window.f=[],window.long=[],window.cls=0
   new PerformanceObserver(entries=>entries.getEntries().forEach(e=>long.push([e.startTime,e.duration]))).observe({type:'longtask'})
   new PerformanceObserver(entries=>entries.getEntries().forEach(e=>{if(!e.hadRecentInput)window.cls+=e.value})).observe({type:'layout-shift'})
   let last=0
   function frame(t){
     const c=document.querySelector('.pile canvas')
     window.f.push([Math.round(t),last?Math.round((t-last)*10)/10:0,+(c?.dataset.forms||0),!!c?.parentElement.hasAttribute('data-playing')])
     last=t
     if(t<3500)requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
 })
 await goto(p,base+'/lab/r5/sol/'+version+'/',1510)
 const sample=await p.evaluate(()=>{
   const start=f.findIndex(x=>x[3]),end=f.findLastIndex(x=>x[3])+1
   const hot=f.slice(start+1,end+1),ds=hot.map(x=>x[1]).sort((a,b)=>a-b)
   const first=f.slice(0,start+1)
   return {size:[innerWidth,innerHeight,devicePixelRatio],fcp:performance.getEntriesByType('paint').at(-1)?.startTime,start:f[start]?.[0],end:f[end]?.[0],duration:f[end]?.[0]-f[start]?.[0],p95:ds[Math.floor(ds.length*.95)],max:ds.at(-1),long,cls,early:first.filter(x=>x[1]>25),slow:hot.filter(x=>x[1]>25),value:document.querySelector('.quarters [aria-pressed=true] span').textContent}
 })
 console.log(i,JSON.stringify(sample))
 report.push({sample,errors});fs.writeFileSync(out+version+'-'+tag+'-'+device+'.json',JSON.stringify(report,null,2))
 await p.close()
}
}finally{await browser.close()}
