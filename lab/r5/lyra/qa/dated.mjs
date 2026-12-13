import {start,context,open,dir,tap,sizes,position} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v5']=process.argv.slice(2), folder=dir(v)
const b=await start(),report=[]
try {
for(const [w,h] of sizes){
 for(const reducedMotion of ['no-preference','reduce']){
  const reduced=reducedMotion==='reduce'
  const {c,p,errors}=await context(b,w,h,{reducedMotion})
  const sleep=n=>p.waitForTimeout(n)
  const check=(ok,label)=>{if(!ok){console.error('FAIL',w,reducedMotion,label);process.exitCode=1}}
  const shot=name=>p.screenshot({path:folder+'/event-'+name+'-'+w+(reduced?'-reduced':'')+'.png'})
  const current=async()=>await p.locator('[data-legend]:not([hidden]) strong').textContent()
  const top=async()=>{await p.evaluate(()=>window.scrollTo(0,0));await sleep(150)}
  await open(p,v)
  await sleep(1180)
  const first=await current()
  check(first==='May 2024','initial')
  check(await p.locator('.receipt').isHidden(),'no receipt before choice')
  await tap(p,'.dock [href="#work"]')
  await sleep(1750)
  const automatic=await current()
  check(automatic===(reduced?'May 2024':'December 2024'),'scheduled '+automatic)
  await shot('unselected')
  const entries=[]
  for(const [count,label,n] of [[6,'May 2024',0],[24,'March 2025',2],[51,'September 2025',3]]){
    await top()
    await tap(p,'[data-rate="'+count+'"]')
    await sleep(460)
    const anchor=p.locator('.receipt')
    const rect=await anchor.boundingBox()
    check(rect.height>=44&&rect.width>=44,'tap size')
    check((await anchor.innerText()).includes(label),'anchor text')
    const invoke=async()=>{
      if(w>500){await anchor.focus();await p.keyboard.press('Enter')}
      else await tap(p,'.receipt')
      await sleep(500)
    }
    await invoke()
    let now=await current()
    const active=p.locator('.screen:not([inert])')
    check(now===label,'calendar '+now)
    check(Number(await active.getAttribute('data-view'))===n,'capture')
    const measure=await p.evaluate(()=>({top:Math.round(document.querySelector('#work').getBoundingClientRect().top),loading:!document.querySelector('.screen:not([inert]) img').naturalWidth,ratio:innerWidth/document.documentElement.scrollWidth}))
    check(Math.abs(measure.top)<=1&&!measure.loading&&measure.ratio===1,'navigation '+JSON.stringify(measure))
    await shot(String(count))
    entries.push({count,now,measure})
    await tap(p,'[data-step="1"]')
    await sleep(715)
    check(await current()!==now,'turn')
    await top()
    await invoke()
    check(await current()===now,'restore')
  }
  await position(p,'.checks')
  await sleep(990)
  await tap(p,'.command')
  await position(p,'.outage')
  await sleep(500)
  await tap(p,'.change-count')
  await sleep(960)
  const words=await p.evaluate(()=>document.querySelector('main').innerText.trim().split(/\s+/).length-3)
  check(words<=240,'combined counter, archive, zoom and tests words '+words)
  check(!errors.length,'console')
  report.push({w,h,reducedMotion,first,automatic,entries,words,errors})
  console.log(w,reducedMotion,first,automatic,entries.map(e=>e.now),words,errors)
  await c.close()
 }
}
} finally{await b.close()}
writeFileSync(folder+'/dated.json',JSON.stringify(report,null,2)+'\n')
