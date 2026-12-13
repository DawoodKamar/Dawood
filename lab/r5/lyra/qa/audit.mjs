import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import {start,context,open,dir,sizes,position,tap} from './browser.mjs'
const [v='v3']=process.argv.slice(2)
const folder=dir(v)
const base=homedir()+'/.npm/_npx/'
const axe=readdirSync(base).map(d=>base+d+'/node_modules/axe-core/axe.min.js').find(path=>existsSync(path))
if(!axe)throw Error('The local axe cache is missing')
const b=await start()
const results=[]
try {
 for(const [w,h] of sizes) {
  const {p,c,errors}=await context(b,w,h)
  await open(p,v);await p.waitForTimeout(1200)
  const check=async scene=>{
   if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:axe})
   const result=await p.evaluate(async()=>{
    const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})
    return {version:axe.version,passes:r.passes.length,violations:r.violations.map(v=>[v.id,v.impact,v.nodes.map(n=>[n.target,n.failureSummary])]),incomplete:r.incomplete.map(v=>[v.id,v.nodes.map(n=>n.target)])}
   })
   console.log(w,scene,result.passes,result.violations.map(v=>[v[0],v[2].length]),'manual',result.incomplete.map(n=>n[0]))
   results.push({w,h,scene,...result})
   if(result.violations.length)process.exitCode=1
  }
  await check('poster')
  await position(p,'.archive')
  await p.waitForTimeout(1720)
  await tap(p,'.screen:not([inert])')
  await p.waitForTimeout(150)
  await check('dialog')
  await p.keyboard.press('Escape')
  await position(p,'.contact')
  await p.waitForTimeout(200)
  await check('contact')
  await p.goto('http://127.0.0.1:4321/lab/r5/lyra/'+v+'/thanks/',{waitUntil:'load'})
  await p.waitForTimeout(300)
  await check('thanks')
  console.log('console',errors)
  await c.close()
 }
} finally{await b.close()}
writeFileSync(folder+'/axe.json',JSON.stringify(results,null,2)+'\n')
