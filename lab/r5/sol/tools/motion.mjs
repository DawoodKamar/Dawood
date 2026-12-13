import {open,sizes,folder,base} from './browser.mjs'
import {renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const [v='v1',select='all']=process.argv.slice(2)
const out=folder(v+'/motion')
const b=await open()
for (const [w,h] of [[390,844],[1440,900]]) {
 if(select!=='all' && +select!==w)continue
 const c=await b.newContext(sizes(w,h,{recordVideo:{dir:out,size:{width:w,height:h}}}))
 const p=await c.newPage()
 p.on('pageerror',err=>console.error(err))
 const wait=ms=>p.waitForTimeout(ms)
 const touch=await c.newCDPSession(p)
 const drag=async(from,to,steps=15,delay=16,hold=0)=>{
  const [x,y]=from,[u,v]=to
  const send=async(type,t)=>{
   if(w===390)return touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+(u-x)*t,y:y+(v-y)*t,id:0}]})
   if(type==='touchStart'){await p.mouse.move(x,y);await p.mouse.down()}
   if(type==='touchMove'){await p.mouse.move(x+(u-x)*t,y+(v-y)*t)}
   if(type==='touchEnd')await p.mouse.up()
  }
  await send('touchStart',0)
  for(let i=1;i<=steps;i++){await send('touchMove',i/steps);await wait(delay)}
  if(hold)await wait(hold)
  await send('touchEnd',1)
 }
 await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:4321\//,socket=>{socket.send(JSON.stringify({type:'connected'}))})
 await p.goto(base+'/lab/r5/sol/'+v+'/',{waitUntil:'load'})
 await wait(['v5','v6','v7'].includes(v)?1660:1360)
 const box=await p.locator('.pile').boundingBox()
 const at=x=>[box.x+x*box.width,box.y+.55*box.height]
 await drag(at(.9),at(.13),19,21)
 await wait(640)
 await drag(at(.25),at(.60),17,16,['v5','v6','v7'].includes(v)?175:0)
 await wait(550)
 await drag(at(.38),at(.75),14,16)
 await wait(760)
 if(w===1440) await p.mouse.move(600,700)
 const views=await p.evaluate(()=>[...document.querySelectorAll('main>section, .chapters, footer')].map(n=>[n.offsetTop+n.getBoundingClientRect().height*.5-innerHeight*.5,n.className]))
 const anchors=await p.evaluate(version=>{
  const selectors=['#work','.proof','.story','.chapters','.testing','.check','#write','footer']
  if(['v4','v5','v6','v7'].includes(version))selectors.push('.after','.order','.lesson');
  const stops=selectors.map(sel=>document.querySelector(sel)).filter(el=>el).map(el=>{
    const r=el.getBoundingClientRect()
    const head=['v4','v5','v6','v7'].includes(version) && (el.id==='work'||el.id==='write')
    const offset=head ? 0 : (r.height-innerHeight)*.5+24
    return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,r.top+scrollY+offset))
  })
  if(version==='v7'){
    const y=document.querySelector('.proof').getBoundingClientRect().top+scrollY
    stops.push(y-68,y+143)
  }
  return stops.sort((a,b)=>a-b)
 },v)
 let printed=false
 console.log(w,views,anchors)
 for(const y of anchors){
  const start=await p.evaluate(()=>scrollY)
  if(y-start<96)continue
  await p.evaluate(end=>new Promise(resolve=>{
   const from=scrollY,time=performance.now(),ms=Math.max(750,(end-from)*.95)
   function go(t){
    let p=Math.max(0,Math.min(1,(t-time)/ms))
    window.scrollTo(0,from+(end-from)*(.5-.5*Math.cos(Math.PI*p)))
    if(p<1)requestAnimationFrame(go);else resolve()
   }
   requestAnimationFrame(go)
  }),y)
  if(['v4','v5','v6','v7'].includes(v)&&!printed){
    const key=p.locator('.repeat')
    const bound=await key.boundingBox()
    if(bound.y>0&&bound.y<h*.56){
      await wait(430)
      if(w===390)await key.tap();else await key.click()
      await wait(1190)
      printed=true
    }
  }
  await wait(660)
 }
 await wait(580)
 const vid=p.video()
 await c.close()
 const name=out+'tour-'+w
 renameSync(await vid.path(),name+'.webm')
 if(['v5','v6','v7'].includes(v))continue
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',name+'.webm','-vf',w===390?'fps=4,scale=184:-2,tile=7x4:padding=2:color=white':'fps=3,scale=372:-2,tile=4x5:padding=2:color=white',name+'-%02d.png'])
}
await b.close()
