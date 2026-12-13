// Repeatable end-to-end timings at the jury's two viewports, including the
// 3x screen and touch dispatch. No video, thumbnails or DevTools profiling.
import { pw, base, folder, goto } from './browser.mjs'
import fs from 'node:fs'
const [v='v7',tag='run',suite='full',device='both',laps='1',stay='1290']=process.argv.slice(2)
const out=folder('v7/measure')
const browser=await pw.chromium.launch()
const report=[],url=base+'/lab/r5/sol/'+v+'/'
const round=n=>Math.round(n*10)/10
const mobile={...pw.devices['iPhone 13'],viewport:{width:390,height:844}}
const desktop={viewport:{width:1440,height:900},deviceScaleFactor:1}
const capture=(page)=>{
 const start=async(label)=>page.evaluate(name=>{
    window.runId=name;window.peaks=[];window.ids=[];window.at=[]
    window.records=[];window.labels=[];window.prevTime=0
    const frame=t=>{
       if(window.runId!==name)return
       const d=t-window.prevTime
       if(window.prevTime){
         window.at.push(d)
         if(d>24)window.peaks.push([Math.round(d*10)/10,Math.round(t),Math.round(scrollY),document.body.dataset.page])
       }
       window.prevTime=t
       requestAnimationFrame(frame)
    }
    window.mark=(type,more)=>{window.labels.push([type,Math.round(performance.now()),Math.round(scrollY),more])}
    window.note?.abort();window.note=new AbortController()
    for(const event of ['astro:before-preparation','astro:after-preparation','astro:before-swap','astro:after-swap','astro:page-load','r3:door-revealed','r3:door-closed','r3:door-reveal','pointerdown','pointerup']) {
      document.addEventListener(event,e=>{
        window.mark(event,document.body.dataset.page)
        if(e.viewTransition&&event==='astro:before-swap') {
          e.viewTransition.ready.then(()=>window.mark('vt-ready'),()=>window.mark('vt-error'))
          e.viewTransition.finished.then(()=>window.mark('vt-finished'),()=>window.mark('vt-skip'))
        }
      },{signal:window.note.signal,capture:true})
    }
    window.travel?.disconnect()
    window.travel=new MutationObserver(ms=>{
      for(const m of ms){
        for(const n of m.addedNodes)if(n.id==='sol-transfer')window.mark('sheet-in',document.body.dataset.page)
        for(const n of m.removedNodes)if(n.id==='sol-transfer')window.mark('sheet-out',document.body.dataset.page)
      }
    })
    window.travel.observe(document.documentElement,{childList:true})
    window.longs?.disconnect()
    window.longs=new PerformanceObserver(l=>l.getEntries().forEach(e=>window.records.push([Math.round(e.startTime),Math.round(e.duration)])))
    window.longs.observe({type:'longtask'})
    requestAnimationFrame(frame)
 },label)
 const end=async(name)=>{
   const info=await page.evaluate(()=>{
    const r=a=>Math.round(10*a)/10
    const delta=window.at.sort((a,b)=>a-b)
    const q=n=>r(delta[Math.min(delta.length-1,Math.floor(n*delta.length))]||0)
    window.runId='';window.note.abort();window.longs.disconnect();window.travel.disconnect()
    return {n:delta.length,p50:q(.5),p95:q(.95),max:q(1),over34:delta.filter(d=>d>34).length,peaks:window.peaks,labels:window.labels,longs:window.records,y:scrollY,
      value:document.querySelector('.quarters [aria-pressed="true"] span')?.textContent,focus:document.activeElement?.dataset.door,doc:document.body.dataset.page}
   })
   return {name,...info}
 }
 return {start,end}
}
try{
for(let lap=0;lap<+laps;lap++){
for (const kind of ['phone','desk']){
  if(device!=='both'&&device!==kind)continue
  const phone=kind==='phone'
  const ctx=await browser.newContext(phone?mobile:desktop)
  const p=await ctx.newPage()
  const err=[]
  p.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error')err.push(m.text())})
  await p.addInitScript(()=>{
    window.firstFrames=[]
    const f=t=>{if(t<=1800){window.firstFrames.push(t);requestAnimationFrame(f)}}
    requestAnimationFrame(f)
  })
  await goto(p,url,1380)
  const {start,end}=capture(p)
  const sleep=t=>p.waitForTimeout(t)
  const state=await p.evaluate(()=>{
    const delta=firstFrames.slice(1).map((t,i)=>t-firstFrames[i]).sort((a,b)=>a-b)
    return {size:[innerWidth,innerHeight,devicePixelRatio],paint:performance.getEntriesByType('paint').map(e=>[e.name,e.startTime]),sample:[delta.length,delta[Math.floor(delta.length*.95)],Math.max(...delta)],intro:document.querySelector('.quarters [aria-pressed=true]')?.getAttribute('aria-label')}
  })
  const run={v,tag,kind,lap,stay:Number(stay),state,err,samples:[]}
  report.push(run)
  console.log(v,tag,kind,lap,state.size,'first',state.sample.map(round),'fcp',state.paint.at(-1))
  const take=async(name,fn)=>{
    await start(name); await sleep(110)
    await fn()
    const x=await end(name)
    run.samples.push(x)
    const mark=label=>x.labels.find(l=>l[0]===label)?.[1]
    const t0=mark('astro:before-preparation'),t1=mark('sheet-out')
    if(t1){
      x.trip=t1-t0
      x.response=mark('sheet-in')-t0
      x.transitionFrames=x.peaks.filter(([,t])=>t>t0&&t<=t1)
      x.after=x.peaks.filter(([,t])=>t>t1)
    }
    console.log(name,x.n,x.p95,x.max,x.over34,x.y,x.value,x.focus||'-',t1?'trip '+x.trip+'ms':'',x.peaks.length>0?JSON.stringify(x.peaks.slice(0,4)):'')
    fs.writeFileSync(out+v+'-'+tag+'.json',JSON.stringify(report,null,2))
  }
  const inspect=async j=>{await p.locator('.quarters button').nth(j)[phone?'tap':'click']();await sleep(680)}
  const cdp=await ctx.newCDPSession(p)
  async function go([x0,y0],[x1,y1],ms,wait=0,n=Math.round(ms/17)){
    const send=async(type,x,y)=>{
      if(!phone){
        if(type==='touchStart'){await p.mouse.move(x,y);await p.mouse.down()}
        if(type==='touchMove')await p.mouse.move(x,y)
        if(type==='touchEnd')await p.mouse.up()
        return
      }
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
    }
    await send('touchStart',x0,y0)
    const t=performance.now()
    for(let i=1;i<=n;i++){
      const left=t+i*ms/n-performance.now()
      if(left>1)await sleep(left)
      await send('touchMove',x0+(x1-x0)*i/n,y0+(y1-y0)*i/n)
    }
    if(wait)await sleep(wait)
    await send('touchEnd',x1,y1)
  }
  const suiteHas=s=>suite==='full'||suite.split(',').includes(s)
  if(suiteHas('drag')){
    if(phone){
      await take('180px flick',async()=>{await go([280,405],[100,410],190,42,10);await sleep(600)})
      await inspect(2)
      await take('slow drag 72',async()=>{await go([292,422],[220,420],740,160);await sleep(575)})
      await inspect(2)
      await take('continuous',async()=>{await go([342,474],[44,484],930);await sleep(620);await go([57,432],[335,430],880);await sleep(680)})
    }else{
      await take('mouse drag',async()=>{await go([1255,438],[805,430],900);await sleep(685);await go([783,444],[1320,448],875);await p.mouse.move(510,270);await sleep(720)})
    }
    await take('taps',async()=>{for(const i of [0,1,2,1,0,2])await inspect(i)})
  }
  if(suiteHas('scroll')){
    for(let i=0;i<2;i++){
      await take('first scroll '+i,async()=>{
        if(phone)await go([214,690],[213,75],590,175)
        else await p.evaluate(()=>new Promise(res=>{let first;const step=t=>{if(!first)first=t;const u=Math.min(1,(t-first)/715);scrollTo(0,762*u);if(u<1)requestAnimationFrame(step);else res()};requestAnimationFrame(step)}))
        await sleep(645)
      })
      if(i===0){await p.evaluate(()=>scrollTo(0,0));await sleep(730)}
    }
  }
  if(suiteHas('allscroll')){
    await p.evaluate(()=>scrollTo(0,0));await sleep(690)
    await take('tour',async()=>{await p.evaluate(()=>new Promise(res=>{const h=document.documentElement.scrollHeight-innerHeight;let start;function loop(t){start??=t;let u=Math.min(1,(t-start)/5000);scrollTo(0,u*h);if(u<1)requestAnimationFrame(loop);else res()}requestAnimationFrame(loop)}));await sleep(460)})
  }
  for(const [i,id] of ['workshop','hazmat','chemistry'].entries()){
    if(!suiteHas(id))continue
    const a=p.locator('a[data-door="'+id+'"]')
    await a.evaluate((n,mob)=>{
      const t=n.getBoundingClientRect().top+scrollY-(mob?232:154)
      scrollTo(0,Math.round(t))
    },phone)
    await sleep(640)
    const from=await p.evaluate(()=>scrollY)
    if(!phone)await a.hover()
    await take('open '+id,async()=>{if(phone)await a.tap();else await a.click();await p.waitForURL('**/lab/r3/'+id+'/');await sleep(Number(stay))})
    await take('return '+id,async()=>{
      if(i===0){const back=p.locator('[data-back]').first();if(phone)await back.tap();else await back.click()}
      if(i===1)await p.goBack()
      if(i===2)await p.keyboard.press('Escape')
      await p.waitForURL(url+'**');await sleep(1310)
    })
    const x=run.samples.at(-1)
    if(x.y!==from||x.focus!==id)err.push(['return mismatch',id,from,x.y,x.focus])
  }
  await ctx.close()
  fs.writeFileSync(out+v+'-'+tag+'.json',JSON.stringify(report,null,2))
}
}
}finally{await browser.close()}
