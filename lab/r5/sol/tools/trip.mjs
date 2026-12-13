import { open,sizes,folder,goto,base } from './browser.mjs'
import { grid } from './study.mjs'
import { renameSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [v='v1',which='workshop',width='390',way='keyboard',mode='no-preference']=process.argv.slice(2)
const w=+width, h=w===390?844:900
const b=await open()
const out=folder(v+'/motion')
const c=await b.newContext(sizes(w,h,{recordVideo:{dir:out,size:{width:w,height:h}},reducedMotion:mode}))
const p=await c.newPage()
const url=base+'/lab/r5/sol/'+v+'/'
const errors=[]
p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push([m.type(),m.text()])})
p.on('pageerror',error=>errors.push(error.message))
await goto(p,url,340)
await p.evaluate(()=>{
  window.fx=[]
  document.addEventListener('astro:before-swap',e=>{
    e.viewTransition.ready.then(()=>{
      window.fx.push(document.getAnimations().map(a=>a.animationName||a.effect?.pseudoElement))
    }).catch(()=>{})
  })
})
const a=p.locator('[data-door="'+which+'"]')
await a.evaluate(e=>e.scrollIntoView({block:'center'}))
await p.waitForTimeout(450)
const before=await p.evaluate(()=>scrollY)
const t=Date.now()
if(w===390)await a.tap();else await a.click()
await p.waitForURL('**/lab/r3/'+which+'/')
await p.waitForTimeout(1300)
console.log('insider',Date.now()-t,await p.evaluate(()=>[document.title,window.fx]))
if(way==='keyboard')await p.keyboard.press('Escape')
if(way==='link')await p.locator('[data-back]').first().click()
if(way==='browser')await p.goBack()
await p.waitForURL(url+'**')
await p.waitForTimeout(1450)
console.log('out',Date.now()-t,before,await p.evaluate(()=>[scrollY,window.fx?.map(x=>x.join()),document.activeElement?.getAttribute('data-door'),document.documentElement.scrollWidth]),errors)
const name=which+'-'+width+(mode==='reduce'?'-rm':'')
const file=out+name+'.webm'
await c.close();await b.close()
renameSync(await p.video().path(),file)
execFileSync('ffmpeg',['-y','-loglevel','error','-i',file,'-vf',w===390?'fps=7,scale=176:-2,tile=8x6:padding=2:color=white':'fps=5,scale=365:-2,tile=4x8:padding=2:color=white','-frames:v','1',out+name+'.png'])
