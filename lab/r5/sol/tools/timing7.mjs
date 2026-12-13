// Condense the recorded rAF traces. Keep the animation and the room's own
// first frames separate. Each lower bound is the last frame before the tap.
import {readFileSync,writeFileSync} from 'node:fs'
const dir='lab/r5/sol/v7/measure/'
const [current='measured',baseline='base']=process.argv.slice(2)
const read=(v,tag)=>JSON.parse(readFileSync(dir+v+'-'+tag+'.json'))
const peak=xs=>Math.max(...xs,0)
function stats(xs){
 if(xs.length===0)return null
 const a=xs.slice().sort((a,b)=>a-b),n=a.length
 const median=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2
 return {n,min:a[0],median,max:a.at(-1)}
}
const summarize=runs=>{
 const result={}
 for(const device of ['phone','desk']){
    const d=runs.filter(x=>x.kind===device)
    const samples=d.flatMap(x=>x.samples)
    const describe=re=>{
      const list=samples.filter(x=>re.test(x.name))
      const maximum=peak(list.map(x=>x.max))
      return {n:list.length,p95:peak(list.map(x=>x.p95)),maximum}
    }
    const doors=samples.filter(x=>/^(open|return)/.test(x.name))
    const trip=stats(doors.filter(x=>x.trip).map(x=>x.trip))
    const travel=doors.map(x=>({id:x.name,trip:x.trip,preparation:x.response,p95:x.p95,overall:x.max,
      exposed:x.after?.map(([d])=>d),overlay:x.transitionFrames?.map(([d])=>d),focus:x.focus,y:x.y}))
    result[device]={visits:d.length,errors:d.flatMap(x=>x.err),fcp:stats(d.map(r=>r.state.paint.at(-1)?.[1])),
     drag:describe(/(drag|flick|continuous)/),tap:describe(/^taps/),first:describe(/^first scroll/),tour:describe(/^tour/),
     trip,entry:describe(/^open/),exit:describe(/^return/),travel}
 }
 return result
}
// The first baseline predates the observer for the paper overlay. Use the
// two repeated runs with that observer for both halves of the v5 door test.
const first=read('v5',baseline),again=read('v5','overlay')
for(const run of first){
 const pair=again.find(x=>x.lap===run.lap&&x.kind===run.kind)
 if(pair)run.samples=[...run.samples.filter(x=>!x.name.match(/^(open|return)/)),...pair.samples.filter(x=>x.trip)]
}
const out={v5:summarize(first),v7:summarize(read('v7',current))}
for(const [v,value] of Object.entries(out)){
 for(const [device,{travel,...summary}] of Object.entries(value)){
  console.log(v,device,JSON.stringify(summary))
  if(v==='v7')console.log('inner legs',travel.map(x=>[x.id,x.trip,peak(x.overlay||[]),peak(x.exposed||[])]))
 }
}
writeFileSync(dir+current+'-summary.json',JSON.stringify(out,null,2))
