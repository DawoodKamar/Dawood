import {pw,open,context,dir,position,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [id='workshop',name='trace',pass='v9',w='390']=process.argv.slice(2)
const width=Number(w),height=width===390?844:900
const b=await pw.chromium.launch()
try{
 const {p,c,errors}=await context(b,width,height,{deviceScaleFactor:width===390?3:1})
 const session=await c.newCDPSession(p)
 await p.addInitScript(()=>{
   window.performance.mark('init')
   for(const n of ['before-preparation','after-preparation','before-swap','after-swap','page-load']){
     document.addEventListener('astro:'+n,e=>{
       performance.mark(n)
       if(n==='before-swap'){
        const f=e.swap
        e.swap=()=>{performance.mark('swap-start');f();performance.mark('swap-end')}
        e.viewTransition?.ready.then(()=>performance.mark('ready'),()=>performance.mark('skip'))
       }
     },true)
   }
 })
 await open(p,pass)
 await p.waitForTimeout(1000)
 const sel='a[data-door="'+id+'"]'
 await position(p,sel,.44)
 await p.waitForTimeout(860)
 const timeline=[]
 session.on('Tracing.dataCollected',e=>timeline.push(...e.value))
 const complete=new Promise(r=>session.once('Tracing.tracingComplete',r))
 await session.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing,disabled-by-default-devtools.timeline.stack,disabled-by-default-devtools.timeline,loading,cc'})
 await tap(p,sel)
 await p.waitForURL('**/lab/r3/'+id+'/**')
 await p.waitForTimeout(1230)
 await tap(p,'.r3-back')
 await p.waitForURL('**/lab/r5/lyra/'+pass+'/**')
 await p.waitForTimeout(1250)
 await session.send('Tracing.end')
 await complete
 const main=timeline.find(t=>t.name==='before-preparation')
 const round=n=>Math.round(n*10)/10
 const x=timeline.filter(t=>t.tid===main.tid&&t.pid===main.pid&&t.ts>=main.ts).sort((a,b)=>a.ts-b.ts||b.dur-a.dur)
 const frames=x.filter(t=>t.cat.includes('blink.user_timing')&&!t.name.includes('Zone')||t.dur>150&&['Layout','UpdateLayoutTree'].includes(t.name)||t.dur>2300&&!['TaskQueueManager::ProcessTaskFromWorkQueue','RunTask','ThreadControllerImpl::RunTask','UpdateLayer','PrePaint'].includes(t.name)).map(t=>{
  let f=t.args?.beginData||t.args?.data
  return [round((t.ts-main.ts)/1000),round((t.dur||0)/1000),t.name,f?.functionName||f?.url?.split('/').at(-1)||f?.elementCount||f?.dirtyObjects||'',...(f?.stackTrace||[]).filter(el=>!el.url?.includes('@vite')).slice(0,7).map(el=>(el.url||'').split('/').at(-1)?.split('?')[0]+':'+el.lineNumber+' '+el.functionName)]
 })
 const rows=frames.filter(t=>['before-preparation','after-preparation','before-swap','after-swap','swap-start','swap-end','ready','skip','page-load','UpdateLayoutTree','Layout','Paint','ParseHTML','UpdateViewport'].includes(t[2])||t[1]>7)
 console.log(rows.map(t=>t.join(' ')).join('\n').slice(0,5500))
 console.log(errors)
 writeFileSync(dir('v9')+'/'+name+'.json',JSON.stringify(frames,null,1)+'\n')
 await c.close()
}finally{await b.close()}
