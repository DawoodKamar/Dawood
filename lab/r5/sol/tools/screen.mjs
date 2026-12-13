import {open, goto, folder, sizes, base} from './browser.mjs'
import {grid} from './study.mjs'
import sharp from 'sharp'
const [v='v1',tag='current',only='both',rm='no-preference']=process.argv.slice(2)
const b=await open()
const out=folder(v+'/screens')
for(const [w,h] of [[390,844],[1440,900]]){
 if(only==='phone'&&w>400||only==='desk'&&w<400)continue
 const p=await b.newPage(sizes(w,h,{reducedMotion:rm}));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});p.on('pageerror',console.error)
 await goto(p,base+'/lab/r5/sol/'+v+'/',v==='v5'||v==='v6'||v==='v7'?1660:1200)
 const prefix=out+tag+'-'+w
 await p.screenshot({path:prefix+'.png'})
 console.log(w,await p.evaluate(()=>({hero:document.querySelector('section')?.offsetHeight,page:document.documentElement.scrollHeight,title:document.title,words:document.querySelector('main')?.innerText.trim().split(/\s+/).length})))
 if(only.includes('full')){
   await p.evaluate(async()=>{for(let i of document.images){i.loading='eager'}await Promise.allSettled([...document.images].map(i=>i.decode()))})
   const H=await p.evaluate(()=>document.documentElement.scrollHeight);const pictures=[]
   for(let y=0;y<=H;y+=h*.88){
     await p.evaluate(yy=>scrollTo(0,yy),y)
     await p.waitForTimeout(260)
     pictures.push(await p.screenshot())
   }
   await grid(v+'-'+tag+'-'+w,pictures,w<400?5:2,w<400?290:650,w<400?628:406)
   await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(1000)
   await sharp(await p.screenshot({fullPage:true})).webp({quality:85}).toFile(prefix+'-full.webp')
 }
 await p.close()
}
await b.close()
