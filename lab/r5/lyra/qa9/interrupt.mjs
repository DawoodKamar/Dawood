import {pw,open,context,dir,position,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium']=process.argv.slice(2)
const b=await pw[engine].launch()
const data=[]
try{
 for(const [width,height] of sizes){
  const {p,c,errors}=await context(b,width,height,{...(width===390?pw.devices['iPhone 13']:{}),viewport:{width,height}})
  p.setDefaultTimeout(6000)
  await open(p,v)
  await p.waitForTimeout(800)
  const door='a[data-door="hazmat"]'
  await position(p,door,.44)
  await p.waitForTimeout(650)
  const before=await p.evaluate(door=>{
    const main=document.querySelector('main')
    window.original=main
    const field=document.querySelector('textarea')
    field.value='An unsent note'
    document.querySelector(door).focus({preventScroll:true})
    // Hold Astro immediately after loading. The image is fully open at
    // this point, but neither document has been swapped yet.
    document.addEventListener('astro:before-preparation',e=>{
      const load=e.loader
      e.loader=async()=>{
        await load()
        await new Promise(resolve=>{window.resume=resolve})
      }
    },{once:true})
    return {scroll:scrollY,focus:document.activeElement.dataset.door,main:main.getBoundingClientRect().height}
  },door)
  await p.keyboard.press('Enter')
  await p.waitForFunction(()=>window.resume&&document.querySelector('main[aria-busy]'))
  const during=await p.evaluate(()=>({scroll:scrollY,main:document.querySelector('main').getBoundingClientRect().height,film:!!document.querySelector('[data-lyra-film]')}))
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForFunction(()=>window.original===document.querySelector('main')&&!document.querySelector('[data-lyra-film]'))
  await p.waitForTimeout(150)
  const after=await p.evaluate(()=>({scroll:scrollY,focus:document.activeElement.dataset.door,main:document.querySelector('main').getBoundingClientRect().height,note:document.querySelector('textarea').value}))
  console.log(engine,width,JSON.stringify({before,during,after}),errors)
  if(!during.film||during.main!==before.main||before.scroll!==during.scroll||before.scroll!==after.scroll||after.focus!=='hazmat'||after.note!=='An unsent note'||errors.length)process.exitCode=1
  data.push({width,height,before,during,after,errors})
  await p.evaluate(()=>window.resume())
  await p.waitForURL('**/lab/r3/hazmat/**')
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir('v9')+'/interrupt-'+engine+'.json',JSON.stringify(data,null,1)+'\n')
