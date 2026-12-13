import {pw,context,open,position,tap,dir,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium',...widths]=process.argv.slice(2)
const b=await pw[engine].launch()
const report=[]
try{
 for(const [w,h] of sizes){
  if(widths.length&&!widths.includes(String(w)))continue
  const {p,c,errors}=await context(b,w,h,{...(w===390?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h}})
  p.setDefaultTimeout(8000)
  const wait=t=>p.waitForTimeout(t)
  const check=(ok,msg)=>{if(!ok){process.exitCode=1;console.log('FAIL',w,msg)}}
  await open(p,v)
  await wait(1050)
  await tap(p,'[data-rate="24"]')
  await wait(480)
  await tap(p,'.receipt')
  await wait(560)
  check((new URL(p.url())).hash==='#work','dated address')
  const item={w,h,engine,errors,log:[]}
  report.push(item)
  const read=async(phase,room)=>{
    const state=await p.evaluate(id=>{
      const el=document.querySelector('a[data-door="'+id+'"]')
      const r=el?.getBoundingClientRect()
      const stamp=document.querySelector('#r3-stamp')
      const heights=Object.fromEntries(['.poster','.work','.machinery','.launch','.outage','.path','.door-row.workshop','.door-row.hazmat'].map(s=>{
        const e=document.querySelector(s),b=e.getBoundingClientRect(),cs=getComputedStyle(e)
        return [s,[b.top+scrollY,b.height,cs.paddingTop,cs.paddingBottom,cs.containIntrinsicBlockSize,e.checkVisibility?.({contentVisibilityAuto:true})]]
      }))
      return {name:document.body.dataset.page,heights,y:scrollY,top:r&&Math.round(r.top),bottom:r&&Math.round(r.bottom),focus:document.activeElement.dataset.door,hash:location.hash,hidden:!!document.querySelector('[data-parked]'),plate:!!document.querySelector('[data-lyra-film]'),stamp:!!stamp&&getComputedStyle(stamp).display!=='none'&&parseFloat(getComputedStyle(stamp).opacity)>.05&&stamp.classList.contains('is-on')}
    },room)
    item.log.push({phase,room,...state})
    if(phase==='back'){
      const from=item.log.at(-2).heights
      for(const [key,d] of Object.entries(state.heights))if(from[key][1]!==d[1])console.log(key,JSON.stringify(from[key]),'to',JSON.stringify(d))
    }
    console.log(engine,w,room,phase,state.y,state.top,state.hash,state.focus,'stamp',state.stamp)
    return state
  }
  for(const id of ['workshop','hazmat','chemistry']){
    const sel='a[data-door="'+id+'"]'
    await position(p,sel,.39)
    await wait(780)
    const origin=await read('start',id)
    await tap(p,sel)
    await p.waitForURL('**/lab/r3/'+id+'/**')
    await wait(1210)
    await p.evaluate(()=>scrollTo(0,innerHeight*1.4))
    await wait(450)
    await p.goBack()
    await p.waitForURL('**/lab/r5/lyra/'+v+'/**')
    await wait(1220)
    const back=await read('back',id)
    check(back.y===origin.y&&back.top===origin.top&&back.focus===id,'exact scroll and crop')
    check(!back.stamp&&!back.hidden&&!back.plate,'clean landing')
    check(back.hash==='#row-'+id,'address')
    if(id==='workshop'){
      await p.goForward()
      await p.waitForURL('**/lab/r3/'+id+'/**')
      await wait(1230)
      await p.keyboard.press('Escape')
      await p.waitForURL('**/lab/r5/lyra/'+v+'/**')
      await wait(1260)
      const repeat=await read('forward-back',id)
      check(repeat.y===origin.y&&repeat.top===origin.top&&repeat.focus===id,'forward exact')
    }
    if(id==='chemistry'){
      await p.reload({waitUntil:'load'})
      await p.evaluate(()=>document.fonts.ready)
      await wait(1350)
      const fresh=await read('refresh',id)
      check(fresh.bottom>0&&fresh.top<h-90&&fresh.hash==='#row-'+id,'refresh opened the right door')
    }
  }
  check(!errors.length,'console')
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir(v)+'/history-'+engine+'.json',JSON.stringify(report,null,1)+'\n')
