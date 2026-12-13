import {start,open,context,dir,sizes,position,pw} from '../qa/browser.mjs'
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
const [v='v8',engine='chromium',name='shutter']=process.argv.slice(2)
const b=engine==='webkit'?await pw.webkit.launch():await start(), folder=dir(v),log=[]
try{
 for(const [w,h] of sizes){
  const {c,p,errors}=await context(b,w,h)
  await open(p,v);await p.waitForTimeout(1080)
  const frames=[0,106,200,310,405,467,554,656,820], images=[],props=[]
  const start=new Date()
  await p.clock.install({time:start})
  await p.clock.pauseAt(new Date(+start+500))
  await position(p,'.machinery')
  await p.waitForTimeout(330)
  const box=await p.locator('.machinery').boundingBox()
  const region={x:0,y:Math.max(0,Math.round(box.y)),width:w,height:Math.round(box.height)}
  const cols=w===390?5:3
  let frame=-45
  for(const [i,t] of frames.entries()){
   await p.clock.runFor(t-frame);frame=t
   const state=await p.evaluate(()=>{
      const plate=document.querySelector('.faceplate'),copy=document.querySelector('.machinery .shell')
      return [getComputedStyle(plate).backgroundSize,plate.style.transform,plate.style.opacity,getComputedStyle(copy).opacity,plate.hidden]
   })
   props.push([t,...state])
   const shot=await p.screenshot({clip:region})
   const input=await sharp(shot).resize(w===390?223:374).png().toBuffer()
   const {width,height}=await sharp(input).metadata()
   images.push({input,top:Math.floor(i/cols)*(height+3),left:(i%cols)*(width+3),width,height})
  }
  const rows=Math.ceil(images.length/cols)
  await sharp({create:{width:cols*(images[0].width+3),height:rows*(images[0].height+3),channels:3,background:'#bbb'}}).composite(images.map(({input,top,left})=>({input,top,left}))).webp({quality:90}).toFile(folder+'/'+name+'-'+engine+'-'+w+'.webp')
  console.log(w,props[3],props.at(-1),errors)
  if(!props[3][2].startsWith('scale(')||props.at(-1)[4]!=='1'||!props.at(-1)[5]||errors.length)process.exitCode=1
  log.push({w,h,props,errors})
  await c.close()
 }
} finally {await b.close()}
writeFileSync(folder+'/'+name+'-'+engine+'.json',JSON.stringify(log,null,1)+'\n')
