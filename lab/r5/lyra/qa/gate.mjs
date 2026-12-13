import {start,context,open,dir,sizes,position,tap} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v5']=process.argv.slice(2)
const folder=dir(v), result=[]
const b=await start()
try {
for (const [w,h] of [[360,640],...sizes]){
 for (const reducedMotion of ['no-preference','reduce']){
  const {c,p,errors}=await context(b,w,h,{reducedMotion})
  const pause=ms=>p.waitForTimeout(ms)
  const reduced=reducedMotion==='reduce'
  const check=(ok,label)=>{if(!ok){console.error('FAIL',w,label);process.exitCode=1}}
  const shots=name=>p.screenshot({path:folder+'/gate-'+name+'-'+w+(reduced?'-reduced':'')+'.png'})
  const button=p.locator('.change-count')
  const read=async()=>p.evaluate(()=>{
    const label=document.querySelector('#release-count')
    const ele=document.querySelector('.film-strip')
    const y=new DOMMatrix(getComputedStyle(ele).transform).m42
    const i=Math.round(-y/ele.getBoundingClientRect().height)
    return {caption:label.textContent,visible:[...ele.children[i].children].map(n=>n.dataset.number).join(''),words:document.querySelector('main').innerText.trim().split(/\s+/).length-3, height:document.documentElement.scrollHeight}
  })
  await open(p,v)
  await pause(600)
  await position(p,'.outage')
  await pause(1020)
  const start=await read()
  check(start.visible==='217','217')
  await shots('pr')
  await tap(p,'.change-count')
  await pause(315)
  const intermediate=await read()
  check(intermediate.visible===(reduced?'1628':'707'),'707')
  await pause(620)
  const active=await read()
  check(active.visible==='1628','1628')
  check(active.caption.startsWith('1,628'),'semantics')
  check(active.height===start.height,'stable')
  await shots('tests')
  await button.focus()
  await p.keyboard.press('Enter')
  await pause(440)
  check((await read()).visible==='217','Return reset')
  for(let i=0;i<5;i++){
   await p.keyboard.press('Space')
   await pause(45)
  }
  await pause(930)
  check((await read()).visible==='1628','interruptions')
  check(active.words<=240,'word limit')
  check(!errors.length,'console')
  console.log(w,reducedMotion,start.visible,intermediate.visible,active.visible,active.words,start.height,active.height,errors)
  result.push({w,h,reducedMotion,start,intermediate,active,errors})
  await c.close()
 }
}
}finally{await b.close()}
writeFileSync(folder+'/gate.json',JSON.stringify(result,null,2)+'\n')
