import {pw,open,context,dir} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium']=process.argv.slice(2)
const b=await pw[engine].launch()
const data=[]
try{
 const {p,c,errors}=await context(b,390,844,{reducedMotion:'reduce'})
 await open(p,v)
 await p.waitForTimeout(430)
 if(process.env.LYRA_TRY)await p.addStyleTag({path:process.env.LYRA_TRY})
 const widths=[[360,620],[360,640],[360,740],[375,667],[375,812],[390,660],[390,720],[390,740],[390,844],[393,852],[400,720],[412,732],[414,896],[428,926],[430,780],[430,932],[450,900],[540,720],[610,800],[720,1024],[768,1024],[790,860],[791,860],[800,720],[820,915],[820,1180],[890,760],[900,740],[945,720],[980,810],[1024,768],[1100,685],[1180,820],[1280,720],[1280,800],[1366,768],[1440,900],[1440,810],[1536,864],[1600,900],[1680,900],[1680,1050],[1920,900],[1920,1080],[2560,1080],[2560,1440]]
 for(const [w,h] of widths){
  await p.setViewportSize({width:w,height:h})
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  for(const bottom of (w<791&&h>660?[0,34]:[0])){
   const metrics=await p.evaluate(bottom=>{
     document.documentElement.style.setProperty('--safe-bottom',bottom+'px')
     const box=s=>document.querySelector(s).getBoundingClientRect()
     const y=box('#work').top
     const dock=box('.dock').top
     const stop=[...document.querySelectorAll('[data-stop]')].map(el=>el.getBoundingClientRect())
     const clearance=Math.round(dock-Math.max(...stop.map(r=>r.bottom))+y)
     const plate=Math.round(box('.window').height)
     return {clearance,plate,start:Math.round(box('.window').top-y),arc:Math.round(box('.dates').height),dock:Math.round(dock)}
   },bottom)
   data.push({w,h,bottom,...metrics})
  }
 }
 await c.close()
 const tooTight=data.filter(item=>item.clearance<8)
 console.log('cases',data.length,'too tight',tooTight.length,'errors',errors)
 for(const t of tooTight)console.log(t.w+'x'+t.h,'safe',t.bottom,'gap',t.clearance,'plate',t.plate,'start',t.start,'dial',t.arc)
 if(tooTight.length||errors.length)process.exitCode=1
 writeFileSync(dir('v9')+'/clearance-'+engine+'.json',JSON.stringify(data,null,1)+'\n')
}finally{await b.close()}
