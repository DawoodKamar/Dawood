// Sample aspect ratios independently of the contiguous width sweep.
import {open,goto,base,sizes,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const b=await open(),out=folder('v7')
const p=await b.newPage(sizes(390,844,{javaScriptEnabled:false,reducedMotion:'reduce'}))
await goto(p,base+'/lab/r5/sol/v7/',100)
const test=async(w,h)=>{
  await p.setViewportSize({width:w,height:h})
  return await p.evaluate(()=>{
    const r=sel=>document.querySelector(sel).getBoundingClientRect()
    const dock=r('.dock'),q=r('.quarters'),cover=r('.poster'),pile=r('.pile')
    const gap=dock.top<pile.top?r('.masthead').top-dock.bottom:dock.top-q.bottom
    const hit=Math.min(q.right,dock.right)-Math.max(q.left,dock.left)>0
    return {w:innerWidth,h:innerHeight,extra:Math.round(cover.height-innerHeight),gap:Math.round(gap*10)/10,hit,off:document.documentElement.scrollWidth>innerWidth,fan:Math.round(pile.height)}
  })
}
const values=[]
for(const w of [360,375,390,412,430,454,480,512,539,549,550,551,559,568,600,629,630,667,719,720,740,768,810,820,844,932,960,1024,1050,1160,1161,1280,1366,1440,1600,1920]){
  const hs=[320,360,390,420,460,500,540,570,580,600,620,640,660,661,690,707,720,745,746,750,780,800,844,900,920,980,1080,1366,Math.floor(w/1.1),Math.ceil(w/1.1)]
  for(const h of Array.from(new Set(hs)).sort((a,b)=>a-b)){
    if(h<Math.max(320,w*.35)||h>w*2.5)continue
    values.push(await test(w,h))
  }
}
const failures=values.filter(a=>a.hit&&a.gap<5||a.off)
const summary={sizes:values.length,minimum:Math.min(...values.filter(x=>x.hit).map(x=>x.gap)),failures,values}
const bins={}
for(const item of failures)(bins[item.w]??=[]).push(item.h)
console.log('Windows',summary.sizes,'failures',failures.length,'shortest',summary.minimum,JSON.stringify(bins))
writeFileSync(out+(process.argv[2]||'clearance')+'.json',JSON.stringify(summary,null,2))
await b.close()
