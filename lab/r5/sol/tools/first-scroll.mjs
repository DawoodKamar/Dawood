// First action of a new visitor, without a warm-up gesture on the fan.
// Try it once during the fan opening and again after the demo has settled.
import {pw,base,goto,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v5',rounds='2']=process.argv.slice(2)
const out=folder((v==='v4'?'v5':v)+'/measure')
const browser=await pw.chromium.launch()
const samples=[],errors=[]
try{
 for(let lap=0;lap<+rounds;lap++){
  for(const delay of [135,1270]){
   const p=await browser.newPage({...pw.devices['iPhone 13'],viewport:{width:390,height:844}})
   const touch=await p.context().newCDPSession(p)
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
   p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
   await goto(p,base+'/lab/r5/sol/'+v+'/',delay)
   const start=await p.evaluate(()=>{
    const n=document.querySelector('.pile canvas')
    const t0=performance.now(),data=window.solTrace={frames:[],phases:[],last:0,gesture:0,width:n.width}
    const track=t=>{
     if(!window.solTrace)return
     if(data.last)data.frames.push([Math.round((t-data.last)*10)/10,Math.round(scrollY)])
     data.last=t
     requestAnimationFrame(track)
    }
    requestAnimationFrame(track)
    const layer=document.querySelector('.leaves')
    if(layer)new MutationObserver(()=>{
     const d=performance.now()
     data.phases.push({playing:layer.hasAttribute('data-playing'),ms:Math.round(d-t0),quiet:Math.round(d-data.gesture),width:n.width})
    }).observe(layer,{attributes:true,attributeFilter:['data-playing']})
    document.addEventListener('scroll',()=>data.gesture=performance.now(),{passive:true})
    return {at:Math.round(t0),width:n.width,quarter:document.querySelector('.quarters [aria-pressed="true"] span').textContent}
   })
   const move=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:208,y,id:1}]})
   await move('touchStart',682)
   const began=performance.now()
   for(let i=1;i<=26;i++){
    const d=began+i*22-performance.now()
    if(d>0)await p.waitForTimeout(d)
    await move('touchMove',682-i*23.5)
   }
   await p.waitForTimeout(165);await move('touchEnd',71)
   await p.waitForTimeout(610)
   const reading=await p.evaluate(()=>{
    const the=window.solTrace
    window.solTrace=null
    const ms=the.frames.map(([d])=>d).sort((a,b)=>a-b)
    const canvas=document.querySelector('.pile canvas')
    return {p95:ms[Math.floor(ms.length*.95)],max:ms.at(-1),over34:the.frames.filter(([dt])=>dt>34),n:ms.length,
      y:Math.round(scrollY),width:canvas.width,phases:the.phases,quarter:document.querySelector('.quarters [aria-pressed="true"] span').textContent,
      img:document.querySelector('.rest img')?.currentSrc?.split('/').pop()}
   })
   const sample={v,lap,delay,start,...reading}
   samples.push(sample)
   if(v!=='v4'&&(reading.img!=='pile-51.webp'||reading.quarter!=='5.1%'||reading.width!==start.width||reading.y<500||
    reading.phases.some(phase=>!phase.playing&&phase.quiet<300)))errors.push([v,lap,delay])
   console.log(v,lap,delay,start.quarter,reading.quarter,reading.p95,reading.max,reading.y,start.width,reading.width,reading.phases)
   await p.close()
  }
 }
}finally{
 await browser.close()
 writeFileSync(out+v+'-first-scroll.json',JSON.stringify({samples,errors},null,2))
 console.log('Cases',samples.length,'errors',errors)
}
if(errors.length)process.exitCode=1
