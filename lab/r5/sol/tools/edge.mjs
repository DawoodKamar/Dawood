import {open,goto,base,sizes} from './browser.mjs'
import {grid} from './study.mjs'
const [v='v4',tag='a']=process.argv.slice(2)
const b=await open()
const p=await b.newPage(sizes(390,844,{reducedMotion:'reduce'}));await goto(p,base+'/lab/r5/sol/'+v+'/')
const pictures=[]
const extras=[]
for(const [w,h] of [[630,375],[667,375],[740,360],[930,661],[1161,661],[1200,660],[1280,631],[1440,690],[1600,760],[1920,800],[1920,720],[1920,610]]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(160)
 const state=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    return {height:rect('.poster').height,navGap:rect('.dock').top-rect('.quarters').bottom}
 })
 console.log(w,h,state)
 pictures.push(await p.screenshot())
}
await grid(v+'-edges-'+tag,pictures,3,530,350)
for(const [w,h] of [[359,692],[454,711],[559,707],[629,765],[719,920],[834,1112],[910,890],[932,1014]]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);extras.push(await p.screenshot())
}
await grid(v+'-tablets-'+tag,extras,4,315,534)
await b.close()
