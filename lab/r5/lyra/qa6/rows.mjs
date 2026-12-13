import {start,open,context,dir} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',name='rows',active]=process.argv.slice(2)
const b=await start()
const folder=dir(v)
const {p,c,errors}=await context(b,390,844,{reducedMotion:'reduce'})
const data=[]
try {
  await open(p,v)
  await p.waitForTimeout(210)
  if(active)await p.locator('[data-rate="51"]').click()
  for(const width of [360,375,390,400,420,450,470,500,535,560,600,667,700,735,780,820,844,890,900,901,930,980,1024,1110,1250,1366,1536,1920]) {
    for(const height of [360,390,420,500,565,566,600,620,640,690,691,720,740,760,761,780,820,844,880,900,930,940,1024,1180,1368]) {
      if(height>width*2.23||height<width*.43||height<565&&width<535||height<605&&height>=565&&width<635)continue
      await p.setViewportSize({width,height})
      data.push(await p.evaluate(()=>{
       const box=s=>document.querySelector(s).getBoundingClientRect()
       const hero=['.role','.lede','.meter figcaption','.hint','.dial']
       if(document.querySelector('.receipt:not([hidden])'))hero.push('.receipt')
       const limit=box('.dock').top
       const low=hero.reduce((prev,key)=>box(key).bottom>box(prev).bottom?key:prev)
       const lowest=box(low)
       const gap=Math.round(limit-lowest.bottom),overflow=document.documentElement.scrollWidth-innerWidth
       return [innerWidth,innerHeight,low,gap,overflow,Math.round(box('.poster').height-innerHeight),Math.round(limit-box('.hint').bottom)]
     }))
    }
  }
}finally{await c.close();await b.close()}
const problems=data.filter(d=>d[3]<14||d[4])
console.log(data.length,'checked,',problems.length,'tight. Lowest gap',Math.min(...data.map(d=>d[3])),'to hint',Math.min(...data.map(d=>d[6])),'errors',errors.length)
console.log(problems.slice(0,18))
const minimumGap=Math.min(...data.map(d=>d[3]))
writeFileSync(folder+'/'+name+'.json',JSON.stringify({tested:data.length,minimumGap,problems,errors},null,2)+'\n')
if (errors.length||problems.length) process.exitCode=1
