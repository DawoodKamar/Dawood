import {start,context,open,dir,sizes} from './browser.mjs'
import sharp from 'sharp'
const [v='v3']=process.argv.slice(2)
const b=await start()
for(const [w,h] of sizes){
 const {p,c}=await context(b,w,h,{deviceScaleFactor:2})
 await open(p,v)
 await p.waitForTimeout(1370)
 const pic=await p.screenshot()
 const crop=async(box,name)=>{
    await sharp(pic).extract(box).webp({quality:96}).toFile(dir(v)+'/'+name+'-'+w+'.webp')
 }
 if(w<400)await crop({left:160,top:182,width:450,height:388},'hook')
 else await crop({left:975,top:284,width:605,height:465},'hook')
 await c.close()
}
await b.close()
