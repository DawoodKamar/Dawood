import {start,dir,sizes,context,open,tap,drag,position} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const [v='v1',kind='motion',...widths]=process.argv.slice(2)
const folder=dir(v)+'/motion'
mkdirSync(folder,{recursive:true})
const browser=await start()
for (const [w,h] of sizes) {
 if(widths.length&&!widths.includes(String(w)))continue
 const {p,c,errors}=await context(browser,w,h,{recordVideo:{dir:folder,size:{width:w,height:h}}})
 const recording=p.video(),path=folder+'/'+kind+'-'+w
 const sleep=ms=>p.waitForTimeout(ms)
 const pan=async(selector,duration,spot=.5)=>p.evaluate(async({selector,duration,spot})=>{
   const el=document.querySelector(selector)
   if(!el)return
   const b=el.getBoundingClientRect(), y0=scrollY
   const dist=Math.max(-y0,Math.min(b.top+b.height*spot-innerHeight*spot,document.documentElement.scrollHeight-innerHeight-y0))
   const start=performance.now()
   await new Promise(resolve=>{
    const step=t=>{
      const k=Math.max(0,Math.min((t-start)/duration,1))
      scrollTo(0,y0+dist*(k*k*(3-2*k)))
      if(k<1)requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
   })
 },{selector,duration,spot})
 try {
   await open(p,v)
   if(kind==='motion'){
     await sleep(1200)
     await drag(p,'.machine')
     await sleep(650)
     await tap(p,'[data-rate="24"]')
     await sleep(580)
     await tap(p,'[data-rate="51"]')
     await sleep(610)
     if(await p.locator('.hint span').count()){
       const r=await p.locator('.machine').boundingBox()
       const x=r.x+r.width*.56,y=r.y+r.height*.49
       if(w<=500){
         const pointer=await c.newCDPSession(p)
         await pointer.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:6}]})
         await sleep(1480)
         await pointer.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
         await pointer.detach()
       }else{
         await p.mouse.move(x,y)
         await p.mouse.down()
         await sleep(1480)
         await p.mouse.up()
       }
       await sleep(1320)
     }
     await pan('#work',850,0)
     await sleep(1290)
     await tap(p,'[data-stop="0"]')
     await sleep(680)
     await drag(p,'.dates',.1,.69,23,20)
     await sleep(850)
     await pan('.machinery',1060)
     await sleep(460)
     await pan('.launch',830)
     await sleep(1200)
     if(await p.locator('.command').count()){
       await tap(p,'.command')
       await sleep(840)
       await tap(p,'.command')
       await sleep(440)
       await drag(p,'.photograph',.24,.78,20,20)
       await sleep(360)
     }else{
       await tap(p,'.replay')
       await sleep(1090)
     }
     await pan('.outage',800)
     await sleep(240)
     if(await p.locator('.change-count').count()){
       await sleep(620)
       await tap(p,'.change-count')
       await sleep(1260)
       await tap(p,'.change-count')
       await sleep(550)
     }
     await pan('#rooms',950,.13)
     await sleep(280)
     await pan('[data-door=hazmat]',1000)
     await sleep(350)
     await pan('[data-door=chemistry]',810)
     await sleep(300)
     await pan('#contact',1100)
     await sleep(580)
     await pan('footer',610,1)
     await sleep(680)
   } else {
     for(const door of (kind==='doors'?['workshop','hazmat','chemistry']:['workshop'])){
       await position(p,'a[data-door='+door+']')
       await sleep(920)
       await tap(p,'a[data-door='+door+']')
       await p.waitForURL('**/lab/r3/'+door+'/')
       await sleep(1450)
       await tap(p,'.r3-back')
       await p.waitForURL('**/lab/r5/lyra/'+v+'/**')
       await sleep(1450)
     }
   }
 } catch(e){console.error(e);process.exitCode=1}
 await c.close()
 await recording.saveAs(path+'.webm')
 await recording.delete()
 console.log(path, errors.length)
 const ff=['-loglevel','error','-y','-i',path+'.webm','-vf','fps='+(kind==='motion'?2:5)+',scale='+(w<=500?'220':'365')+':-1,tile='+(w<=500?'6x3':'4x4')+':padding=4:color=white','-q:v','3',path+'-%02d.jpg']
 execFileSync('ffmpeg',ff)
}
await browser.close()
