import {pw} from '../qa/browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await pw.chromium.launch()
const url=pathToFileURL(resolve('lab/r5/lyra/REVIEW-NEXT.html')).href
try{
 for(const width of [390,728,1280]){
  const p=await browser.newPage({viewport:{width,height:820}})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.goto(url)
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  for(const pass of [5,6,7,8]){
   await p.locator('button[data-pass="'+pass+'"]').click()
   const state=await p.evaluate(()=>({appears:[...document.images].filter(i=>!i.hidden&&i.naturalWidth>0).map(i=>i.dataset.shot).join(''),overflow:document.body.scrollWidth-innerWidth,caption:document.querySelector('strong').textContent}))
   if(state.appears!==String(pass).repeat(2)||state.overflow>0||!state.caption)throw Error(JSON.stringify(state))
  }
  await p.keyboard.press('Home')
  if(await p.locator('[aria-pressed=true]').textContent()!=='v5')throw Error('Home')
  await p.keyboard.press('End')
  console.log(width,await p.locator('main').evaluate(el=>el.offsetHeight),errors)
  await p.screenshot({path:'lab/r5/lyra/sessions/review-next-'+width+'.png',fullPage:true})
  await p.close()
 }
}finally{await browser.close()}
