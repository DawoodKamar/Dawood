import { pw, goto, base, folder } from './browser.mjs'
import { writeFileSync } from 'node:fs'
const [v='v5',coverage='all']=process.argv.slice(2)
const url=base+'/lab/r5/sol/'+v+'/',out=folder(v)
const browser=await pw.chromium.launch()
const cases=[],errors=[]
try{
 for(const kind of (coverage==='all'?['phone','desktop','reduced']:['phone'])){
  const mobile=kind!=='desktop',quiet=kind==='reduced'
  const p=await browser.newPage(mobile?
   {...pw.devices['iPhone 13'],reducedMotion:quiet?'reduce':'no-preference'}:{viewport:{width:1440,height:900}})
  p.setDefaultTimeout(8000)
  const wait=n=>p.waitForTimeout(n)
  const use=async n=>p.locator(n).first()[mobile?'tap':'click']()
  p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
  await goto(p,url,1100)
  await p.evaluate(()=>{
   window.flow=[]
   document.addEventListener('astro:before-preparation',e=>flow.push([e.from.pathname,e.to.pathname,e.navigationType,!!document.querySelector('#sol-transfer')]))
  })
  await use('.quarters button:nth-of-type(2)')
  await p.fill('#body','Unsent draft')
  const go=async id=>{
   const a='[data-door="'+id+'"]'
   await p.locator(a).evaluate(n=>n.scrollIntoView({block:'center'}))
   await wait(380)
   const y=await p.evaluate(()=>scrollY)
   await use(a)
   await p.waitForURL('**/lab/r3/'+id+'/')
   await wait(1200)
   return y
  }
  const check=async(tag,focus,y)=>{
   await p.waitForURL(url+'**')
   await wait(1290)
   const x=await p.evaluate(()=>{
    const a=document.activeElement,b=a.getBoundingClientRect()
    return {focus:a.dataset.door,visible:b.bottom>0&&b.top<innerHeight,y:scrollY,hash:location.hash,stamp:document.querySelector('.door[data-today]')?.dataset.door,
     plate:document.querySelector('.rest img').currentSrc.split('/').pop(),message:document.querySelector('#body').value,
     path:window.flow.splice(0)}
   })
   console.log(kind,tag,focus,y,x.focus,x.visible,x.y,x.stamp,x.plate,x.message,x.path.map(e=>e[3]))
   cases.push({kind,tag,focus,y,result:x})
   const hops=x.path.filter(([from,to])=>from.includes('/sol/')||to.includes('/sol/'))
   if((y!==undefined&&y!==x.y)||x.focus!==focus||x.stamp!==focus||!x.visible||x.plate!=='pile-24.webp'||x.message!=='Unsent draft'||hops.length!==2||hops.some(h=>h[3]===quiet))errors.push([kind,tag])
  }
  const start=await go('hazmat')
  await p.goBack()
  await check('back','hazmat',start)
  await p.goForward()
  await p.waitForURL('**/lab/r3/hazmat/')
  await wait(1150)
  await use('[data-back]')
  await check('forward and own Back','hazmat',start)
  const first='chemistry'
  await go(first)
  const next=await p.locator('.r3-exit-next').getAttribute('data-door')
  await p.locator('.r3-exit-next').evaluate(n=>n.scrollIntoView({block:'center'}))
  await wait(490)
  await use('.r3-exit-next')
  await p.waitForURL('**/lab/r3/'+next+'/')
  await wait(1280)
  await use('[data-back]')
  await check('Next experience and own Back',next)
  const origin=await go('workshop')
  await p.goBack()
  await check('restore with a stale URL fragment','workshop',origin)
  await p.close()
 }
}finally{
 await browser.close()
 writeFileSync(out+'chain.json',JSON.stringify({cases,errors},null,2))
 console.log('Cases',cases.length,'errors',errors)
}
if(errors.length)process.exitCode=1
