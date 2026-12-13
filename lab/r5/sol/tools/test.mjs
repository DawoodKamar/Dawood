import { open,sizes,folder,goto,base } from './browser.mjs'
import { grid } from './study.mjs'
import fs from 'node:fs'
const [v='v1',sections='all']=process.argv.slice(2)
const url=base+'/lab/r5/sol/'+v+'/'
const b=await open()
const out=folder(v)
const tests=[],errors=[],warnings=[],issues=[]
const want=k=>sections==='all'||sections.split(',').includes(k)
const report=(k,x)=>{console.log(k,JSON.stringify(x));tests.push({[k]:x})}
const check=(c,msg)=>{if(!c){issues.push(msg);console.log('CHECK',msg)}}
const setup=async(w=390,h=844,options={})=>{
 const p=await b.newPage(sizes(w,h,options))
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text());if(e.type()==='warning')warnings.push(e.text())})
 await goto(p,url,120)
 return p
}
const wait=(p,n=960)=>p.waitForTimeout(n)
const read=async(p)=>p.evaluate(()=>[document.querySelector('.fan canvas')?.dataset.forms,document.querySelector('.quarters [aria-pressed=true]')?.getAttribute('aria-label'),document.querySelector('.fan figcaption')?.textContent])
if(want('size')){
 const p=await setup(390,844,{reducedMotion:'reduce'})
 const list=[]
 const widths=[[360,640],[360,740],[375,667],[375,812],[390,844],[393,852],[402,874],[412,915],[430,932],[480,854],[548,870],[600,960],[690,934],[719,990],[720,1000],[768,1024],[810,1080],[819,1000],[820,1180],[834,1112],[844,390],[915,412],[926,428],[930,721],[960,700],[990,900],[1000,900],[1024,768],[1080,780],[1100,800],[1200,1024],[1280,720],[1366,768],[1440,900],[1600,900],[1792,1120],[1920,1080],[1920,1200]]
 for(const [width,height] of widths){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   const data=await p.evaluate(()=>{
     const q=s=>document.querySelector(s)
     const all=[...document.querySelectorAll('main *,.dock *,footer *')].filter(n=>n.offsetWidth&&n.offsetHeight&&!n.matches('.sr'))
     const rect=s=>q(s).getBoundingClientRect()
     const body=document.documentElement
     const content=all.filter(n=>[...n.childNodes].some(x=>x.nodeType===3&&x.textContent.trim().length>0))
     const small=content.map(n=>[n.tagName,n.className,parseFloat(getComputedStyle(n).fontSize)]).filter(x=>x[2]<13)
     const sides=content.filter(n=>n.getBoundingClientRect().right>body.clientWidth+1||n.getBoundingClientRect().left< -1).map(n=>[n.tagName,n.textContent.trim().slice(0,30)])
     const interactive=all.filter(n=>n.matches('a,button,input,textarea')).map(n=>[n.className,n.textContent.trim().slice(0,18),n.offsetWidth,n.offsetHeight]).filter(x=>x[2]<44||x[3]<44)
     const ctrl=rect('.quarters'),dock=rect('.dock')
     return {vp:[innerWidth,innerHeight],overflow:body.scrollWidth-body.clientWidth,hero:rect('.poster').height,small,sides,interactive,navGap:Math.round(dock.top-ctrl.bottom),fan:Math.round(Math.min(rect('.pile').width,rect('.pile').height*1.082)),height:body.scrollHeight}
   })
   list.push([width,height,data.navGap,data.fan,data.height])
   check(!data.overflow&&data.vp[0]===width,[width,'overflow',data.overflow,data.vp[0]])
   check(!data.sides.length,[width,'sides',data.sides])
   check(!data.small.length,[width,'small',data.small])
   if(height>600)check(data.navGap>=7,[width,height,'navGap',data.navGap,data.hero])
   if(width===390||width===1440||width===820) report('targets-'+width,data.interactive)
 }
 report('width,height,gap,fan,height',list)
 await p.close()
}
if(want('gesture')){
 const p=await setup(); await wait(p)
 const touch=await p.context().newCDPSession(p)
 const drag=async(from,to,steps=12,delay=18)=>{
   const [x,y]=from,[u,v]=to
   const send=(type,t)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+(u-x)*t,y:y+(v-y)*t,id:0}]})
   await send('touchStart',0)
   for(let i=1;i<=steps;i++){await send('touchMove',i/steps);await wait(p,delay)}
   await send('touchEnd',1)
 }
 const pics=[],states=[]
 const capture=async()=>{await wait(p,720);pics.push(await p.screenshot());states.push(await read(p))}
 await capture()
 await drag([334,332],[58,335]);await capture()
 await drag([74,340],[208,340],18,26);await capture()
 await drag([117,330],[304,330]);await capture()
 await p.locator('.quarters button').nth(0).tap();await capture()
 await p.locator('.quarters button').nth(1).tap();await capture()
 await p.locator('.pile').tap();await capture()
 report('swipe',states)
 check(states.map(x=>+x[0]).join()==='51,6,24,51,6,24,51','swipe states')
 await grid(v+'-test-swipe',pics,4,248,537)
 await drag([180,482],[182,180]);await wait(p,240);check(await p.evaluate(()=>scrollY>70),'native scrolling')
 await p.close()
}
if(want('keys')){
 const p=await setup(1440,900,{reducedMotion:'reduce'})
 const keys=[]
 await p.locator('.quarters button').last().focus()
 for(const key of ['Home','ArrowRight','ArrowRight','ArrowRight','End','ArrowLeft']){
  await p.keyboard.press(key);await wait(p,75);keys.push(await read(p))
 }
 report('keyboard',keys)
 check(keys.map(x=>+x[0]).join()==='6,24,51,6,51,24','keyboard changes')
 const tab=[]
 await p.locator('a.r3-skip').focus()
 for(let i=0;i<23;i++){
   await p.keyboard.press('Tab');await wait(p,40)
   tab.push(await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return [e.tagName,e.className||e.id||e.name,Math.round(r.top),Math.round(r.bottom),e.matches(':focus-visible')]}))
 }
 report('tab',tab)
 const count=await p.evaluate(()=>document.getAnimations().length)
 check(!count,'animations in reduced motion '+count)
 await p.close()
}
if(want('evidence')){
 const p=await setup();await wait(p)
 await p.locator('.capture').first().tap();await wait(p,400)
 check(await p.locator('dialog').isVisible(),'reader failed to open')
 const shots=[await p.screenshot()]
 await p.locator('.zoom').tap();await wait(p,180);shots.push(await p.screenshot())
 await p.locator('button[data-source="1"]').tap();await wait(p,220);shots.push(await p.screenshot())
 await p.locator('.zoom').tap();await wait(p,160);shots.push(await p.screenshot())
 await grid(v+'-reader',shots,4,300,650)
 await p.keyboard.press('Escape');await wait(p,400)
 check(!await p.locator('dialog').isVisible(),'reader escape')
 report('reader exit',await p.evaluate(()=>[location.href,document.activeElement?.className,scrollY]))
 await p.close()
}
if(want('form')){
 const p=await setup();await wait(p)
 await p.locator('.dock a[href="#write"]').tap();await wait(p,650)
 const f=p.locator('form')
 check(!await f.evaluate(f=>f.checkValidity()),'empty form')
 await p.fill('input[name=name]','  ');await p.fill('input[name=email]','name@example.com');await p.fill('textarea[name=message]','Hi')
 check(!await f.evaluate(f=>f.checkValidity()),'blank name')
 await p.fill('input[name=name]','QA');await p.fill('textarea[name=message]','   ')
 check(!await f.evaluate(f=>f.checkValidity()),'blank message')
 await p.fill('textarea[name=message]','Local test only')
 check(await f.evaluate(f=>f.checkValidity()),'valid form')
 let payload
 await p.route('**/thanks/',async route=>{
   const request=route.request()
   payload=[request.method(),request.url(),Object.fromEntries(await (new Response(request.postDataBuffer(),{headers:{'Content-Type':request.headers()['content-type']}})).formData())]
   await route.fulfill({status:200,contentType:'text/html',body:'<p>Captured locally</p>'})
 })
 await Promise.all([p.waitForURL('**/thanks/'),p.locator('button[type=submit]').tap()])
 report('submit',payload)
 check(payload?.[0]==='POST'&&payload?.[2]['form-name']==='contact'&&payload?.[1]===url+'thanks/','submission')
 await p.unrouteAll();await goto(p,url+'thanks/',120)
 check(await p.locator('main h1').isVisible(),'thanks page');await p.screenshot({path:out+'screens/thanks.png'})
 await p.close()
}
if(want('doors')){
 const cases=[]
 for(const [w,h] of [[390,844],[1440,900],[1024,768]]){
  const p=await setup(w,h)
  await wait(p,320)
  if(w===1024)await p.emulateMedia({reducedMotion:'reduce'})
  for(const [i,id] of ['chemistry','hazmat','workshop'].entries()){
    const link=p.locator('a[data-door="'+id+'"]')
    await link.evaluate(n=>n.scrollIntoView({block:'center'}));await wait(p,300)
    const before=await p.evaluate(()=>scrollY)
    if(w<500)await link.tap();else await link.click()
    await p.waitForURL('**/lab/r3/'+id+'/')
    await wait(p,1120)
    if(i===0)await p.goBack();else if(i===1)await p.locator('[data-back]').first().click();else await p.keyboard.press('Escape')
    await p.waitForURL(url+'**');await wait(p,1200)
    const state=await p.evaluate(()=>[scrollY,document.activeElement?.dataset.door])
    cases.push([w,id,before,...state])
    check(Math.abs(before-state[0])<=1&&state[1]===id,['room',w,id,before,state])
  }
  await p.close()
 }
 report('return',cases)
}
if(want('performance')){
 const p=await setup(390,844,{deviceScaleFactor:2});await wait(p,900)
 await p.evaluate(()=>{
  window.ticks=[]
  let t0=performance.now()
  function loop(t){window.ticks.push(t);if(t-t0<3200)requestAnimationFrame(loop)}
  requestAnimationFrame(loop)
 })
 for(const i of [0,1,2,1,0,2]){await p.locator('.quarters button').nth(i).tap();await wait(p,435)}
 await wait(p,630)
 const perf=await p.evaluate(()=>{let a=ticks.slice(1).map((t,i)=>t-ticks[i]).sort((x,y)=>x-y)
  return {frames:a.length,p50:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],max:a.at(-1),over34:a.filter(n=>n>34).length}
 })
 report('frame sample',perf)
 await p.close()
}
if(want('nojs')){
 const p=await setup(390,844,{javaScriptEnabled:false});await p.screenshot({path:out+'screens/nojs.png'})
 report('no-script',await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('[data-door]').length,document.querySelector('form').action]))
 await p.close()
}
await b.close()
report('issues',{issues,errors,warnings:[...new Set(warnings)].slice(0,3)})
fs.writeFileSync(out+'test-'+sections.replaceAll(',','-')+'.json',JSON.stringify(tests,null,2))
if(issues.length||errors.length)process.exitCode=1
