import {start,context,open,dir,position} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v3']=process.argv.slice(2)
const b=await start()
const report=[]
try{
 for(const [w,h] of [[390,844],[1440,900]]) {
  const {p,c,errors}=await context(b,w,h)
  await open(p,v)
  await p.waitForTimeout(1300)
  const steps=[]
  for(let n=0;n<36;n++){
   await p.keyboard.press('Tab')
   await p.waitForTimeout(50)
   const data=await p.evaluate(()=>{
     const target=document.activeElement
     const style=getComputedStyle(target)
     const b=target.getBoundingClientRect()
     const d=document.querySelector('.dock').getBoundingClientRect()
     const covered=b.right>d.left&&b.left<d.right&&b.top<d.bottom&&b.bottom>d.top&&!target.closest('.dock')
     const id=target.id||target.getAttribute('aria-label')||target.getAttribute('name')||target.getAttribute('href')||target.textContent.slice(0,24).trim()
     return {el:target.localName,id,outline:style.outline,top:Math.round(b.top),bottom:Math.round(b.bottom),visible:style.visibility==='visible'&&b.bottom>0&&b.top<innerHeight,covered}
   })
   steps.push(data)
   if(data.el==='body')break
   if(!data.visible||data.covered||/none/.test(data.outline))console.log('manual',w,data)
  }
  console.log('keyboard',w,steps.map(t=>t.id).join(', '),errors)
  report.push({w,h,steps,errors})
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir(v)+'/keyboard.json',JSON.stringify(report,null,2)+'\n')
