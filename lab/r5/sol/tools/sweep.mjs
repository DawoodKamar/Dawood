import {open,sizes,base,goto,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const v=process.argv[2]||'v4'
const out=folder(v)
const first=360,last=1920
const b=await open()
const p=await b.newPage(sizes(first,740,{reducedMotion:'reduce',javaScriptEnabled:false}))
p.setDefaultTimeout(20000)
await goto(p,base+'/lab/r5/sol/'+v+'/',90)
const problems=[]
let gap=Infinity,tiny=Infinity,maxOver=0,minTarget=Infinity
const check=async(w,h)=>{
 await p.setViewportSize({width:w,height:h})
 const t=await p.evaluate(()=>{
   const q=s=>document.querySelector(s)
   const r=s=>q(s).getBoundingClientRect()
   const text=[...document.querySelectorAll('main h2, main p, main button span, main time, main .tab strong, .door .tab>span:first-child, .stamp figcaption, .cap, .foot a, .line label, .dock a')].filter(n=>n.offsetWidth && n.offsetHeight && !n.closest('[hidden]'))
   const tiny=Math.min(...text.map(n=>parseFloat(getComputedStyle(n).fontSize)))
   const target=[...document.querySelectorAll('a,button,input,textarea')].filter(n=>n.offsetWidth&&n.offsetHeight&&!n.closest('[hidden]'))
   const minTarget=Math.min(...target.map(n=>Math.min(n.offsetWidth,n.offsetHeight)))
   const outside=text.filter(n=>{const a=n.getBoundingClientRect();return a.left< -1||a.right>innerWidth+1||n.scrollWidth>n.clientWidth+3&&getComputedStyle(n).display==='block'}).map(n=>[n.className,n.innerText.slice(0,20)])
   const empty=r('.dock').top-r('.scale').bottom
   return {w:innerWidth,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,empty,tiny,outside,minTarget}
 })
 if(t.w!==w||t.overflow>0||t.empty<5||t.tiny<13||t.minTarget<44||t.outside.length>0)problems.push([w,h,t])
 tiny=Math.min(tiny,t.tiny);gap=Math.min(gap,t.empty);maxOver=Math.max(maxOver,t.overflow);minTarget=Math.min(minTarget,t.minTarget)
}
for(let w=first;w<=last;w++)await check(w,w<551?Math.min(960,Math.floor(w*1.98)):w<820?980:w<1050?820:w<1340?768:w<1690?900:1080)
const extra=[[360,640],[375,667],[390,844],[393,852],[430,932],[630,375],[667,375],[700,380],[740,360],[780,360],[812,375],[844,390],[852,393],[915,412],[932,430],[1024,600],[1102,655],[1198,660],[1200,664],[1280,720],[1440,720],[1600,760],[1920,800],[1920,1200]]
for(const [w,h] of extra)await check(w,h)
const report={first,last,total:last-first+1+extra.length,maxOver,minTarget,tiny,gap,problems}
writeFileSync(out+'sweep.json',JSON.stringify(report,null,2))
console.log({...report,problems:problems.length},problems.slice(0,4))
await b.close()
if(problems.length)process.exitCode=1
