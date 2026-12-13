import {pw,context,open,position,tap,dir,sizes} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v9',engine='chromium']=process.argv.slice(2)
const b=await pw[engine].launch(), out=[]
try{
 for(const [w,h] of sizes){
  const {p,c,errors}=await context(b,w,h)
  const check=(ok,what)=>{if(!ok){console.log('FAIL',w,what);process.exitCode=1}}
  p.setDefaultTimeout(7500)
  const pause=n=>p.waitForTimeout(n)
  await open(p,v);await pause(1060)
  await tap(p,'.dock [href="#rooms"]');await pause(680)
  const first='workshop',start='[data-door="'+first+'"]'
  await position(p,start);await pause(490)
  await tap(p,start);await p.waitForURL('**/lab/r3/workshop/**');await pause(1260)
  const next='.r3-exit-next',id=await p.locator(next).getAttribute('data-door')
  await position(p,next);await pause(500)
  await tap(p,next);await p.waitForURL('**/lab/r3/'+id+'/**');await pause(1460)
  await p.evaluate(()=>{
    window.reverse=[]
    document.addEventListener('astro:before-preparation',()=>{
      let t=performance.now()
      function step(){
        const film=document.querySelector('[data-lyra-film]')
        if(film)reverse.push([Math.round(performance.now()-t),film.dataset.lyraFilm,film.style.clipPath])
        if(performance.now()-t<1300)requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    },{once:true})
  })
  await tap(p,'.r3-back');await p.waitForURL('**/lab/r5/lyra/'+v+'/**');await pause(1520)
  const landing=await p.evaluate(id=>{
    const link=document.querySelector('a[data-door="'+id+'"]'),r=link.getBoundingClientRect()
    return {hash:location.hash,focus:document.activeElement.dataset.door,top:r.top,bottom:r.bottom,y:scrollY,clip:window.reverse?.at(-1),frames:window.reverse?.length}
  },id)
  check(landing.hash==='#row-'+id&&landing.focus===id&&landing.top<h&&landing.bottom>0,'correct next door')
  check(landing.frames>8&&landing.clip?.[1]===id,'correct reverse plate')
  console.log(w,first,id,JSON.stringify(landing),errors)
  check(!errors.length,'console')
  out.push({w,h,id,landing,errors})
  await c.close()
 }
}finally{await b.close()}
writeFileSync(dir(v)+'/next-'+engine+'.json',JSON.stringify(out,null,1)+'\n')
