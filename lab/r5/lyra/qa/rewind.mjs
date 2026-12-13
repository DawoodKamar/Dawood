import {start,context,open,dir,sizes,tap} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v4']=process.argv.slice(2)
const b=await start(), folder=dir(v), output=[]
try{
for(const [w,h] of sizes){
  for(const reducedMotion of ['no-preference','reduce']){
    const {p,c,errors}=await context(b,w,h,{reducedMotion})
    const check=(ok,what)=>{if(!ok){console.error('FAIL',w,reducedMotion,what);process.exitCode=1}}
    await open(p,v)
    const pause=t=>p.waitForTimeout(t)
    await pause(1150)
    const read=()=>p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')
    const cd=await c.newCDPSession(p)
    const box=await p.locator('.machine').boundingBox()
    const x=box.x+box.width*.56,y=box.y+box.height*.54
    await p.evaluate(()=>{
      const machine=document.querySelector('.machine')
      const read=()=>document.querySelector('[data-rate][aria-pressed=true]').dataset.rate
      window.readings=[read()]
      const observer=new MutationObserver(()=>{
        if(window.readings.at(-1)!==read())window.readings.push(read())
      })
      observer.observe(machine,{attributes:true,attributeFilter:['aria-label']})
    })
    if(w===390)await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:41}]})
    else {await p.mouse.move(x,y);await p.mouse.down()}
    await pause(1380)
    check(await read()==='6','hold at 6')
    check(await p.locator('.is-held').count()===1,'hold active')
    await p.screenshot({path:folder+'/held-'+w+(reducedMotion==='reduce'?'-reduced':'')+'.png'})
    if(w===390)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
    await pause(1040)
    check(await read()==='51','release at 51')
    check(await p.locator('.is-held').count()===0,'hold complete')
    const readings=await p.evaluate(()=>window.readings.join('→'))
    const expected=reducedMotion==='reduce'?'51→6→51':'51→24→6→24→51'
    check(readings===expected,'path '+readings)
    const machine=p.locator('.machine')
    await machine.focus()
    await p.keyboard.down('Space')
    await pause(1370)
    check(await read()==='6','keyboard hold')
    await p.keyboard.up('Space')
    await pause(1010)
    check(await read()==='51','keyboard release')
    await p.keyboard.press('Enter')
    await pause(400)
    check(await read()==='6','keyboard tap')
    await p.keyboard.press('ArrowRight')
    await pause(400)
    check(await read()==='24','keyboard next')
    await p.keyboard.down('Enter')
    await pause(820)
    check(await read()==='6','hold from 24')
    await p.keyboard.press('Escape')
    await p.keyboard.up('Enter')
    await pause(470)
    check(await read()==='24','cancel restores selection')
    await tap(p,'[data-rate="51"]')
    await pause(420)
    check(await read()==='51','buttons after cancel')
    check(!errors.length,'console')
    output.push({w,h,reducedMotion,readings,errors})
    await cd.detach()
    await c.close()
  }
}
}finally{await b.close()}
writeFileSync(folder+'/rewind.json',JSON.stringify(output,null,2)+'\n')
console.log(output)
