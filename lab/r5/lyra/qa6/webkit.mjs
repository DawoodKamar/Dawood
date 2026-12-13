import {pw,context,open,position,dir,tap,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',mode='normal',...pick]=process.argv.slice(2)
const b=await pw.webkit.launch(),file=dir(v),data=[]
try{
for(const [w,h] of sizes){
 if(pick.length&&!pick.includes(String(w)))continue
 const phone=w===390
 const opts={...(phone?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h},reducedMotion:mode==='normal'?'no-preference':'reduce'}
 const {p,c,errors}=await context(b,w,h,opts)
 const check=(ok,title)=>{if(!ok){console.log('FAIL',w,title);process.exitCode=1}}
 const sleep=t=>p.waitForTimeout(t)
 const image=title=>p.screenshot({path:file+'/webkit-'+mode+'-'+title+'-'+w+'.png',scale:'css'})
 const read=()=>p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')
 await open(p,v);await sleep(1600)
 const home=await p.evaluate(()=>({width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,page:document.documentElement.scrollHeight,ua:navigator.userAgent,dpr:devicePixelRatio,fonts:document.fonts.status,words:document.querySelector('main').innerText.trim().split(/\s+/).length-3}))
 check(!home.overflow&&home.width===w&&home.words<=240,'home')
 check(await read()==='51','last quarter')
 await image('home')
 await tap(p,'.machine');await sleep(470)
 check(await read()==='6','case tap '+await read())
 await tap(p,'[data-rate="24"]');await sleep(520)
 check(await read()==='24','quarter')
 await tap(p,'.receipt');await sleep(730)
 check(await p.locator('.screen:not([inert])').getAttribute('data-proof')==='24','receipt')
 await image('march')
 await tap(p,'[data-step="1"]');await sleep(760)
 check(await p.locator('.screen:not([inert])').getAttribute('data-proof')==='51','archive')
 await tap(p,'.screen:not([inert])');await sleep(180)
 check(await p.locator('.enlarged').isVisible(),'zoom')
 await p.keyboard.press('Escape');await sleep(190)
 check(!await p.locator('.enlarged').isVisible(),'return')
 await position(p,'.checks');await sleep(1280)
 await tap(p,'.command');await sleep(410)
 check(await p.locator('.replay').getAttribute('aria-pressed')==='true','lens')
 await image('lens')
 await position(p,'.outage');await sleep(1120)
 await tap(p,'.change-count');await sleep(1040)
 check((await p.locator('#release-count').textContent()).includes('1,628'),'count')
 await image('gate')
 const words=await p.evaluate(()=>document.querySelector('main').innerText.trim().split(/\s+/).length-3)
 check(words<=240,'active words '+words)
 await tap(p,'.dock a[href="#rooms"]');await sleep(250)
 const trips=[]
 for(const [i,id] of ['workshop','hazmat','chemistry'].entries()){
  const selector='a[data-door="'+id+'"]'
  await position(p,selector);await sleep(520)
  const start=await p.evaluate(()=>scrollY)
  await tap(p,selector)
  await p.waitForURL('**/lab/r3/'+id+'/',{timeout:12000})
  await sleep(1450)
  check(await p.evaluate(()=>document.body.dataset.experience===location.pathname.split('/').at(-2)),'room '+id)
  if(i===0)await tap(p,'.r3-back')
  else if(i===1)await p.keyboard.press('Escape')
  else await p.goBack()
  await p.waitForURL('**/lab/r5/lyra/'+v+'/**',{timeout:12000});await sleep(1490)
  const after=await p.evaluate(()=>({y:scrollY,door:document.activeElement?.dataset.door}))
  trips.push({id,start,...after})
  console.log(w,trips.at(-1))
  check(Math.abs(after.y-start)<=1&&after.door===id,'position '+id)
 }
 await position(p,'[data-door="workshop"]')
  await sleep(440)
  check(await p.locator('.dock').evaluate(d=>!d.inert),'dock returns above contact')
  await tap(p,'.dock a[href="#contact"]');await sleep(340)
 await image('contact')
 check(await p.locator('.dock').evaluate(d=>d.inert),'dock hidden during contact')
 check(!await p.locator('form').evaluate(f=>f.checkValidity()),'form validation')
 check(!errors.length,'console')
 console.log(w,home,words,errors)
 data.push({w,h,home,words,trips,errors})
 await c.close()
}
}finally{await b.close()}
writeFileSync(file+'/webkit-'+mode+'.json',JSON.stringify(data,null,2)+'\n')
