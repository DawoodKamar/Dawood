import {start,context,open,pw,dir,tap,position,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',engine='chromium',...ws]=process.argv.slice(2)
const browser=engine==='webkit'?await pw.webkit.launch():await start(),folder=dir(v),data=[]
try{
 for(const [w,h]of sizes){
  if(ws.length&&!ws.includes(String(w)))continue
  const {p,c,errors}=await context(browser,w,h,{...(engine==='webkit'&&w===390?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h}})
  const check=(flag,label)=>{if(!flag){console.log('FAIL',w,label);process.exitCode=1}}
  const pause=n=>p.waitForTimeout(n)
  const log=[]
  await open(p,v)
  await pause(1000)
  await p.evaluate(()=>{
    let start=0,queued=0
    document.addEventListener('astro:before-preparation',()=>{
      cancelAnimationFrame(queued)
      window.film=[]
      start=performance.now()
      function step(){
        const dt=Math.round(performance.now()-start)
        const tray=document.querySelector('[data-lyra-film]')
        if(tray){
          const r=tray.querySelector('img').getBoundingClientRect()
          const gap=tray.style.clipPath.match(/-?\d+(\.\d+)?px/g).map(parseFloat)
          film.push([dt,document.body.dataset.experience?'room':'lobby',Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),Math.round(gap[0]),Number(Number(tray.style.opacity).toFixed(3))])
        }
        if(dt<1500)queued=requestAnimationFrame(step)
      }
      queued=requestAnimationFrame(step)
    },true)
  })
  for(const id of ['workshop','hazmat','chemistry']){
   const sel='a[data-door="'+id+'"]'
   await position(p,sel)
   await pause(640)
   const y=await p.evaluate(()=>scrollY)
   for(const dir of ['in','out']){
    await tap(p,dir==='in'?sel:'.r3-back')
    await p.waitForURL(dir==='in'?'**/lab/r3/'+id+'/':'**/lab/r5/lyra/'+v+'/**')
    await pause(1150)
    const batch=await p.evaluate(()=>({film:window.film,y:scrollY,focused:document.activeElement?.dataset.door,open:!!document.querySelector('[data-lyra-film]')}))
    const frames=batch.film||[]
    check(!batch.open,id+' '+dir+' cleaned')
    check(frames.length>=8,id+' '+dir+' missing')
    check(frames.every(r=>r[5]>0),id+' image height')
    check(new Set(frames.map(a=>a[6])).size>=4,id+' '+dir+' crop')
    if(dir==='in')check(frames[0]?.[0]<100&&frames.some(f=>f[6]===0&&f[7]>.9),id+' prompt expansion')
    if(dir==='out'){
      check(batch.y===y&&batch.focused===id,id+' exact return')
      const begin=log.at(-1).film[0],end=frames.at(-1)
      if(begin&&end)check([2,3,4,5,6].every(i=>Math.abs(begin[i]-end[i])<=3),id+' crop returns to original size')
    }
    const brief=frames.filter((e,i)=>i===0||i===frames.length-1||i%12===0)
    console.log(w,id,dir,frames.length,JSON.stringify(brief))
    log.push({id,dir,...batch})
   }
  }
  check(!errors.length,'console')
  data.push({w,h,log,errors})
  await c.close()
 }
}finally{await browser.close()}
writeFileSync(folder+'/flight-'+engine+'.json',JSON.stringify(data)+'\n')
