import {pw,open,dir,context} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium',tag='guard']=process.argv.slice(2)
const b=await pw[engine].launch()
const report=[]
try{
 const {p,c,errors}=await context(b,390,844,{reducedMotion:'reduce'})
 await open(p,v);await p.waitForTimeout(420)
 await p.evaluate(()=>{
   let i=0
   for(const [x,y]of [[337,207],[432,190],[508,192],[513,245],[340,255]]){
     const marker=document.createElement('i')
     marker.dataset.marker=++i
     marker.style.cssText='display:block;position:absolute;left:'+x/10.24+'%;top:'+y/10.24+'%;width:.1px;height:.1px;inset-inline-end:auto'
     document.querySelector('.lift').append(marker)
   }
 })
 const sizes=[[360,640],[360,740],[375,667],[375,812],[380,725],[390,690],[390,691],[390,740],[390,741],[390,760],[390,800],[390,805],[390,806],[390,820],[390,830],[390,831],[390,844],[393,852],[400,720],[412,760],[420,820],[430,780],[430,820],[430,860],[430,932],[450,900],[540,720],[600,720],[667,600],[740,780],[768,1024],[820,1180],[900,1200],[912,1368]]
 for(const [w,h] of sizes){
  await p.setViewportSize({width:w,height:h})
  for(const [top,bottom]of [[0,0],...[...(h>=670?[[0,34]]:[]),...(h>=800?[[47,34]]:[])]]){
   const data=await p.evaluate(([top,bottom])=>{
     const root=document.documentElement, $=s=>document.querySelector(s)
     root.style.setProperty('--safe-top',top+'px')
     root.style.setProperty('--safe-bottom',bottom+'px')
     const rect=s=>$(s).getBoundingClientRect()
     const lift=$('.lift'),role=rect('.role'), highest=rect('.signature').top
     const gap=Math.round(rect('.dock').top-rect('.lede').bottom)
     let closest=600
     for(const [value,lean] of [[0,0],[1,0],[1,6.3]]){
       lift.style.setProperty('--sweep',value)
       lift.style.setProperty('--lean',lean+'deg')
       for(const el of document.querySelectorAll('[data-marker]')){
         const pos=el.getBoundingClientRect()
         if(pos.x<role.right+3)closest=Math.min(closest,Math.round(pos.y-role.bottom))
       }
     }
     return {gap,topGap:Math.round(highest-top),cap:closest,scroll:Math.round(rect('.poster').bottom-innerHeight),width:innerWidth,height:innerHeight,top,bottom}
   },[top,bottom])
   report.push(data)
  }
 }
 await c.close()
 const fails=report.filter(x=>x.gap<14||x.cap<5||x.topGap<2)
 console.log('size and safe area combinations',report.length,'issues',fails.length,'min',...['gap','cap','topGap'].map(k=>k+' '+Math.min(...report.map(x=>x[k]))),errors)
 for(const x of fails.slice(0,8))console.log(x.width+'x'+x.height,x.top,x.bottom,'nav',x.gap,'top',x.topGap,'red cap',x.cap)
 if(fails.length||errors.length)process.exitCode=1
 writeFileSync(dir('v9')+'/'+tag+'-'+engine+'.json',JSON.stringify(report,null,1)+'\n')
}finally{await b.close()}
