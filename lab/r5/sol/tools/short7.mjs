import {open,goto,base,folder,sizes} from './browser.mjs'
import {grid} from './study.mjs'
import {writeFileSync} from 'node:fs'
const b=await open(),shots=[],report=[],p=await b.newPage(sizes(844,390))
await goto(p,base+'/lab/r5/sol/v7/',860)
for(const [w,h] of [[844,390],[740,360],[1280,580],[1920,600],[360,540],[360,640],[820,400],[812,375],[568,320],[1440,590],[1366,590],[1440,720],[1540,720],[1024,600],[1920,720],[1920,770]]) {
  await p.evaluate(()=>scrollTo(0,0));await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120)
  for(const mode of [0,1]) {
    const box=await p.evaluate(i=>{
      const a=document.querySelector('.proof'),q=a.getBoundingClientRect()
      scrollTo(0,q.top+scrollY+(i?a.offsetHeight-document.querySelector('.book').offsetHeight-parseFloat(getComputedStyle(document.querySelector('.book')).top)-10:-18))
      return [q.width,q.height]
    },mode)
    await p.waitForTimeout(mode?880:95)
    if(report.length<8)shots.push(await p.screenshot())
    const v=await p.evaluate(()=>{
      const q=s=>document.querySelector(s).getBoundingClientRect()
      return {oldBottom:q('.c0').bottom,email:q('.c1 .fields').top,
        last:q('.c1 .after').bottom,book:q('.book').top,now:document.querySelector('.proof').hasAttribute('data-new'),
        overflow:document.documentElement.scrollWidth-innerWidth}
    })
    report.push({w,h,mode,box,...v})
    if(mode)console.log(w,h,Math.round(v.book),Math.round(v.oldBottom-h),Math.round(v.email),Math.round(v.last-h),v.now,v.overflow)
  }
}
await grid('v7-landscape',shots,2,525,245)
writeFileSync(folder('v7')+'short.json',JSON.stringify(report,null,2))
await b.close()
