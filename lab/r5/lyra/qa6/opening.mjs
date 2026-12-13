import {pw,start,context,open,dir,sizes,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',engine='chromium']=process.argv.slice(2)
const browser=engine==='webkit'?await pw.webkit.launch():await start()
const rows=[],folder=dir(v)
try{
 for(const [w,h] of sizes){
   const {p,c,errors}=await context(browser,w,h,{...(w===390&&engine==='webkit'?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h}})
   await open(p,v);await p.waitForTimeout(1375)
   const get=async name=>p.screenshot({path:folder+'/'+(engine==='webkit'?'webkit-':'')+name+'-'+w+'.png',scale:'css'})
   await get('first')
   const details=await p.evaluate(()=>{
    const find=s=>document.querySelector(s)
    const text=el=>getComputedStyle(el).fontSize
    const elements=['.lede','.role','.work-copy p','.machinery p','.launch p','.outage-heading p:last-child','.path p','.disclosure']
    return {width:innerWidth,height:innerHeight,fonts:Object.fromEntries(elements.map(sel=>[sel,text(find(sel))])),tinyLinks:[...document.querySelectorAll('a:not([hidden])')].filter(a=>a.getBoundingClientRect().height>0&&a.getBoundingClientRect().height<44).map(a=>a.textContent),tightest:Math.min(...elements.map(s=>parseFloat(text(find(s))))),overflow:document.documentElement.scrollWidth-innerWidth}
   })
   if(details.tightest<16||details.overflow||details.tinyLinks.length)process.exitCode=1
   for (const n of [6,24,51]){
    await tap(p,'[data-rate="'+n+'"]');await p.waitForTimeout(485)
    if(await p.locator('[data-selected]').textContent()!==String(n))process.exitCode=1
    await get('rate-'+n)
   }
   rows.push({w,h,details,errors})
   console.log(w,details.tightest,details.tinyLinks,errors)
   if(errors.length)process.exitCode=1
   await c.close()
 }
}finally{await browser.close()}
writeFileSync(folder+'/'+engine+'-opening.json',JSON.stringify(rows,null,1)+'\n')
