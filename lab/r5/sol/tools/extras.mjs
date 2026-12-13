import {open,sizes,base,goto,folder} from './browser.mjs'
import fs from 'node:fs'
import {grid} from './study.mjs'
const v=process.argv[2]||'v3'
const b=await open()
const dir=folder(v)
const url=base+'/lab/r5/sol/'+v+'/'
const errors=[],issues=[],data=[]
const log=(k,obj)=>{data.push([k,obj]);console.log(k,obj)}
const assert=(v,criterion)=>{if(!v)issues.push(criterion)}
const visit=async(w=390,h=844,reducedMotion='no-preference')=>{
 const p=await b.newPage(sizes(w,h,{reducedMotion}))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await goto(p,url,1160);return p
}
const delay=(p,ms=120)=>p.waitForTimeout(ms)
const version=process.argv[3]||'all'
if(version==='all'||version.includes('printer')){
 for(const [w,h,rm] of [[390,844,'no-preference'],[1440,900,'reduce']]){
   const p=await visit(w,h,rm)
   const check=p.locator('.check');await check.evaluate(n=>n.scrollIntoView({block:'center'}));await delay(p,180)
   const key=p.locator('.repeat')
   const testshot=[],sample=[]
   for(const cmd of ['click','Enter','Space']){
     if(cmd==='click')await key.click()
     else{await key.focus();await p.keyboard.press(cmd)}
     const now=Date.now()
     for (const offset of cmd==='click'?[0,130,290,500,730,960,1250]:[60,1250]){
       const t=now+offset-Date.now()
       if(t>0)await delay(p,t)
       const state=await p.evaluate(()=>[+getComputedStyle(document.querySelector('.check')).getPropertyValue('--feed'),[...document.querySelectorAll('.strike path')].filter(n=>n.style.strokeDashoffset==='0').length,document.querySelector('.repeat').getAttribute('aria-busy')])
       sample.push(state)
       if(cmd==='click'&&w<400)testshot.push(await p.screenshot())
     }
     const end=sample.at(-1)
     assert(end[0]===1&&end[1]===33&&!end[2],['print incomplete',w,cmd,end])
   }
   assert(rm==='reduce'?sample.every(x=>x[0]===1):sample.some(x=>x[0]<.05),['print motion',w])
   if(testshot.length)await grid(v+'-replay',testshot,4,235,508)
   log('print '+w,sample)
   await p.close()
 }
}
if(version==='all'||version.includes('draft')){
 const p=await visit()
 await p.locator('.quarters button').nth(1).tap();await delay(p,600)
 await p.locator('.dock a[href="#write"]').tap()
 await p.fill('input[name="name"]','QA')
 await p.fill('textarea[name="message"]','Test draft')
 for(const [selector,id] of [['a[data-door=workshop]','workshop'],['.dock a[href*="/cv/"]','cv'],['footer a[href*="/thoughts/"]','thoughts']]){
  if(id==='cv'&&['v5','v6','v7'].includes(v)){
    // After the room visit the dock is deliberately off the plates.
    await p.evaluate(()=>scrollTo(0,0));await delay(p,380)
  }
  const link=p.locator(selector)
  await link.evaluate(n=>n.scrollIntoView({block:'center'}));await delay(p,200)
  const y=await p.evaluate(()=>scrollY)
  await link.tap()
  await p.waitForURL(base+'/lab/r3/'+id+'/**')
  await delay(p,1300)
  await p.goBack()
  await p.waitForURL(url+'**')
  await delay(p,1200)
  const state=await p.evaluate(()=>({y:scrollY,name:document.querySelector('#from-name').value,message:document.querySelector('#body').value,quarter:document.querySelector('.quarters [aria-pressed=true] span')?.textContent,focus:document.activeElement?.getAttribute('href')}))
  log('return from '+id,{y,state})
  assert(state.name==='QA'&&state.message==='Test draft'&&state.quarter==='2.4%',['lost draft or reading',id])
  assert(y===state.y,['lost scroll',id])
 }
 await p.close()
}
if(version==='all'||version.includes('scrub')){
 const p=await visit()
 const track=await p.locator('.quarters').boundingBox()
 const touch=await p.context().newCDPSession(p)
 const at=u=>({x:track.x+track.width*(1/6+2*u/3),y:track.y+track.height/2,id:0})
 const event=(type,u)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[at(u)]})
 const sample=[]
 for(const [a,b] of [[1,0],[0,.5],[.5,1],[1,.5]]){
   await event('touchStart',a)
   for(let i=1;i<=16;i++){await event('touchMove',a+i/16*(b-a));await delay(p,14)}
   await delay(p,115);await event('touchEnd',b);await delay(p,580)
   sample.push(await p.evaluate(()=>[scrollY,document.querySelector('.fan canvas').dataset.forms]))
 }
 log('track',sample)
 assert(sample.map(x=>x[1]).join()==='6,24,51,24','scrub')
 assert(sample.every(x=>x[0]===0),'drag scroll')
 await p.close()
}
if(version==='all'||version.includes('reader')){
 const p=await visit(360,640,'reduce')
 const pics=[]
 for (const idx of [0,1]){
   const link=p.locator('.capture').nth(idx)
   await link.focus();await p.keyboard.press('Enter')
   await delay(p)
   const modal=p.locator('dialog')
   assert(await modal.isVisible(),'keyboard modal open')
   await p.keyboard.press('ArrowRight');await delay(p)
   assert(+(await modal.getAttribute('data-capture'))===1-idx,'arrows inside modal')
   const pane=p.locator('.reader-body')
   await pane.focus()
   const before=await pane.evaluate(n=>n.scrollLeft)
   await p.keyboard.press('ArrowLeft');await delay(p,240)
   const after=await pane.evaluate(n=>n.scrollLeft)
   log('pan zoomed '+idx,{before,after})
   assert(after<before&&+(await modal.getAttribute('data-capture'))===1-idx,'arrows pan a zoomed capture')
   await p.locator('.zoom').click()
   await delay(p);pics.push(await p.screenshot())
   await p.keyboard.press('Escape');await delay(p)
   assert(await link.evaluate(n=>document.activeElement===n),'return focus from dialog')
 }
 await grid(v+'-reader-keyboard',pics,2,320,569)
 await p.close()
}
await b.close()
log('issues',{issues,errors})
fs.writeFileSync(dir+'extra-'+version+'.json',JSON.stringify(data,null,2))
if(issues.length||errors.length)process.exitCode=1
