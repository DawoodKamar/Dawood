import {start,open,context,dir} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',mode='normal']=process.argv.slice(2)
const folder=dir(v)
const b=await start()
const {p,c,errors}=await context(b,390,844,{reducedMotion:mode==='reduced'?'reduce':'no-preference'})
await open(p,v)
await p.waitForTimeout(1050)
const data=[]
for(const [width,height] of [
 [360,640],[360,780],[365,740],[375,667],[375,812],[380,770],[385,844],[386,780],[390,844],[393,852],[400,860],[402,874],[412,915],[414,896],[420,910],[428,926],[430,932],[444,900],[480,830],[500,844],[540,720],[640,840],[667,375],[710,900],[744,1133],[768,1024],[785,628],[790,860],[791,860],[800,910],[820,1180],[844,390],[890,884],[912,1368],[960,900],[980,684],[1024,768],[1050,744],[1051,810],[1152,720],[1240,750],[1280,720],[1280,800],[1366,768],[1400,820],[1440,900],[1536,864],[1680,945],[1728,1117],[1920,1080] ]){
 await p.setViewportSize({width,height})
 const read=await p.evaluate(async()=>{
  await document.fonts.ready
  const main=document.querySelector('main'),els=[...document.querySelectorAll('main *,header *,nav *,footer *')]
  const texts=[],targets=[],overflow=[]
  let smallest=999
  for(const el of els){
    if(el.closest('svg,[aria-hidden="true"],[inert],[hidden],dialog:not([open]),.sr'))continue
    const style=getComputedStyle(el)
    const b=el.getBoundingClientRect()
    if(!b.width||!b.height||style.visibility==='hidden'||style.display==='none')continue
    if([...el.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())){
      const size=parseFloat(style.fontSize)
      smallest=Math.min(smallest,size)
      if(size<13)texts.push([el.className,el.textContent.trim().slice(0,45),size])
      if(b.left<-.5||b.right>innerWidth+.5)overflow.push([el.className,b.left,b.right])
    }
    if(el.matches('a,button,input,textarea,[role=button],[role=slider]')&& (b.width<43.99||b.height<43.99))targets.push([el.className||el.textContent.slice(0,20),Math.round(b.width),Math.round(b.height)])
  }
  const bbox=s=>document.querySelector(s)?.getBoundingClientRect()
  return {width:innerWidth,height:innerHeight,words:main.innerText.trim().split(/\s+/).length-3,smallest,badText:texts,badControls:targets,
     hint:Math.round((bbox('.hint')?.bottom||0)),dock:Math.round(bbox('.dock')?.top||0), dial:Math.round(bbox('.dial')?.bottom||0),
     overflowX:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth,overflow,
     active:document.getAnimations().filter(a=>a.playState==='running').length}
 })
 data.push(read)
}
writeFileSync(folder+'/widths-'+mode+'.json',JSON.stringify(data,null,1)+'\n')
const unique=n=>[...new Set(n)]
console.log(data.length,'sizes. overflow:',data.filter(d=>d.overflowX!==0||d.overflow.length).map(d=>[d.width,d.overflowX,d.overflow]))
console.log('types',unique(data.map(d=>d.smallest)),'controls',unique(data.flatMap(d=>d.badControls.map(t=>t.join(':')))))
console.log('controls covered',data.filter(d=>d.dial>d.dock).map(d=>[d.width,d.height,d.dial,d.dock]))
console.log('words',unique(data.map(d=>d.words)),'max animations',Math.max(...data.map(d=>d.active)),'errors',errors.length)
if(errors.length||data.some(d=>d.overflowX||d.overflow.length||d.badText.length||d.badControls.length||d.dial>d.dock))process.exitCode=1
await c.close();await b.close()
