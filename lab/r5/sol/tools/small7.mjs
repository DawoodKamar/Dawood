import {open,goto,base,sizes} from './browser.mjs'
import {grid} from './study.mjs'
const b=await open(),p=await b.newPage(sizes(360,550,{reducedMotion:'reduce'})),photos=[]
await goto(p,base+'/lab/r5/sol/v7/',425)
for(const [w,h] of [[360,480],[454,570],[559,707],[719,760],[550,320],[568,320],[630,330],[631,570],[390,415],[740,360],[925,500],[1550,650]]) {
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);photos.push(await p.screenshot())
}
await grid('v7-shorts',photos,4,377,414)
await b.close()
