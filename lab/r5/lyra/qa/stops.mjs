import {start,context,open,dir,tap,sizes} from './browser.mjs'
import sharp from 'sharp'
const [v='v4',label='pose',...ws]=process.argv.slice(2)
const folder=dir(v)
const b=await start()
try{
 for(const [w,h] of [[360,640],[390,844],[430,932],[820,1180],[1024,768],[1440,900]]){
  if(ws.length&&!ws.includes(String(w)))continue
  const {p,c,errors}=await context(b,w,h)
  await open(p,v)
  await p.waitForTimeout(1250)
  const f=w<=500?w:510,fh=Math.round(h*f/w)
  const images=[]
  for(const [i,count] of [6,24,51].entries()){
   await tap(p,'[data-rate="'+count+'"]')
   await p.waitForTimeout(510)
   const shot=await p.screenshot()
   images.push({input:await sharp(shot).resize(f,fh).png().toBuffer(),left:i*(f+5),top:0})
  }
  await sharp({create:{width:3*f+10,height:fh,channels:3,background:'#888'}}).composite(images).webp({quality:90}).toFile(folder+'/'+label+'-'+w+'.webp')
  console.log(w,errors)
  await c.close()
 }
}finally{await b.close()}
