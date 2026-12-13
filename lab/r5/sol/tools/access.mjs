import {open,sizes,base,goto,folder} from './browser.mjs'
import {grid} from './study.mjs'
import fs from 'node:fs'
const v=process.argv[2]||'v4',out=folder(v)
const newer=['v5','v6'].includes(v)
const topLink=newer?'footer a[href="#top"]':'.dock-mark'
const b=await open()
const url=base+'/lab/r5/sol/'+v+'/'
const issues=[],errors=[],tests={}
const expect=(condition,name)=>{if(!condition)issues.push(name)}
const pics=[]
function contrast(a,b){
 const l=c=>c.match(/\d+/g).slice(0,3).map(n=>n/255).map(a=>a<=.04045?a/12.92:((a+.055)/1.055)**2.4).reduce((s,a,i)=>s+a*[.2126,.7152,.0722][i],0)
 const A=l(a),B=l(b)
 return +((Math.max(A,B)+.05)/(Math.min(A,B)+.05)).toFixed(2)
}
for(const [w,h] of [[360,640],[390,844],[1440,900]]){
 const p=await b.newPage(sizes(w,h))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await goto(p,url,1310)
 const meta=await p.evaluate(()=>{
   const q=s=>document.querySelector(s)
   const m=q('main')
   const clone=m.cloneNode(true)
   const raw=m.innerText.trim().split(/\s+/)
   const labels=Array.from(m.querySelectorAll('form .line label')).map(n=>n.innerText.trim()).join(' ').split(/\s+/)
   const form=q('form[name=contact]')
   const computed=(selector,property)=>getComputedStyle(q(selector))[property]
   const combinations=[
      ['.masthead p','.poster'], ['.pitch','.poster'], ['.quarters button[aria-pressed=true]','.poster'],
      ['.dock a','.dock a'], ['.case h2','.carrier'], ['.case .inline','.carrier'],
      ['.story h2','.past'], ['.note','.past'], ['.to-workshop .tab','.to-workshop .tab'],
      ['.to-hazmat .tab','.to-hazmat .tab'], ['.to-chemistry .tab','.to-chemistry .tab'],
      ...(q('.lesson')?[['.lesson h2','.lesson'],['.flag','.flag']]:[]),['.check-ink','.check-ink'], ['.letter label','.letter'], ['.letter button','.letter button'],
      ['.stamp figcaption','.stamp'], ['.foot a','body']
   ].map(([a,b])=>[a,computed(a,'color'),computed(b,'backgroundColor')])
   return {name:q('h1').innerText,role:q('.masthead p').innerText,words:raw.length,withoutLabels:raw.length-labels.length,
     text:raw.join(' '),combinations,links:[...document.links].map(a=>a.getAttribute('href')),canonical:q('link[rel=canonical]').href,
     form:[form.getAttribute('name'),form.getAttribute('method'),form.getAttribute('data-netlify'),form.getAttribute('netlify-honeypot'),form.getAttribute('action'),[...form.elements].map(x=>x.name).filter(Boolean)]}
 })
 meta.ratios=meta.combinations.map(([s,fg,bg])=>[s,contrast(fg,bg)])
 delete meta.combinations
 expect(meta.ratios.every(([s,n])=>n>=4.5),['contrast',w,meta.ratios])
 expect(meta.role==='Website & Product-Led Growth Lead at Squirro','exact title')
 expect(meta.withoutLabels<=240,'word count')
 expect(meta.links.includes('/lab/r3/cv/')&&meta.links.includes('/lab/r3/thoughts/'),'navigation links')
 expect(meta.form.join('|')==='contact|POST|true|bot-field|/lab/r5/sol/'+v+'/thanks/|form-name,bot-field,name,email,message','form contract')
 tests['meta'+w]=meta
 const click=async selector=>{const t=p.locator(selector);if(w<500)await t.tap();else await t.click();await p.waitForTimeout(355)}
 const state=()=>p.evaluate(()=>[scrollY,document.querySelector('.fan canvas').dataset.forms,document.querySelector('#from-name').value])
 await click('.quarters button:nth-of-type(2)')
 await p.waitForTimeout(420)
 await click('.dock a[href="#work"]')
 const work=await p.locator('#work').boundingBox()
 expect(Math.abs(work.y)<2,['work',w,work.y])
 if(w===390)pics.push(await p.screenshot())
 if(newer){
   expect(await p.locator('.dock').getAttribute('data-away')!==null,['work dock',w])
   await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400)
 }
 await click('.dock a[href="#write"]')
 const write=await p.locator('#write').boundingBox()
 expect(Math.abs(write.y)<2||await p.evaluate(()=>scrollY+innerHeight>=document.documentElement.scrollHeight-1),['write',w,write.y])
 if(newer)expect(await p.locator('.dock').getAttribute('data-away')!==null,['write dock',w])
 if(w===390)pics.push(await p.screenshot())
 await p.fill('#from-name','Sample')
 await click(topLink)
 await p.waitForTimeout(440)
 const home=await state()
 expect(home[0]===0&&home[1]==='24'&&home[2]==='Sample',['same page state',w,home])
 if(w===390){
   const touch=await p.context().newCDPSession(p)
   const send=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
   await send('touchStart',180,525)
   for(let i=0;i<18;i++){await send('touchMove',180+2*i,525-i*13);await p.waitForTimeout(18)}
   await p.waitForTimeout(120);await send('touchEnd',210,290);await p.waitForTimeout(430)
   const vertical=await state();tests.vertical=vertical
   expect(vertical[0]>120&&vertical[1]==='24',['vertical pass',vertical])
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForTimeout(110)
   const quiet=await p.evaluate(()=>[document.getAnimations().length,getComputedStyle(document.querySelector('.check')).getPropertyValue('--feed'),document.querySelector('.trace path').style.strokeDashoffset])
   expect(quiet[0]===0&&quiet[1]==='1'&&quiet[2]==='0',['mid-change reduced motion',quiet])
   await click(topLink)
   await p.setViewportSize({width:844,height:390})
   await p.waitForTimeout(260)
   const turned=await state()
   expect(turned[1]==='24'&&turned[2]==='Sample',['rotation',turned])
 }
 tests['links'+w]={home,work:work.y,write:write.y}
 await p.close()
}
await grid(v+'-jumps',pics,2,353,765)
await b.close()
fs.writeFileSync(out+'access.json',JSON.stringify({tests,issues,errors},null,2))
console.log({issues,errors,count:tests.meta390.words,withoutLabels:tests.meta390.withoutLabels,contrast:tests.meta390.ratios})
if(issues.length||errors.length)process.exitCode=1
