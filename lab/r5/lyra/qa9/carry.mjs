import {pw,open,dir,context,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9']=process.argv.slice(2)
const b=await pw.chromium.launch(), report=[]
try{
 const {p,c,errors}=await context(b,390,844,{...pw.devices['iPhone 13'],deviceScaleFactor:3})
 await p.addInitScript(()=>{
  const taps=window.taps=[]
  for(const name of ['pointerdown','pointermove','pointerup'])addEventListener(name,e=>{
    if(!(e.target instanceof Element)||!e.target.closest('.meter'))return
    taps.push([name,Math.round(e.timeStamp),Math.round(e.clientX),Math.round(e.clientY)])
  },true)
 })
 await open(p,v);await p.waitForTimeout(1070)
 const devtools=await c.newCDPSession(p)
 const box=await p.locator('.dial').boundingBox()
 const x=box.x+box.width*.862,y=box.y+box.height*.39
 for(const [travel,speed,pause,goal] of [[40,.21,145,51],[72,.29,145,24],[161,.85,32,6],[161,.85,95,6],[161,.85,115,6],[161,.85,135,24],[161,.85,190,24]]){
   await tap(p,'[data-rate="51"]');await p.waitForTimeout(365)
   const from=await p.evaluate(()=>{window.taps.length=0;return Date.now()})
   const touch=async(type,dx,stamp)=>devtools.send('Input.dispatchTouchEvent',{type,timestamp:(from+stamp)/1000,touchPoints:type==='touchEnd'?[]:[{id:1,x:x-dx,y,force:.66,radiusX:3,radiusY:3}]})
   const duration=Math.round(travel/speed), steps=Math.round(duration/18)
   await touch('touchStart',0,0)
   for(let n=1;n<=steps;n++){
     await p.waitForTimeout(5)
     await touch('touchMove',travel*n/steps,Math.round(duration*n/steps))
   }
   await p.waitForTimeout(pause)
   await touch('touchEnd',travel,duration+pause)
   await p.waitForTimeout(420)
   const result=await p.evaluate(()=>({taps,reading:Number(document.querySelector('[data-rate][aria-pressed=true]').dataset.rate),lean:document.querySelector('.lift').style.getPropertyValue('--lean')}))
   const at=result.taps.at(-1)?.[1]-result.taps.at(-2)?.[1]
   const record={travel,speed,pause,at,goal,...result}
   report.push(record)
   console.log(travel,speed,pause,'actual pause',at,'expected',goal,'measured',record.reading,'lean',record.lean)
   if(Math.abs(at-pause)>2||record.reading!==goal||parseFloat(record.lean)!==0){console.log('FAIL',result.taps.slice(-4));process.exitCode=1}
 }
 await devtools.detach()
 if(errors.length){console.log('FAIL',errors);process.exitCode=1}
 await c.close()
}finally{await b.close()}
writeFileSync(dir('v9')+'/carry-'+v+'.json',JSON.stringify(report,null,1)+'\n')
