// Run with playwright-cli in the live Chromium session.
// Traverse the real layout in equal scroll increments and sample consecutive animation frames.
async page => {
  const report = []
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const [width,height] of [[1440,900],[390,844]]){
    await page.setViewportSize({width,height})
    await page.goto('http://127.0.0.1:4321/lab/r4/nova/')
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForTimeout(600)
    report.push(await page.evaluate(async()=>{
      const marks=[], longTasks=[]
      const observer=new PerformanceObserver(list=>longTasks.push(...list.getEntries().map(e=>Math.round(e.duration))))
      observer.observe({type:'longtask'})
      const end=document.documentElement.scrollHeight - innerHeight
      for(let i=0;i<=360;i++){
        const t=await new Promise(requestAnimationFrame)
        marks.push(t)
        window.scrollTo({top:end*i/360,behavior:'instant'})
      }
      observer.disconnect()
      const delta=marks.slice(1).map((v,i)=>v-marks[i]).sort((a,b)=>a-b)
      const round=x=>Math.round(x*10)/10
      const images=performance.getEntriesByType('resource').filter(o=>o.initiatorType==='img')
      return {width:innerWidth, height:innerHeight, end, frames:delta.length,meanFps:round(360000/(marks.at(-1)-marks[0])),medianMs:round(delta[180]),p95Ms:round(delta[341]),maxMs:round(delta[359]),over25ms:delta.filter(d=>d>25).length, over50ms:delta.filter(d=>d>50).length, longTasks, imageKB:Math.round(images.reduce((a,e)=>a+e.decodedBodySize,0)/1024)}
    }))
  }
  return report
}
