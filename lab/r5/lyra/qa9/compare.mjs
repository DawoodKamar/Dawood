import {pw,context,open,tap,position,dir,sizes} from '../qa/browser.mjs'
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
const folder=dir('v9')
const browser=await pw.chromium.launch({args:['--use-gl=angle','--enable-gpu']})
const results=[]
try{
 for(const v of ['v8','v9']){
  for(const [w,h] of sizes){
    const {p,c,errors}=await context(browser,w,h)
    p.setDefaultTimeout(6800)
    const pause=ms=>p.waitForTimeout(ms)
    const save=async name=>{
      const photo=await p.screenshot({scale:'css'})
      if(v==='v9'&&name==='hero')writeFileSync(folder+'/first-'+w+'.png',photo)
      await sharp(photo).webp({quality:90}).toFile(folder+'/'+v+'-'+name+'-'+w+'.webp')
    }
    await open(p,v);await pause(1350);await save('hero')
    const metrics=await p.evaluate(()=>{
      const box=q=>document.querySelector(q).getBoundingClientRect()
      const role=box('.role'),dock=box('.dock'),hint=box('.hint')
      return {role:Math.round(role.y),size:parseFloat(getComputedStyle(document.querySelector('.role')).fontSize),hint:Math.round(hint.y),scale:Math.round(box('.scale').y),gap:Math.round(dock.top-Math.max(role.bottom,box('.lede').bottom,box('.dial').bottom,hint.bottom)),roleText:document.querySelector('.role').textContent.trim().replace(/\s+/g,' ')}
    })
    await tap(p,'.dock a[href="#work"]');await pause(1670);await save('proof')
    await p.evaluate(()=>scrollTo(0,0));await pause(250)
    await tap(p,'[data-rate="24"]');await pause(500);await tap(p,'.receipt');await pause(550)
    await save('march')
    const capture=await p.locator('.screen:not([inert])').boundingBox()
    await p.evaluate(()=>scrollTo(0,1900));await pause(970)
    await save('1900')
    const overlap=await p.evaluate(()=>{
      const box=q=>document.querySelector(q).getBoundingClientRect()
      const a=box('.command'), b=box('.dock')
      return {keyTop:Math.round(a.top),dockTop:Math.round(b.top),intersection:a.top<b.bottom&&a.bottom>b.top&&a.right>b.left&&a.left<b.right}
    })
    await position(p,'.launch');await pause(1110);await save('launch')
    await tap(p,'.dock a[href="#contact"]');await pause(720);await save('contact')
    await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await pause(380)
    await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await pause(120)
    await save('footer')
    const result={v,w,h,metrics,capture,overlap,errors}
    console.log(JSON.stringify(result));results.push(result)
    if(v==='v9'&&(errors.length||overlap.intersection||capture.width<w-1||metrics.gap<14||metrics.roleText!=='Website & Product-Led Growth Lead at Squirro'))process.exitCode=1
    await c.close()
  }
 }
}finally{await browser.close()}
writeFileSync(folder+'/comparison.json',JSON.stringify(results,null,1)+'\n')
