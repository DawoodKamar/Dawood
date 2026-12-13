import {open, sizes, base, snap, goto, folder} from './browser.mjs'
import {grid} from './study.mjs'
const b=await open();const out=folder('study')
for(const w of [390,1440]){
 const screens=[]
 for(const room of ['chemistry','hazmat','workshop']){
  let p=await b.newPage(sizes(w,w===390?844:900));await goto(p,base+'/lab/r3/'+room+'/',1200)
  const H=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight)
  for(const i of [0,.29,.6,.93]){
   if(i>0){await p.evaluate(y=>window.scrollTo(0,y),i*H);await p.waitForTimeout(650)}
   const pic=await p.screenshot()
   screens.push(pic)
  }
  await p.close()
 }
 await grid('room'+w,screens,w===390?4:3,w===390?255:430,w===390?552:269)
}
await b.close()
