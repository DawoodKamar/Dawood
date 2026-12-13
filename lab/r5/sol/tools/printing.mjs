import {open,goto,base,sizes,folder} from './browser.mjs'
import {grid} from './study.mjs'
import sharp from 'sharp'
const [v='v4',tag='a']=process.argv.slice(2)
const b=await open()
const dir=folder('study')
const screens=[]
for(const [w,h,f] of [[1440,900,1],[390,844,2]]) {
 const p=await b.newPage(sizes(w,h,{deviceScaleFactor:f}));await goto(p,base+'/lab/r5/sol/'+v+'/',1400)
 const rect=await p.locator('.pile').boundingBox()
 for(const i of [2,1,0]){
   await p.locator('.quarters button').nth(i).click()
   await p.waitForTimeout(750)
   const x=rect.x+rect.width*.49,y=rect.y+rect.height*.58
   const clip={x:Math.max(0,Math.round(x-w*.153)),y:Math.round(y-h*.36),width:w===390?380:630,height:w===390?410:655}
   if(w===390){clip.x=5;clip.y=247}
   if(w>390)clip.x=743
   const clean=await p.screenshot({clip})
   await p.mouse.move(x,y)
   await p.mouse.down()
   await p.waitForTimeout(420)
   const drag=await p.screenshot({clip})
   await p.mouse.up()
   screens.push(clean,drag)
 }
 await grid(v+'-print-'+tag+'-'+w,screens.splice(0),2,w===390?520:630,w===390?560:655)
 await p.close()
}
await b.close()
