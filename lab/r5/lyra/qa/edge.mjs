import {start,open,context,dir,tap,position,sizes} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v5']=process.argv.slice(2),folder=dir(v)
const b=await start(), report=[]
try {
 for(const [w,h] of sizes){
  const {p,c,errors}=await context(b,w,h)
  const check=(ok,label)=>{if(!ok){console.error('FAIL',w,label);process.exitCode=1}}
  const wait=n=>p.waitForTimeout(n)
  let delayDone
  const imageReady=new Promise(resolve=>delayDone=resolve)
  let intercepted=false
  await p.route('**/neo-2000.webp',async route=>{
    intercepted=true
    await imageReady
    await route.continue()
  })
  await open(p,v)
  await wait(1050)
  const scrolls=[]
  if(w===390){
   const session=await c.newCDPSession(p)
   for (const selector of ['.machine','.dial','.window']){
    if(selector==='.window')await position(p,selector)
    const rect=await p.locator(selector).boundingBox()
    const x=rect.x+rect.width*.5, y=rect.y+rect.height*.65
    const send=(type,d=0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x:x+1,y:y-d}]})
    const first=await p.evaluate(()=>scrollY)
    await send('touchStart')
    for(let i=1;i<=16;i++){await send('touchMove',160*i/16);await wait(16)}
    await wait(125)
    await send('touchEnd')
    await wait(230)
    const after=await p.evaluate(()=>scrollY)
    check(after>first+110,'scroll from '+selector+' '+first+'→'+after)
    check(!await p.locator('dialog').isVisible(),'scroll opened dialog')
    scrolls.push({selector,first,after})
    await p.evaluate(()=>scrollTo(0,0));await wait(230)
   }
   check(await p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')==='51','vertical scrolling changes reading')
   check(await p.locator('.receipt').isHidden(),'vertical scroll selects date')
   await session.detach()
  }
  await position(p,'.checks');await wait(1150)
  check(intercepted,'image intercepted')
  check(!await p.locator('.lens').isVisible(),'hide blank glass')
  delayDone()
  await p.locator('.replay[data-ready]').waitFor({timeout:4500})
  await wait(1320)
  const center=await p.evaluate(()=>{
    const r=document.querySelector('.lens').getBoundingClientRect(), p=document.querySelector('.photograph').getBoundingClientRect()
    return +((r.x+r.width*.5-p.x)/p.width).toFixed(3)
  })
  check(center<.24,'slow image did not reach title')
  await p.screenshot({path:folder+'/slow-lens-'+w+'.png'})
  await p.emulateMedia({reducedMotion:'reduce'})
  await wait(200)
  const effects=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)
  check(!effects,'motion after reduced switch')
  await p.evaluate(()=>scrollTo(0,0))
  await wait(120)
  await tap(p,'[data-rate="6"]')
  check(await p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')==='6','reduced control')
  check(await p.locator('.receipt').isVisible(),'receipt')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await tap(p,'[data-rate="24"]')
  await wait(420)
  check(await p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')==='24','restoring motion')
  console.log(w,scrolls,center,effects,errors)
  check(errors.length===0,'console')
  report.push({w,h,scrolls,center,effects,errors})
  await c.close()
 }
}finally{await b.close()}
writeFileSync(folder+'/edge.json',JSON.stringify(report,null,2)+'\n')
