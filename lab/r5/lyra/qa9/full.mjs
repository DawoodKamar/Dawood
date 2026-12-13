import {pw,context,open,dir,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
const [v='v9',engine='chromium',tag='full']=process.argv.slice(2)
const b=await pw[engine].launch(),report=[]
try{
 for(const [w,h]of sizes){
  const {p,c,errors}=await context(b,w,h)
  await open(p,v)
  await p.waitForTimeout(1200)
  const height=()=>p.evaluate(()=>document.documentElement.scrollHeight)
  const initial=await height()
  const states=[]
  for(let y=0;y<initial;y+=550){
    await p.evaluate(n=>scrollTo(0,n),y)
    await p.waitForTimeout(270)
    states.push([y,await height()])
  }
  await p.evaluate(()=>scrollTo(0,0))
  await p.waitForTimeout(1140)
  const capture=await p.screenshot({fullPage:true,scale:'css'})
  const path=dir(v)+'/'+tag+'-'+engine+'-'+w+'.webp'
  await sharp(capture).webp({quality:87}).toFile(path)
  const dimensions=await p.evaluate(()=>{
   const selectors=['.poster','.work','.machinery','.launch','.outage','.path','.door-row','.contact','.foot']
   const dims=Object.fromEntries(selectors.map(s=>{
     const el=document.querySelector(s),r=el.getBoundingClientRect(),cs=getComputedStyle(el)
     return [s,[r.y,r.height,Math.round(r.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)),el.checkVisibility({contentVisibilityAuto:true})]]
   }))
   return dims
  })
  const all=await p.evaluate(()=>{
   // Materialise every region before counting, including those outside
   // the screen that content-visibility:auto deliberately omits.
   const style=document.createElement('style')
   style.textContent='main *, .foot{content-visibility:visible!important}'
   document.head.append(style)
   const main=document.querySelector('main')
   const words=()=>main.innerText.trim().split(/\s+/).length-3
   const first=words()
   document.querySelector('.replay').click()
   document.querySelector('.change-count').click()
   const counts=Array.from(main.querySelectorAll('[data-stop]'),b=>{b.click();return words()})
   return {first,counts,max:Math.max(first,...counts),height:document.documentElement.scrollHeight}
  })
  const log={engine,w,h,initial,states,dimensions,all,errors}
  report.push(log)
  console.log(engine,w,initial,states.at(-1),JSON.stringify(all),errors)
  if(all.max>240||errors.length){console.log('FAIL',w);process.exitCode=1}
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir(v)+'/'+tag+'-'+engine+'.json',JSON.stringify(report,null,1)+'\n')
