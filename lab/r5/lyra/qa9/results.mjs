import {readFileSync,writeFileSync} from 'node:fs'
const base='lab/r5/lyra/screens/v9/'
const get=name=>JSON.parse(readFileSync(base+name+'.json'))
const round=x=>Math.round(x*10)/10
function range(numbers) {
  const n=numbers.slice().sort((a,b)=>a-b)
  return {min:n[0],median:round((n[Math.floor((n.length-1)/2)]+n[Math.floor(n.length/2)])/2),max:n.at(-1)}
}
const extract=name=>get(name).map(({width,dpr,log,errors})=>{
  const inward=log.filter(x=>x.direction==='in'),outward=log.filter(x=>x.direction==='out')
  if(log.length!==12||outward.length!==6||errors.length)throw Error(name+' '+width)
  const exact=outward.filter(x=>x.y===x.start&&x.id===x.focus).length
  const summary=rows=>range(rows.map(x=>x.swap))
  const route=name==='baseline-v8'?'v8':'v9'
  const chemical=inward.filter(x=>x.id==='chemistry').map(x=>({reveal:x.events.find(e=>e[0]==='r3:door-revealed')?.[1],lateFrame:x.slow.find(s=>s[1]===x.worst)}))
  return {route,width,dpr,total:log.length,exact,atMostTwoFrames:log.filter(x=>x.swap<=33.5).length,in:summary(inward),out:summary(outward),both:summary(log),chemical}
})
const layout=name=>{
 const events=get(name)
 const a=events.findLastIndex(e=>e[2]==='swap-end'),b=events.findLastIndex(e=>e[2]==='after-swap')
 const restores=events.slice(a,b).filter(e=>['Layout','UpdateLayoutTree'].includes(e[2])&&e.some(f=>String(f).includes('moveToLocation')))
 const total=type=>round(restores.filter(x=>x[2]===type).reduce((s,e)=>s+e[1],0))
 return {style:total('UpdateLayoutTree'),layout:total('Layout'),sum:round(total('Layout')+total('UpdateLayoutTree'))}
}
const benchmark={viewport:'390 x 844 with iPhone 13 touch profile at DPR 3 and 1440 x 900 at DPR 1, Chromium headless',statistic:'For each direction, largest requestAnimationFrame gap from 100 ms before astro:before-swap through 325 ms after it. Ages and durations in milliseconds. Two repeats of every room and size. Late frame tuples give wall time since navigation began, frame interval, wall time between callbacks.',v8:extract('baseline-v8'),v9:extract('swaps-final'),layoutScope:'One additional trace of the desktop Workshop return, synchronous style and layout in moveToLocation only',layout:{v8:layout('trace-control'),v9:layout('trace-final')}}
writeFileSync(base+'timings.json',JSON.stringify(benchmark,null,2)+'\n')
for(const run of [...benchmark.v8,...benchmark.v9])console.log(run.route,run.width,'in',run.in,'out',run.out,'both',run.both,'<=33.5',run.atMostTwoFrames,'exact',run.exact)
console.log(benchmark.layout)
