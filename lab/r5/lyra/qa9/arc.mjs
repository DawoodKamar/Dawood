import {pw,context,open,tap,dir,position,drag,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
const [v='v9',engine='chromium']=process.argv.slice(2)
const b=await pw[engine].launch(), folder=dir(v),report=[]
const months=['May 2024','December 2024','March 2025','September 2025','December 2026']
try{
 for(const [w,h]of sizes){
  const {p,c,errors}=await context(b,w,h,{...(w===390?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h}})
  p.setDefaultTimeout(5500)
  const check=(ok,msg)=>{if(!ok){console.log('FAIL',w,msg);process.exitCode=1}}
  const wait=n=>p.waitForTimeout(n)
  const item={w,h,errors,steps:[]}
  report.push(item)
  const state=async goal=>{
   const model=await p.evaluate(()=>{
    const el=s=>document.querySelector(s)
    const select=el('[data-stop][aria-pressed=true]'),active=el('.screen:not([inert])')
    const stops=[...document.querySelectorAll('[data-stop]')]
    return {i:+select.dataset.stop,open:+active.dataset.view,title:el('[data-legend]:not([aria-hidden]) time').textContent,loaded:!!active.querySelector('img').naturalWidth,selected:el('[data-rate][aria-pressed=true]').dataset.rate,measure:el('[data-selected]').textContent,receipt:el('.receipt').getAttribute('aria-label'),focus:document.activeElement.dataset.stop,stamp:parseFloat(el('.pin').style.getPropertyValue('--azimuth')),hidden:stops.some(s=>s.getBoundingClientRect().bottom>el('.dock').getBoundingClientRect().top),smallest:Math.min(...stops.map(s=>s.getBoundingClientRect().height)),scroll:scrollY}
   })
   item.steps.push(model)
   check(model.i===goal&&model.open===goal&&model.title===months[goal]&&model.loaded,'selection '+JSON.stringify(model))
   check(!model.hidden&&model.smallest>=44,'dock or height '+JSON.stringify(model))
   check(Math.abs(model.stamp-(14.4-goal*7.2))<.04,'needle')
   if([0,2,3].includes(goal))check(Number(model.selected)===[6,null,24,51][goal]&&model.measure===model.selected&&model.receipt.includes(model.title),'counter linked')
   return model
  }
  await open(p,v);await wait(1100)
  await tap(p,'.dock [href="#work"]');await wait(450)
  for(const i of [3,2,1,4,0]){
    await tap(p,'[data-stop="'+i+'"]');await wait(420)
    const before=await state(i)
    await sharp(await p.screenshot({scale:'css'})).webp({quality:90}).toFile(folder+'/date-'+engine+'-'+i+'-'+w+'.webp')
    await tap(p,i%2?'[data-open]':'.screen:not([inert])');await wait(230)
    const view=await p.locator('.captured').evaluate(el=>({visible:el.closest('dialog').open,scroll:el.scrollWidth,focused:el===document.activeElement,origin:el.scrollLeft,photo:el.firstElementChild.currentSrc}))
    item.steps.push({capture:i,...view})
    check(view.visible&&view.focused&&view.scroll>=1440,'pannable full frame '+JSON.stringify(view))
    if(i===1)await p.keyboard.press('Escape')
    else await tap(p,'.close')
    await wait(150)
    check(await p.evaluate(()=>scrollY)===before.scroll,'viewer retained position')
  }
  if(engine==='chromium'||w>600){
    await drag(p,'.dates',.1,.93,24,16);await wait(390);await state(4)
    await drag(p,'.dates',.89,.51,12,18);await wait(390);await state(2)
  }
  await p.locator('[data-stop="2"]').focus()
  for(const [key,goal]of [['ArrowRight',3],['Home',0],['End',4],['ArrowLeft',3],['ArrowLeft',2]]){
    await p.keyboard.press(key);await wait(375)
    check((await state(goal)).focus==goal,'focus follows keys')
  }
  await p.evaluate(()=>scrollTo(0,0));await wait(200)
  check((await p.locator('.receipt').getAttribute('aria-label')).includes('March 2025'),'date label')
  await tap(p,'.receipt');await wait(490);await state(2)
  check(!errors.length,'console')
  console.log(w,item.steps.length,'checks',errors)
  await c.close()
 }
}finally{await b.close()}
writeFileSync(folder+'/arc-'+engine+'.json',JSON.stringify(report,null,1)+'\n')
