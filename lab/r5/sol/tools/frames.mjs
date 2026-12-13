import {open,base,goto,sizes,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v4',tag='a',which='both']=process.argv.slice(2)
const dir=folder(v)
const b=await open()
const data=[]
for(const [width,height,dpr] of [[390,844,2],[1440,900,1]]){
 if(which==='phone'&&width!==390||which==='desk'&&width===390)continue
 const p=await b.newPage(sizes(width,height,{deviceScaleFactor:dpr}))
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await goto(p,base+'/lab/r5/sol/'+v+'/',1280)
 const state=await p.evaluate(async()=>{
  const q=s=>document.querySelector(s)
  const ticks=[]
  const baseY=n=>n.getBoundingClientRect().top+scrollY
  const stops=[0,innerHeight*.53,baseY(q('.past')),baseY(q('.testing')),baseY(q('#write')),document.documentElement.scrollHeight-innerHeight]
  const mark=(name,frames)=>{
   const delta=frames.slice(1).map((n,i)=>Math.round((n-frames[i])*10)/10).sort((x,y)=>x-y)
   const num=p=>delta[Math.floor(delta.length*p)]
   ticks.push([name,delta.length,num(.5),num(.95),delta.at(-1),delta.filter(t=>t>34).length])
  }
  const period=(name,ms,fn)=>new Promise(resolve=>{
    let first
    const frames=[]
    const play=t=>{
      if(!first)first=t
      frames.push(t)
      const u=Math.min(1,(t-first)/ms)
      fn(u)
      if(u<1)requestAnimationFrame(play)
      else {mark(name,frames);resolve()}
    }
    requestAnimationFrame(play)
  })
  let prev=2;
  await period('quarters',3200,u=>{
    const i=[0,1,2,1,0,2][Math.min(5,Math.floor(u*6))]
    if(prev!==i){document.querySelectorAll('.quarters button')[i].click();prev=i}
  })
  const move=(name,a,b,duration)=>period(name,duration,t=>scrollTo(0,a+(b-a)*t))
  for (let i=1;i<stops.length;i++){
   const d=stops[i]-stops[i-1]
   await move(['','opening','archive','doors','printer','contact'][i],stops[i-1],stops[i],Math.max(900, d/1.2))
  }
  await move('reverse',stops.at(-1),0,3500)
  return {ticks,stops,paint:performance.getEntriesByType('paint').map(n=>[n.name,n.startTime])}
 })
 console.log(width,state.ticks,errors)
 data.push({width,height,dpr,errors,...state})
 await p.close()
}
await b.close()
writeFileSync(dir+'frames-'+tag+'.json',JSON.stringify(data,null,2))
