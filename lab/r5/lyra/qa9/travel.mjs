import {pw,context,open,dir,position,tap,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [version='v9',name='travel',rounds='1',engine='chromium',...widths]=process.argv.slice(2)
const folder=dir('v9'), result=[]
const b=await pw[engine].launch()
try{
 for(const [width,height] of sizes){
  if(widths.length&&!widths.includes(String(width)))continue
  const {p,c,errors}=await context(b,width,height,{...(width===390?pw.devices['iPhone 13']:{}),viewport:{width,height},deviceScaleFactor:width===390?3:1})
  p.setDefaultTimeout(9000)
  const check=(ok,label)=>{if(!ok){process.exitCode=1;console.log('FAIL',label)}}
  await p.addInitScript(()=>{
    let last,latest,frames=[],events=[],begin=0,interval=[],longs=[],raf
    const round=n=>Math.round(n*10)/10
    for(const k of ['before-preparation','after-preparation','before-swap','after-swap','page-load']){
      document.addEventListener('astro:'+k,e=>{
        if(k==='before-preparation'){begin=performance.now();frames=[];events=[];longs=[];interval=[]}
        const now=performance.now()
        events.push([k,round(now-begin)])
        if(k==='before-swap')e.viewTransition?.ready.then(()=>events.push(['ready',round(performance.now()-begin)]),()=>events.push(['skip',round(performance.now()-begin)]))
      },true)
    }
    for (const evt of ['r3:door-closed','r3:door-revealed'])document.addEventListener(evt,()=>events.push([evt,round(performance.now()-begin)]))
    if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
     new PerformanceObserver(list=>{
      for(const e of list.getEntries()){
       if(e.startTime<begin-15)continue
       longs.push([round(e.startTime-begin),round(e.duration),round(e.styleAndLayoutStart-begin),e.scripts.map(s=>[s.sourceFunctionName,round(s.duration),round(s.forcedStyleAndLayoutDuration)])])
      }
     }).observe({type:'long-animation-frame'})
    }
    const step=now=>{
      const delta=now-last, at=performance.now(), real=at-latest
      if(begin&&at-begin<1650){
        frames.push([round(at-begin),round(delta),round(real)])
        if(document.querySelector('[data-lyra-film]'))interval.push(round(at-begin))
      }
      latest=at;last=now;raf=requestAnimationFrame(step)
    }
    raf=requestAnimationFrame(step)
    window.report=()=>{
      const by=series=>series.map(f=>f[1]).sort((a,b)=>a-b)
      const measures=by(frames), s=events.find(e=>e[0]==='before-swap')?.[1]||0
      const swap=frames.filter(f=>f[0]>s-100&&f[0]<s+325)
      const wanted=by(swap)
      return {events,timing:[interval[0],interval.at(-1)],number:frames.length,median:measures[Math.floor(measures.length*.5)],p95:measures[Math.floor(measures.length*.95)],worst:measures.at(-1),swap: wanted.at(-1),slow:frames.filter(f=>f[1]>25||f[2]>36),longs,marked:!!document.querySelector('[data-lyra-film]'),y:scrollY,focus:document.activeElement?.dataset.door,url:location.pathname+location.hash,stamp:document.querySelector('#r3-stamp')?.checkVisibility?.({opacityProperty:true})}
    }
  })
  await open(p,version)
  await p.waitForTimeout(1250)
  const data={width,engine,dpr:await p.evaluate(()=>devicePixelRatio),log:[],errors}
  result.push(data)
  for(let i=0;i<Number(rounds);i++){
   for(const [j,id] of ['workshop','hazmat','chemistry'].entries()){
    const link='a[data-door="'+id+'"]'
    await position(p,link,.44)
    await p.waitForTimeout(880)
    const start=await p.evaluate(()=>scrollY)
    for(const direction of ['in','out']){
      const arrive=direction==='in'
      if(arrive)await tap(p,link)
      else if(j===0)await tap(p,'.r3-back')
      else if(j===1)await p.keyboard.press('Escape')
      else await p.goBack()
      await p.waitForURL(arrive?'**/lab/r3/'+id+'/**':'**/lab/r5/lyra/'+version+'/**')
      await p.waitForTimeout(1360)
      const f=await p.evaluate(()=>window.report())
      data.log.push({i,id,direction,start,...f})
      check(f.events.length>3,'events')
      check(!f.marked,'flight cleaned')
      if (!arrive)check(f.y===start&&f.focus===id,[id,start,f.y,f.focus])
      console.log(width,i,id,direction,f.median,f.p95,'max',f.worst,'swap',f.swap,'times',f.events.map(e=>e[1]).join('/'),'plate',f.timing,'longs',JSON.stringify(f.longs).slice(0,170))
      writeFileSync(folder+'/'+name+'.json',JSON.stringify(result,null,1)+'\n')
    }
   }
  }
  check(!errors.length,'console errors '+errors.join(' '))
  await c.close()
 }
}finally{await b.close()}
