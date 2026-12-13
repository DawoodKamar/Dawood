import {pw,base,goto,folder} from './browser.mjs'
import fs from 'node:fs'
const v=process.argv[2]||'v7',out=folder(v==='v4'?'v5':v)
const b=await pw.chromium.launch()
const url=base+'/lab/r5/sol/'+v+'/'
const samples=[]
let issues=0
try{
 const p=await b.newPage({...pw.devices['iPhone 13'],viewport:{width:390,height:844}})
 const touch=await p.context().newCDPSession(p)
 await goto(p,url,1270)
 await p.evaluate(()=>{
  window.points=[]
  for(const name of ['pointerdown','pointermove','pointerup']){
   document.addEventListener(name,e=>{
    if(name==='pointerdown')window.points=[]
    window.points.push([Math.round(e.timeStamp),e.clientX,name])
   },true)
  }
 })
 const sleep=ms=>p.waitForTimeout(ms)
 for(const [a,bx,duration,hold] of [[280,254,500,70],[280,241,530,90],[280,238,543,90],[280,208,640,115],[100,172,640,115],[280,100,190,0],[280,100,190,80],[280,100,190,101],[100,280,190,103],[280,100,190,170],[280,100,825,0],[100,280,770,160]]){
   const n=Math.max(6,Math.floor(duration/28))
   await p.locator('.quarters button').nth(a>bx?2:0).tap();await sleep(520)
   const send=async(type,x)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:410,id:1}]})
   await send('touchStart',a)
   const start=performance.now()
   for(let i=1;i<=n;i++){
    const wait=start+i*duration/n-performance.now()
    if(wait>0)await sleep(wait)
    await send('touchMove',a+(bx-a)*i/n)
   }
   if(hold)await sleep(hold)
   await send('touchEnd',bx)
   await sleep(450)
   const state=await p.evaluate(()=>{
     const first=window.points[0],last=window.points.at(-2),lift=window.points.at(-1)
     return {start:first[1],end:last[1],travel:Math.round(last[1]-first[1]),duration:last[0]-first[0],actualPause:lift[0]-last[0],choice:+document.querySelector('.pile canvas').dataset.forms,y:scrollY}
   })
   const fling=duration<240&&state.actualPause<120
   const target=Math.abs(bx-a)<40?(a>bx?51:6):fling?(a>bx?6:51):24
   if(state.choice!==target||state.y)issues++
   samples.push({a,bx,duration,hold,...state,target})
   console.log(v,Math.round(state.travel/state.duration*100)/100,'px/ms',state.actualPause,'ms delay',state.choice,'expected',target)
 }
}finally{await b.close()}
fs.writeFileSync(out+v+'-flick.json',JSON.stringify({samples,issues},null,2))
if(issues)process.exitCode=1
