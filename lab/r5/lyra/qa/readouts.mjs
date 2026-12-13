import {pw,start,context,open,position,tap,dir,sizes} from './browser.mjs'
import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
const [v='v5',engine='chromium']=process.argv.slice(2), folder=dir(v)
const b=engine==='webkit'?await pw.webkit.launch():await start(),results=[]
try{
for(const [w,h] of sizes){
 for(const reducedMotion of ['no-preference','reduce']){
  const mobile=engine==='webkit'&&w===390
  const {c,p,errors}=await context(b,w,h,{...(mobile?pw.devices['iPhone 13']:{}),reducedMotion})
  const pause=t=>p.waitForTimeout(t)
  const screen=async (sel,label)=>{
    const bezel=p.locator(sel)
    const shot=await bezel.screenshot({scale:'css'})
    const {data,info}=await sharp(shot).greyscale().raw().toBuffer({resolveWithObject:true})
    const components=[]
    for(let i=0;i<label.length;i++){
      const unit=[]
      for(let x=Math.floor(info.width*i/label.length);x<info.width*(i+1)/label.length;x++)
       for(let y=Math.floor(info.height*.12);y<info.height*.88;y++)
        unit.push(data[y*info.width+x])
      unit.sort((a,b)=>a-b)
      components.push({dark:unit[Math.floor(unit.length*.13)],light:unit[Math.floor(unit.length*.96)]})
    }
    if(components.some(ch=>ch.light<164||ch.light-ch.dark<120)){console.error('FAIL',w,label,components);process.exitCode=1}
    return {label,components}
  }
  await open(p,v)
  await pause(1160)
  await position(p,'.outage')
  await pause(1240)
  const before=await screen('.front-view .bezel','217')
  if(reducedMotion==='no-preference')await p.screenshot({path:folder+'/'+engine+'-count-217-'+w+'.png',scale:'css'})
  await tap(p,'.change-count');await pause(930)
  const after=await screen('.front-view .bezel','1628')
  if(reducedMotion==='no-preference')await p.screenshot({path:folder+'/'+engine+'-count-1628-'+w+'.png',scale:'css'})
  results.push({w,h,reducedMotion,before,after,errors})
  console.log(w,reducedMotion,before.components.map(o=>o.light),after.components.map(o=>o.light),errors)
  if(errors.length)process.exitCode=1
  await c.close()
 }
}
}finally{await b.close()}
writeFileSync(folder+'/readouts-'+engine+'.json',JSON.stringify(results,null,2)+'\n')
