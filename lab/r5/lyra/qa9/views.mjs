import {pw,context,open,dir,position,tap} from '../qa/browser.mjs'
import sharp from 'sharp'
const [tag='check',engine='chromium',list='hero,archive',...screens]=process.argv.slice(2)
const res=dir('v9')
const b=await pw[engine].launch()
const modes=list.split(',')
try{
 for(const size of screens.length?screens:['390x844','1440x900']){
  const [w,h]=size.split('x').map(Number)
  const {p,c,errors}=await context(b,w,h,{reducedMotion:'reduce'})
  await open(p,'v9')
  if(process.env.LYRA_TRY)await p.addStyleTag({path:process.env.LYRA_TRY})
  await p.waitForTimeout(380)
  const shot=async key=>sharp(await p.screenshot({scale:'css'})).webp({quality:91}).toFile(res+'/'+tag+'-'+key+'-'+size+'.webp')
  const scroll=async (str,ratio)=>{await position(p,str,ratio);await p.waitForTimeout(180)}
  for(const role of modes){
    if(role==='hero'||role==='top'){
      await shot('home')
      if(role==='hero')for(const n of [6,24,51]){
        await tap(p,'[data-rate="'+n+'"]');await p.waitForTimeout(80);await shot('rate'+n)
      }
    }else if(role==='archive'){
      for(const i of [0,1,2,3,4]){
       await scroll('#work',0)
       await p.locator('[data-stop="'+i+'"]').evaluate(el=>el.click())
       await p.waitForTimeout(145);await shot('plate'+i)
      }
    }else if(!isNaN(Number(role))){
      await p.evaluate(y=>scrollTo(0,y),Number(role));await p.waitForTimeout(180);await shot(role)
    }else{
      await scroll(role,role.startsWith('#')?0:.5)
      await shot(role.replace(/[^a-z0-9]/gi,''))
    }
  }
  const metrics=await p.evaluate(()=>Object.fromEntries(['.poster','.work','.machinery','.launch','.outage','.path','.door-row','.contact','.foot','.dock'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[Math.round(r.y+scrollY),Math.round(r.height)]]})))
  console.log(size,JSON.stringify(metrics),errors)
  if(errors.length)process.exitCode=1
  await c.close()
 }
}finally{await b.close()}
