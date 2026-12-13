import {start,open,context,dir,tap,position,sizes} from './browser.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const [v='v5']=process.argv.slice(2),folder=dir(v)
const b=await start(), report=[]
try{
 for(const [w,h] of sizes){
  const {p,c,errors}=await context(b,w,h,{reducedMotion:'reduce'})
  const check=(ok,label)=>{if(!ok){console.error('FAIL',w,label);process.exitCode=1}}
  const pause=n=>p.waitForTimeout(n)
  await open(p,v)
  await pause(320)
  const urls=await p.locator('main a[href^="https:"]').evaluateAll(as=>[...new Set(as.map(a=>a.getAttribute('href')))])
  const brief=readFileSync('lab/BRIEF.md','utf8')
  for(const url of urls)check(brief.includes(url),'source '+url)
  const sections=await p.locator('a[href^="#"]').evaluateAll(as=>as.map(a=>[a.getAttribute('href'),!!document.getElementById(a.hash.slice(1))]))
  check(sections.every(r=>r[1]),'anchors')
  const metadata=await p.evaluate(()=>({title:document.title,canonical:document.querySelector('[rel=canonical]').href,og:document.querySelector('[property="og:image"]').content,form:document.querySelector('form').getAttribute('netlify-honeypot')}))
  check(metadata.title==='Dawood Kamar | Website & Product-Led Growth Lead at Squirro'&&metadata.form==='bot-field','metadata')
  const words=()=>p.evaluate(()=>document.querySelector('main').innerText.trim().split(/\s+/).length-3)
  const baseline=await words()
  await position(p,'.archive')
  for(let i=0;i<3;i++){await tap(p,'[data-step="1"]');await pause(60)}
  check((await p.locator('.screen:not([inert])').getAttribute('data-view'))==='3','September')
  await position(p,'.checks')
  await pause(240)
  await tap(p,'.command')
  await position(p,'.outage')
  await pause(210)
  await tap(p,'.change-count')
  const maximum=await words()
  check(maximum<=240,'word limit '+maximum)
  const visited=[]
  for(const route of ['/lab/r3/cv/','/lab/r3/thoughts/']){
    const a='a[href="'+route+'"]'
    check(await p.locator(a).isVisible(),'visible '+route)
    await tap(p,a)
    await p.waitForURL('**'+route)
    await pause(550)
    visited.push([new URL(p.url()).pathname,await p.title()])
    check(await p.locator('main').count()===1,'destination '+route)
    await p.goBack()
    await p.waitForURL('**/lab/r5/lyra/'+v+'/**')
    await pause(610)
    check(await p.locator('body').getAttribute('data-page')==='lyra-'+v,'returned '+route)
  }
  check(!errors.length,'console')
  report.push({w,h,metadata,urls,sections,baseline,maximum,visited,errors})
  console.log(w,urls,baseline,maximum,visited,errors)
  await c.close()
 }
}finally{await b.close()}
writeFileSync(folder+'/links.json',JSON.stringify(report,null,2)+'\n')
