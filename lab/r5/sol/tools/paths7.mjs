import {pw,base,goto,folder} from './browser.mjs'
import fs from 'node:fs'
const [v='v7',count='all',device='both']=process.argv.slice(2)
const root=folder(v),url=base+'/lab/r5/sol/'+v+'/'
const b=await pw.chromium.launch()
const entries=[],errors=[],issues=[]
try{
for(const kind of ['desk','phone']){
 if(device!=='both'&&kind!==device)continue
 const phone=kind==='phone',opts=phone?{...pw.devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}}
 const p=await b.newPage(opts)
 p.setDefaultTimeout(6000)
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,170))})
 p.on('pageerror',e=>errors.push(e.message.slice(0,170)))
 await goto(p,url,1280)
 const wait=ms=>p.waitForTimeout(ms)
 const choose=async sel=>p.locator(sel)[phone?'tap':'click']()
 await choose('.quarters button:nth-of-type(2)')
 await wait(550)
 await p.fill('#from-name','Draft')
 await p.fill('#from-email','qa@example.org')
 await p.fill('#body','Unsent draft')
 const methods=count==='all'?['link','history','escape']:['link']
 for(const way of methods){
  for(const id of ['workshop','hazmat','chemistry']){
   const door='a[data-door="'+id+'"]'
   const a=p.locator(door)
   const intended=await a.evaluate((a,doExact)=>{
     const y=doExact?2523:Math.round(scrollY+a.getBoundingClientRect().top-innerHeight*.31)
     scrollTo(0,y)
     return y
   },!phone&&way==='link')
   await wait(360)
   const click=await a.boundingBox()
   const x=Math.floor(click.x+click.width*.65),y=Math.floor(click.y+click.height*.62)
   if(phone)await p.touchscreen.tap(x,y);else{await p.mouse.move(x,y);await wait(140);await p.mouse.click(x,y)}
   await p.waitForURL('**/lab/r3/'+id+'/')
   await p.waitForFunction(()=>!document.querySelector('#sol-transfer'))
   await wait(355)
   if(way==='link')await p.locator('[data-back]').first()[phone?'tap':'click']()
   if(way==='escape')await p.keyboard.press('Escape')
   if(way==='history')await p.goBack()
   await p.waitForURL(url+'**')
   await p.waitForFunction(()=>document.body.dataset.page==='sol7'&&!document.getElementById('sol-transfer'))
   await wait(315)
   const report=await p.evaluate(()=>{
     const q=s=>document.querySelector(s)
     const focus=document.activeElement
     const plate=q('.door[data-today]')
     const tab=plate?.querySelector('.tab')?.getBoundingClientRect()
     const {top=0}=plate?.getBoundingClientRect()||{}
     const stamp=plate&&getComputedStyle(plate,'::after')
     const dock=q('.dock')
     return {focus:focus.dataset.door,y:scrollY,poster:q('.rest img').currentSrc?.split('/').pop(),quarter:q('[aria-pressed=true]').textContent,
      draft:[q('#from-name').value,q('#from-email').value,q('#body').value].join('/'),stamp:plate?.dataset.door,
      clearance:stamp&&Math.floor(tab.top-top-parseFloat(stamp.height)-parseFloat(stamp.top)-8),
      dock:getComputedStyle(dock).pointerEvents,active:document.querySelectorAll('#sol-transfer,[data-r3-trip],.r3-door.is-on').length}
   })
   const item={kind,id,way,intended,...report}
   console.log(kind,id,way,intended,report.y,report.focus,report.dock,report.clearance,report.poster)
   if(report.y!==intended||report.focus!==id||report.poster!=='pile-24.webp'||report.draft!=='Draft/qa@example.org/Unsent draft'||report.stamp!==id||!(report.clearance>0)||report.dock!=='auto'||report.active)issues.push(item)
   entries.push(item)
   fs.writeFileSync(root+(device==='both'?'routes':'routes-'+device)+'.json',JSON.stringify({entries,issues,errors},null,2))
  }
 }
 await p.close()
}
}finally{await b.close()}
console.log('Measured',entries.length,'failures',issues.length,'errors',errors.length)
if(issues.length||errors.length)process.exitCode=1
