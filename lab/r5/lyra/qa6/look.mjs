import {start,open,context,dir,sizes,tap,position} from '../qa/browser.mjs'
import sharp from 'sharp'
const [v='v8',name='trial',section='first',...custom]=process.argv.slice(2)
const b=await start(),folder=dir(v)
try{
 for(const [w,h] of (custom.length?custom.map(t=>t.split('x').map(Number)):sizes)){
  const {c,p,errors}=await context(b,w,h,{reducedMotion:'reduce'})
  await open(p,v)
  await p.waitForTimeout(400)
  for(const [i,sel] of section.split(',').entries()){
    if(sel==='first')await p.evaluate(()=>scrollTo(0,0))
    else if(sel.match(/^\d+$/))await tap(p,'[data-rate="'+sel+'"]')
    else if(sel.startsWith('#'))await p.evaluate(s=>document.querySelector(s).scrollIntoView(),sel)
    else await position(p,sel)
    await p.waitForTimeout(270)
    const path=folder+'/'+name+'-'+(section.includes(',')?sel.replace(/[^a-z0-9]/g,'')+'-':'')+w
    await sharp(await p.screenshot()).webp({quality:91}).toFile(path+'.webp')
    console.log(w,h,sel,await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,height:document.documentElement.scrollHeight,words:document.querySelector('main').innerText.trim().split(/\s+/).length-3})),errors)
  }
  await c.close()
 }
}finally{await b.close()}
