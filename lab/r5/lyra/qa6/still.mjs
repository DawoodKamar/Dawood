import {start,open,context,dir} from '../qa/browser.mjs'
import sharp from 'sharp'
const [v='v8',note='drag']=process.argv.slice(2)
const b=await start(),base=dir(v)
try{
 const {c,p,errors}=await context(b,390,844)
 await open(p,v);await p.waitForTimeout(1100)
 const dev=await c.newCDPSession(p), x=300,y=340
 const send=(type,x)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:2}]})
 const scale=await p.locator('.scale').boundingBox()
 await send('touchStart',x)
 for (let [i,n] of [1.47, .51,.45].entries()){
  await send('touchMove',x-(2-n)*scale.width*.362)
  await p.waitForTimeout(500)
  await sharp(await p.screenshot({clip:{x:0,y:152,width:390,height:480}})).webp({quality:90}).toFile(base+'/'+note+'-'+i+'.webp')
 }
 await send('touchEnd')
 console.log(errors)
 await c.close()
}finally{await b.close()}
