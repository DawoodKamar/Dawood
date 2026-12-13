import {pw} from './browser.mjs'
import { mkdirSync } from 'node:fs'
const [folder, ...files]=process.argv.slice(2)
const b=await pw.chromium.launch({args:['--enable-gpu','--use-gl=angle']})
mkdirSync(folder,{recursive:true})
for(const f of files){
 const [name, route, y='0', s='850']=f.split('|')
 for(const [w,h] of [[390,844],[1440,900]]){
   const context=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<500,isMobile:w<500})
   const page=await context.newPage()
   page.on('pageerror',err=>console.error(err))
   page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
   await page.goto('http://127.0.0.1:4321'+route,{waitUntil:'load',timeout:20000})
   await page.evaluate(()=>document.fonts.ready)
   for(let [i,yy] of y.split(',').entries()){
    await page.evaluate(y=>window.scrollTo(0,y),Number(yy))
    await page.waitForTimeout(Number(s))
    await page.screenshot({path:folder+'/'+name+'-'+w+(i?'-'+i:'')+'.png'})
   }
   console.log(name,w,await page.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,document.documentElement.scrollHeight,document.title]))
   await context.close()
 }
}
await b.close()
