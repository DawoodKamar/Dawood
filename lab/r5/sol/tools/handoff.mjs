// The first static six, the moving ink and the settled 51 must agree with
// the selected figure, even if one of the motion assets arrives late.
import { pw,base,goto,folder } from './browser.mjs'
import { writeFileSync } from 'node:fs'
const [v='v5']=process.argv.slice(2)
const browser=await pw.chromium.launch()
const dir=folder(v+'/measure')
const tests=[],errors=[]
try{
 for(const [profile,lag] of [['phone',0],['phone',550],['desktop',0]]){
  const p=await browser.newPage(profile==='phone'?{...pw.devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
  p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
  if(lag)await p.route('**/ink-24.webp',async route=>{
    await p.waitForTimeout(lag)
    await route.continue()
  })
  await p.addInitScript(()=>{
   const q=s=>document.querySelector(s)
   const frames=window.framesOfInk=[]
   const capture=t=>{
    const act=q('.quarters button[aria-pressed="true"] span')
    if(act && q('.pile.live')){
      const moving=!!q('.leaves[data-playing]')
      const sheet=q(moving?'.printed img':'.rest img')
      const n=+(sheet?.currentSrc.match(/-(\d+)\.webp/)?.[1]||0)
      const selected=Math.round(10*parseFloat(act.textContent))
      const next={t:Math.round(t),moving,n,selected,available:!!sheet?.naturalWidth}
      frames.push(next)
    }
    if(!window.stopInk)requestAnimationFrame(capture)
   }
   requestAnimationFrame(capture)
  })
  await goto(p,base+'/lab/r5/sol/'+v+'/',1800)
  const end=await p.evaluate(()=>{
    window.stopInk=true
    const frames=window.framesOfInk
    const mismatch=frames.filter(x=>x.available&&x.n!==x.selected)
    const missedInk=frames.filter(x=>x.moving&&!x.available)
    const result=frames.filter((x,i)=>i===0||x.n!==frames[i-1].n||x.moving!==frames[i-1].moving)
    return {frames:frames.length,result,mismatch,missedInk,post:frames.at(-1)}
  })
  const landed=[]
  for(const index of [1,0,2,0,1,2]){
    await p.locator('.quarters button').nth(index)[profile==='phone'?'tap':'click']()
    await p.waitForTimeout(415)
    landed.push(await p.evaluate(()=>{
     const img=document.querySelector('.rest img')
     return [img.currentSrc.split('/').pop(),img.complete,document.querySelector('.leaves').hasAttribute('data-playing')]
    }))
  }
  await p.evaluate(()=>{window.imagesFromCover=Array.from(document.querySelectorAll('.leaves img'))})
  await p.locator('.dock a[href="/lab/r3/cv/"]').click()
  await p.waitForURL('**/lab/r3/cv/')
  await p.waitForTimeout(450)
  const released=await p.evaluate(()=>window.imagesFromCover?.every(img=>img.parentNode===null))
  console.log(profile,lag,end.frames,end.result.map(f=>[f.t,f.n]),end.mismatch.length,end.missedInk.length,released)
  if(end.post?.n!==51||end.post?.moving||end.mismatch.length||end.missedInk.length||
   landed.some(([src,ok,playing],i)=>!ok||playing||src!=='pile-'+[24,6,51,6,24,51][i]+'.webp'))errors.push([profile,lag])
  if(!released)errors.push([profile,lag,'detached body held'])
  tests.push({profile,lag,...end,landed,released})
  await p.close()
 }
}finally{
 await browser.close()
 writeFileSync(dir+'handoff.json',JSON.stringify({tests,errors},null,2))
 console.log('Checks',tests.length,'errors',errors)
}
if(errors.length)process.exitCode=1
