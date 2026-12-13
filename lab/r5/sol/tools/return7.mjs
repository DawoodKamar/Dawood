import { pw, goto, base, folder } from './browser.mjs'
import { writeFileSync } from 'node:fs'
const [ver='v7',tag='restore',which='both']=process.argv.slice(2)
const url=base+'/lab/r5/sol/'+ver+'/',out=folder('v7/measure')
const browser=await pw.chromium.launch(),cases=[],errors=[]
try {
for(const kind of ['phone','desktop']){
 if(which!=='both'&&which!==kind)continue
 const phone=kind==='phone'
 for(const how of ['own','hash','reload','reload-hash']){
  const p=await browser.newPage(phone?{...pw.devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}})
  const wait=t=>p.waitForTimeout(t)
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
  await goto(p,url,1100)
  const a=p.locator('.to-workshop')
  const startY=await a.evaluate(a=>{
   scrollTo(0,Math.round(a.getBoundingClientRect().y-innerHeight*.46))
   return scrollY
  })
  await wait(360)
  // Locator.click may centre the plate first, changing the departure point.
  // Use actual viewport coordinates so the scroll checkpoint precedes no nudge.
  const rect=await a.boundingBox()
  const x=Math.round(rect.x+rect.width*.52),y=Math.round(rect.y+rect.height*.47)
  if(phone)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
  await p.waitForURL('**/lab/r3/workshop/');await wait(1180)
  if(how.startsWith('reload')){
    await p.reload();await wait(380)
  }
  const back=p.locator('[data-back]').first()
  const href=await back.getAttribute('href')
  if(how.endsWith('hash')){
    await back.evaluate(a=>a.removeAttribute('data-back'))
  }
  const link=how.endsWith('hash')?p.locator('a[href*="#row-workshop"]').first():back
  await link[phone?'tap':'click']()
  await p.waitForURL(url+'**');await wait(1590)
  const result=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset?.door,hash:location.hash,record:JSON.parse(sessionStorage.getItem('r3-door'))}))
  const pass=result.y===startY&&result.focus==='workshop'
  console.log(ver,kind,how,startY,result.y,result.focus,pass)
  cases.push({ver,kind,how,href,startY,result,pass})
  await p.close()
 }
}
}finally{
 await browser.close()
 writeFileSync(out+ver+'-'+tag+'.json',JSON.stringify({cases,errors},null,2))
}
if(cases.some(c=>!c.pass)||errors.length)process.exitCode=1
