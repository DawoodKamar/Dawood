import {open, sizes, base, goto} from './browser.mjs'
import {grid} from './study.mjs'
const [v='v3',name='cover']=process.argv.slice(2)
const b=await open()
const p=await b.newPage(sizes(390,844,{reducedMotion:'reduce'}))
await goto(p,base+'/lab/r5/sol/'+v+'/')
const {cases,default:baseCSS='',setup=()=>{}}=await import('./'+name+'-studies.mjs')
await p.evaluate(setup)
const shots=[]
if (baseCSS) await p.addStyleTag({content:baseCSS})
for(const [sky,extra='',body] of cases){
 const patch=await p.addStyleTag({content:'body[data-page]{--sky:'+sky+'}'+extra})
 if(body) await p.locator('.pitch').evaluate((n,body)=>n.innerHTML=body,body)
 await p.waitForTimeout(160)
 shots.push(await p.screenshot())
 await patch.evaluate(n=>n.remove())
}
await grid(v+'-'+name,shots,4,318,688)
await b.close()
