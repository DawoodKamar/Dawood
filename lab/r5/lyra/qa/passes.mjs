import {pw,start,context,open,position,dir,tap,drag} from './browser.mjs'
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
const [engine='chromium']=process.argv.slice(2)
const b=engine==='webkit'?await pw.webkit.launch():await start()
const out=dir('v5')+'/..',stats=[],images=[]
try{
 for(const [idx,v]of ['v1','v2','v3','v4','v5'].entries()){
   const {p,c,errors}=await context(b,390,844,{...(engine==='webkit'?pw.devices['iPhone 13']:{}),viewport:{width:390,height:844},reducedMotion:'reduce'})
   const check=(ok,label)=>{if(!ok){console.error('FAIL',v,label);process.exitCode=1}}
   await open(p,v);await p.waitForTimeout(530)
   const {title,role,fonts,overflow,words}=await p.evaluate(()=>({
     title:document.title,role:document.querySelector('main').innerText.includes('Website & Product-Led Growth Lead at Squirro'),fonts:document.fonts.status,
     overflow:document.documentElement.scrollWidth-innerWidth,words:document.querySelector('main').innerText.trim().split(/\s+/).length-3
   }))
   check(role&&overflow===0&&words<=240,'title or size')
   const snap=await p.screenshot({scale:'css'})
   images.push({input:await sharp(snap).resize(273,591).png().toBuffer(),left:idx*279,top:0})
   const reading=()=>p.locator('[data-rate][aria-pressed=true]').getAttribute('data-rate')
   if(engine==='chromium')await drag(p,'.dial',.89,.06,15,16)
   else await tap(p,'[data-rate="6"]')
   await p.waitForTimeout(460)
   check((await reading())==='6','first quarter')
   await tap(p,'[data-rate="24"]');check(await reading()==='24','middle quarter')
   await tap(p,'[data-rate="51"]');check(await reading()==='51','last quarter')
   let color=[]
   if(await p.locator('.front-view').count()){
     await position(p,'.outage');await p.waitForTimeout(710)
     const snap=await p.locator('.front-view .bezel').screenshot({scale:'css'})
     const {data,info}=await sharp(snap).greyscale().raw().toBuffer({resolveWithObject:true})
     for(let k=0;k<3;k++){
        const values=[]
        for(let y=0;y<info.height;y++)for(let x=Math.floor(k*info.width/3);x<(k+1)*info.width/3;x++)values.push(data[y*info.width+x])
        values.sort((a,b)=>a-b)
        color.push(values[Math.floor(values.length*.96)])
     }
     check(Math.min(...color)>190,'light text on 217')
     images.push({input:await sharp(snap).resize(181,71,{fit:'contain',background:'#b8b8b8'}).png().toBuffer(),left:idx*279+46,top:600})
   }
   stats.push({v,title,role,fonts,overflow,words,color,errors})
   console.log(v,words,color,errors)
   check(!errors.length,'console')
   await c.close()
 }
}finally{await b.close()}
await sharp({create:{width:1389,height:680,channels:3,background:'#b8b8b8'}}).composite(images).webp({quality:92}).toFile(out+'/passes-'+engine+'.webp')
writeFileSync(out+'/passes-'+engine+'.json',JSON.stringify(stats,null,2)+'\n')
