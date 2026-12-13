import {start,open,context,dir,sizes,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8']=process.argv.slice(2)
const browser=await start(), folder=dir(v), reports=[]
try {
 for(const [w,h] of sizes){
  for(const reducedMotion of ['no-preference','reduce']){
   const {p,c,errors}=await context(browser,w,h,{reducedMotion})
   const check=(test,why)=>{if(!test){process.exitCode=1; console.error('FAIL',w,reducedMotion,why)}}
   await p.addInitScript(()=>{
    window.logs={roll:[],stop:[],labels:[],anims:[]}
    document.addEventListener('DOMContentLoaded',()=>{
     const $=s=>document.querySelector(s)
     const meter=$('.meter'),lift=$('.lift')
     const reading=()=>{
       const choice=meter.hasAttribute('data-choice')
       const start=$('.tally .start'),selected=$('[data-selected]').textContent
       const visible=start.getBoundingClientRect().width>0
       const rate=$('[data-rate][aria-pressed=true]').dataset.rate
       if(choice)logs.labels.push([selected,visible,rate])
       else logs.roll.push([rate,visible,selected])
     }
     new MutationObserver(()=>reading()).observe(meter,{subtree:true,attributes:true,attributeFilter:['aria-pressed','data-choice']})
     const record=()=>{const cs=getComputedStyle(lift);return {t:Math.round(performance.now()),angle:parseFloat(cs.rotate),deflection:parseFloat(cs.getPropertyValue('--lean'))||0,display:$('[data-selected]').textContent}}
     let moves=[]
     addEventListener('pointerdown',()=>{moves=[]})
     addEventListener('pointermove',()=>{if(meter.classList.contains('is-drag'))moves.push(record())})
     addEventListener('pointerup',()=>{
      if(!moves.length)return
      const line={moves,frames:[record()]};logs.stop.push(line)
      const begin=performance.now()
      function tick(){
       line.frames.push(record())
       if(performance.now()-begin<400)requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
     })
    })
   })
   await open(p,v);await p.waitForTimeout(1100)
   const dev=await c.newCDPSession(p)
   const machine=await p.locator('.machine').boundingBox()
   const scale=await p.locator('.scale').boundingBox()
   const x=Math.round(machine.x+machine.width*.76),y=Math.round(machine.y+machine.height*.52)
   const input=async(type,x)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:61,radiusX:4,radiusY:4,force:.6}]})
   for(const [steps,delay] of [[11,36],[3,2]]){
    await tap(p,'[data-rate="51"]');await p.waitForTimeout(420)
    if(w===390)await input('touchStart',x)
    else {await p.mouse.move(x,y);await p.mouse.down()}
    for(let i=1;i<=steps;i++){
     const moveTo=x-Math.round(scale.width*.32*i/steps)
     if(w===390)await input('touchMove',moveTo)
     else await p.mouse.move(moveTo,y)
     await p.waitForTimeout(delay)
    }
    if(w===390)await input('touchEnd')
    else await p.mouse.up()
    await p.waitForTimeout(555)
   }
   for(const n of [6,24,51]){
    await tap(p,'[data-rate="'+n+'"]');await p.waitForTimeout(370)
    check(await p.locator('[data-selected]').textContent()===String(n),'selected '+n)
    check(!await p.locator('.tally .start').isVisible(),'no old comparison after interaction')
    check(await p.locator('.receipt').isVisible(),'receipt '+n)
   }
   const details=await p.evaluate(()=>logs)
   const stats=details.stop.map(stop=>{
    const peak=Math.max(...stop.moves.map(f=>Math.abs(f.deflection)))
    const frames=stop.frames
    const t0=frames[0].t
    const settled=frames.findLast(f=>Math.abs(f.deflection)>.01)
    const overrun=frames.filter(f=>Math.abs(f.deflection)>.01&&f.t-t0>350).length
    return {peak:+peak.toFixed(2),lastForce:settled?settled.t-t0:0,overrun,final:frames.at(-1).display}
   })
   check(details.stop.length===2,'both slides')
   check(details.labels.every(([n,prefix,rate])=>n===rate&&!prefix),'only selected value appears')
   check(details.roll.every(([n,visible,last])=>!visible||last==='51'),'comparison remains intact')
   if(reducedMotion==='reduce')check(stats.every(x=>x.peak===0),'motion disabled')
   else check(stats[1].peak>stats[0].peak+.5,'responds to speed')
   check(stats.every(x=>x.overrun===0),'settled after 320 ms and two frames')
   check(!errors.length,'console')
   reports.push({w,h,reducedMotion,stats,details,errors})
   console.log(w,reducedMotion,JSON.stringify(stats),details.labels.length,errors)
   await c.close()
  }
 }
} finally {await browser.close()}
writeFileSync(folder+'/physics.json',JSON.stringify(reports)+'\n')
