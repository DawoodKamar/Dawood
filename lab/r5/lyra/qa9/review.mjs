import {pw} from '../qa/browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const b=await pw.chromium.launch()
try{
 for(const width of [320,360,390,728,1280]){
  const p=await b.newPage({viewport:{width,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(resolve('lab/r5/lyra/REVIEW-9.html')).href)
  await p.evaluate(()=>Promise.all([...document.images].map(n=>n.decode())))
  const inspect=async(pass,scene,device)=>{
    const visible=await p.evaluate(()=>({shots:[...document.images].filter(el=>el.getBoundingClientRect().height>0).map(el=>[el.dataset.frame,el.naturalWidth]),overflow:document.documentElement.scrollWidth-innerWidth,caption:document.querySelector('p').textContent,heading:document.querySelector('strong').textContent,height:document.querySelector('main').offsetHeight}))
    if(visible.overflow>0||visible.heading!=='v'+pass||visible.shots.length!==(width<=650?1:2)||visible.shots.some(([id,w])=>id!==pass+'-'+scene||device&&w!==device)||visible.caption.length<30)throw Error(JSON.stringify(visible))
    return visible.height
  }
  const heights=[]
  heights.push(await inspect(9,'hero',width<=650?390:undefined))
  if([390,728].includes(width))await p.screenshot({path:'lab/r5/lyra/sessions/review-9-'+width+'.png',fullPage:true})
  for(const pass of [8,9]){
    await p.locator('[data-pass="'+pass+'"]').click()
    for(const scene of ['hero','proof','march','launch','contact','footer']){
      await p.locator('[data-scene="'+scene+'"]').click()
      for(const device of (width<=650?[390,1440]:[undefined])){
        if(device)await p.locator('[data-device="'+device+'"]').click()
        heights.push(await inspect(pass,scene,device))
      }
    }
  }
  await p.locator('nav button').last().focus()
  await p.keyboard.press('ArrowRight')
  await inspect(9,'hero',width<=650?1440:undefined)
  console.log(width,'range',Math.min(...heights),Math.max(...heights),'errors',errors)
  if(errors.length)process.exitCode=1
  await p.close()
 }
}finally{await b.close()}
