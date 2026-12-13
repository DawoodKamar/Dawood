import {open, goto, folder, sizes, base} from './browser.mjs'
import {grid} from './study.mjs'
const [tag='proof',mode='no-preference',target='both',v='v7']=process.argv.slice(2)
const b=await open(),out=folder('v7/screens')
for(const [w,h] of [[390,844],[1440,900]]){
  if(target!=='both'&&target!==String(w))continue
  const p=await b.newPage(sizes(w,h,{reducedMotion:mode}))
  p.on('pageerror',e=>console.error('error',e.message))
  await goto(p,base+'/lab/r5/sol/'+v+'/',1340)
  const geo=await p.evaluate(()=>{
    const dim=s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.y+scrollY),Math.round(r.height)]};
    return Object.fromEntries(['.poster','.half','.proof','.c0','.c1','.story','.chapters','.testing','.check','.lesson','.contact'].map(k=>[k,dim(k)]))
  })
  console.log(w,geo)
  const y=s=>geo[s][0]
  let stops=[y('.half')-55,y('.proof')-8,y('.proof')+100,y('.proof')+330,y('.story')-80,y('.chapters')-(w===390?14:32),y('.testing')-50,y('.check')-(w===390?23:48),y('.lesson')-38,y('.contact')]
  const photos=[];
  for(const [i,pos] of stops.entries()){
    await p.evaluate(y=>scrollTo(0,y),pos)
    await p.waitForTimeout(i===2||i===3||i===9?940:240)
    const shot=await p.screenshot({path:out+tag+'-'+w+'-'+i+'.png'});photos.push(shot)
    if(i<=3)console.log(i,await p.evaluate(()=>[scrollY,...['.binding','.c0','.c1','.after'].map(selector=>Math.round(document.querySelector(selector)?.getBoundingClientRect()?.top)),document.querySelector('.proof')?.dataset.new]))
  }
  await grid('v7-'+tag+'-'+w,photos,w<400?5:2,w<400?303:648,w<400?656:405)
  await p.close()
}
await b.close()
