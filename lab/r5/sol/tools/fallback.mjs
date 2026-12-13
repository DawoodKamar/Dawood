import {pw,base,goto,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v5']=process.argv.slice(2),root=folder(v)
const b=await pw.chromium.launch()
const url=base+'/lab/r5/sol/'+v+'/'
const tests=[],errors=[]
try{
for(const reduce of [false,true]){
  const p=await b.newPage({...pw.devices['iPhone 13'],reducedMotion:reduce?'reduce':'no-preference'})
  p.setDefaultTimeout(8500)
  p.on('pageerror',e=>errors.push(e.message.slice(0,90)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,94))})
  await p.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined}))
  await goto(p,url,1180)
  await p.evaluate(()=>{
    window.checks=[]
    for(const event of ['astro:after-preparation','astro:page-load','r3:door-reveal','r3:door-revealed','r3:door-closed']){
      document.addEventListener(event,()=>checks.push([event,!!document.getElementById('sol-transfer'),document.body.dataset.page]))
    }
  })
  const link=p.locator('[data-door="workshop"]')
  await link.evaluate(n=>n.scrollIntoView({block:'center'}))
  await p.waitForTimeout(450)
  const y=await p.evaluate(()=>scrollY)
  await link.tap()
  await p.waitForURL('**/lab/r3/workshop/')
  await p.waitForTimeout(1130)
  await p.locator('[data-back]').first().tap()
  await p.waitForURL(url+'**')
  await p.waitForTimeout(1560)
  const state=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset.door,events:window.checks,
    active:!!document.querySelector('.r3-door.is-on,#sol-transfer,[data-r3-trip]'),
    today:document.querySelector('[data-today]')?.dataset.door}))
  tests.push({reduce,y,...state})
  console.log(reduce,JSON.stringify(state))
  const seen=state.events?.filter(([name,moving])=>name==='astro:after-preparation'&&moving).length
  if(y!==state.y||state.focus!=='workshop'||state.active||seen!==(reduce?0:2))errors.push([reduce,y,state.y,seen])
  await p.close()
}
}finally{await b.close()}
writeFileSync(root+'no-native-transition.json',JSON.stringify({tests,errors},null,2))
if(errors.length){console.log(errors);process.exitCode=1}
