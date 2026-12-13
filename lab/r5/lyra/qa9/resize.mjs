import {pw,open,context,dir,position,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium']=process.argv.slice(2)
const b=await pw[engine].launch()
const data=[]
try{
 for(const [id,width,height] of [['workshop',390,760],['hazmat',844,390],['chemistry',430,932]]){
  const {p,c,errors}=await context(b,390,844,{...pw.devices['iPhone 13'],viewport:{width:390,height:844}})
  p.setDefaultTimeout(6500)
  await open(p,v)
  await p.waitForTimeout(750)
  const door='a[data-door="'+id+'"]'
  await position(p,door,.44)
  await p.waitForTimeout(540)
  await tap(p,door)
  await p.waitForURL('**/lab/r3/'+id+'/**')
  await p.waitForTimeout(1320)
  await p.setViewportSize({width,height})
  await p.waitForTimeout(410)
  await p.goBack()
  await p.waitForURL('**/lab/r5/lyra/'+v+'/**')
  await p.waitForTimeout(1370)
  const state=await p.evaluate(door=>{
    const r=document.querySelector(door).getBoundingClientRect()
    return {top:r.top,bottom:r.bottom,hash:location.hash,focus:document.activeElement.dataset.door,film:!!document.querySelector('[data-lyra-film]'),parked:!!document.querySelector('[data-parked]'),win:innerHeight}
  },door)
  data.push({id,width,height,state,errors})
  console.log(engine,id,width,height,JSON.stringify(state),errors)
  if(state.hash!=='#row-'+id||state.focus!==id||state.film||state.parked||state.bottom<0||state.top>state.win-72||errors.length)process.exitCode=1
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir('v9')+'/resize-'+engine+'.json',JSON.stringify(data,null,1)+'\n')
