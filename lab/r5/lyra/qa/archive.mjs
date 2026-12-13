import {start,open,context,tap} from './browser.mjs'
const [v='v1',w=390]=process.argv.slice(2)
const b=await start()
for(const mode of ['reduce','no-preference']){
const {p,c}=await context(b,+w,844,{reducedMotion:mode})
await open(p,v)
await p.waitForTimeout(1200)
await tap(p,'.dock a[href="#work"]')
await p.waitForTimeout(1500)
console.log(mode,await p.evaluate(()=>[location.href,scrollY,document.querySelector('.archive').className]))
const total=await p.locator('.screen').count()
for(const dir of [1,1,1,-1,-1,-1]){
 const index=()=>p.locator('.screen:not([inert])').getAttribute('data-view')
 const before=Number(await index())
 await tap(p,'[data-step="'+dir+'"]')
 await p.waitForTimeout(620)
 const after=Number(await index())
 console.log({before,after,dir})
 if((before+dir+total)%total!==after)process.exitCode=1
}
await c.close()
}
await b.close()
