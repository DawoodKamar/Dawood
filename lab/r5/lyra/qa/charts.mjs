import {start,context,open,dir} from './browser.mjs'
import sharp from 'sharp'
const [v='v3',label='screen']=process.argv.slice(2)
const folder=dir(v)
const b=await start()
const sets=[['phone',[[360,640],[375,812],[390,735],[428,926],[480,880]],284,615,5],
  ['wide',[[600,740],[768,1024],[820,1180],[912,1368],[1024,768],[1280,720]],365,450,3],
  ['desk',[[667,375],[844,390],[1280,800],[1440,900],[1728,1117],[1920,1080]],485,305,3]]
for(const [name,sizes,width,height,cols] of sets){
  const images=[]
  const {c,p,errors}=await context(b,sizes[0][0],sizes[0][1],{reducedMotion:'reduce',isMobile:name!=='desk',hasTouch:name!=='desk'})
  await open(p,v);await p.waitForTimeout(470)
  for(let i=0;i<sizes.length;i++){
    const [w,h]=sizes[i]
    await p.setViewportSize({width:w,height:h})
    await p.waitForTimeout(240)
    const shot=await p.screenshot()
    images.push({input:await sharp(shot).resize(width,height,{fit:'contain',background:'#84868f'}).png().toBuffer(),top:Math.floor(i/cols)*(height+6),left:(i%cols)*(width+6)})
  }
  await c.close()
  await sharp({create:{width:cols*(width+6)-6,height:Math.ceil(sizes.length/cols)*(height+6)-6,channels:3,background:'#84868f'}}).composite(images).webp({quality:92}).toFile(folder+'/'+label+'-'+name+'.webp')
  if(errors.length)console.log(errors)
}
await b.close()
