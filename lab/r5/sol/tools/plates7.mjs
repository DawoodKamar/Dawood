import {pw,base,folder,goto} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const b=await pw.chromium.launch(),path=folder('v7/measure'),data=[],errors=[]
const trial=process.argv[2]||'plates'
for(const profile of ['desktop','phone']){
 const p=await b.newPage(profile==='desktop'?{viewport:{width:1440,height:900}}:pw.devices['iPhone 13'])
 await goto(p,base+'/lab/r5/sol/v7/',1110)
 const cd=await p.context().newCDPSession(p)
 p.on('pageerror',e=>errors.push(e.message))
 for(const id of ['chemistry','workshop','hazmat']){
   const target=p.locator('[data-door="'+id+'"]')
   await target.evaluate(a=>a.scrollIntoView({block:'center'}));await p.waitForTimeout(480)
   await target[profile==='desktop'?'click':'tap']()
   await p.waitForURL('**/lab/r3/'+id+'/');await p.waitForTimeout(1260)
   await p.evaluate(()=>{
     window.imagesBack=[]
     document.addEventListener('astro:after-swap',()=>{
       let t=performance.now(),last
       function frame(){
         const paper=document.querySelector('#sol-transfer .block')
         const rect=paper?.getBoundingClientRect()
         const list={images:[...document.querySelectorAll('.order img, .chapters img')].map(x=>+!!(x.complete&&x.naturalWidth)),on:!!paper,exposed:!rect||rect.width<innerWidth*.95}
         if(JSON.stringify(list)!==last){last=JSON.stringify(list);imagesBack.push({ms:Math.round(performance.now()-t),...list})}
         if(performance.now()-t<830)requestAnimationFrame(frame)
       }
       frame()
     },{once:true})
   })
   await cd.send('Page.getNavigationHistory')
   await p.goBack();await p.waitForURL('**/lab/r5/sol/v7/**');await p.waitForTimeout(1020)
   const frames=await p.evaluate(()=>imagesBack)
   console.log(profile,id,frames.map(x=>x.ms+'/'+x.images.join('')+(x.exposed?' exposed':'')))
   data.push({profile,id,frames})
   writeFileSync(path+trial+'.json',JSON.stringify({data,errors},null,2))
 }
 await p.close()
}
await b.close()
