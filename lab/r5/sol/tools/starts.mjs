import {open,sizes,goto,base,folder} from './browser.mjs'
import {grid} from './study.mjs'
const v=process.argv[2]||'v3'
const b=await open()
const dir=folder(v+'/screens')
const pics=[]
for (const [w,h] of process.argv[3]==='entry'?[]:[[360,640],[375,667],[390,844],[430,932],[844,390],[960,710],[1280,720],[1920,1080]]) {
 const p=await b.newPage(sizes(w,h));await goto(p,base+'/lab/r5/sol/'+v+'/',1080)
 const start=await p.screenshot()
 if(w<600) pics.push(start)
 else await grid(v+'-wide-'+w,[start],1,720,Math.round(h*720/w))
}
if(pics.length)await grid(v+'-narrow',pics,4,360,781)
const p=await b.newPage(sizes(390,844))
await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:4321\//,s=>s.send(JSON.stringify({type:'connected'})))
await p.addInitScript(()=>{
  window.seq=[]
  let last=0
  const track=(t)=>{
    const q=s=>document.querySelector(s)
    if(t-last>=55||t<=120){
      seq.push([Math.round(t),q('.quarters button[aria-pressed=true] span')?.textContent,q('.fan canvas')?.dataset.forms,q('.pile')?.className])
      last=t
    }
    if(t<1600)requestAnimationFrame(track)
  }
  requestAnimationFrame(track)
})
await p.goto(base+'/lab/r5/sol/'+v+'/',{waitUntil:'domcontentloaded'})
const samples=[]
const t0=Date.now()
for(let n=0;n<12;n++){
 const target=t0+110*n
 if(target>Date.now())await p.waitForTimeout(target-Date.now())
 try{samples.push(await p.screenshot())}catch{n--;await p.waitForTimeout(25)}
}
console.log('intro',await p.evaluate(()=>[seq,performance.getEntriesByType('paint').map(x=>[x.name,x.startTime])]))
await grid(v+'-entry',samples,6,215,465)
await b.close()
