import {start,context,open,dir} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8']=process.argv.slice(2),b=await start(),folder=dir(v)
const {p,c,errors}=await context(b,390,844)
try{
 await open(p,v); await p.waitForTimeout(1150)
 const weight=async()=>p.evaluate(()=>{
  const media=performance.getEntriesByType('resource').filter(r=>/\.(webp|woff2|png|jpeg|jpg)(\?|$)/.test(r.name))
  const unique=[...new Set(media.map(m=>m.name))]
  const assets=unique.map(u=>{
    const group=media.filter(r=>r.name===u)
    return [new URL(u).pathname,group.length,Math.max(...group.map(i=>i.encodedBodySize)),group.reduce((a,e)=>a+e.transferSize,0)]
  })
  return {total:assets.reduce((n,g)=>n+g[2],0),transferred:assets.reduce((n,g)=>n+g[3],0),requests:media.length,unique:assets.length,assets}
 })
 const first=await weight()
 const end=await p.evaluate(()=>document.body.scrollHeight)
 for(let y=0;y<end;y+=530){
  await p.evaluate(y=>window.scrollTo(0,y),y)
  await p.waitForTimeout(125)
 }
 await p.waitForTimeout(1400)
 const total=await weight()
 console.log(first.total,first.transferred,total.total,total.transferred,total.assets.filter(a=>a[1]>1||a[2]>200000),errors)
 writeFileSync(folder+'/weight.json',JSON.stringify({first,total,errors},null,1)+'\n')
}finally{await b.close()}
