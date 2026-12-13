import {start,context,open,dir,sizes,position,tap,drag} from './browser.mjs'
const [v='v3',...widths]=process.argv.slice(2)
const folder=dir(v)
const b=await start()
try{
for(const [w,h] of sizes){
 if(widths.length&&!widths.includes(String(w)))continue
 for(const rm of [false,true]){
  const {p,c,errors}=await context(b,w,h,{reducedMotion:rm?'reduce':'no-preference'})
  const check=(ok,label)=>{if(!ok){console.error('FAIL',w,rm,label);process.exitCode=1}}
  const shot=(tag)=>p.screenshot({path:folder+'/lens-'+tag+'-'+w+(rm?'-reduced':'')+'.png'})
  const button=p.locator('.replay'), lens=p.locator('.lens')
  const sleep=t=>p.waitForTimeout(t)
  const zoomed=async()=>await button.getAttribute('aria-pressed')==='true'
  await open(p,v);await sleep(700)
  await position(p,'.launch')
  await sleep(1330)
  check(await lens.isVisible(),'lens visible')
  await shot('1')
  await tap(p,'.command')
  await sleep(400)
  check(await zoomed(),'zoom in')
  await shot('2')
  const movement=async()=>lens.evaluate(l=>l.getBoundingClientRect().left)
  const left=await movement()
  await button.focus();await p.keyboard.press('Shift+ArrowRight')
  check(await movement()>left,'keyboard move')
  await p.keyboard.press('Enter')
  await sleep(400)
  check(!(await zoomed()),'zoom out')
  await drag(p,'.photograph',.25,.76,14,15)
  await sleep(380)
  check(!(await zoomed()),'drag does not zoom')
  check(await movement()>left+50,'free drag')
  await tap(p,'.command')
  await sleep(420)
  check(await zoomed(),'zoom after drag')
  const state=await p.evaluate(()=>{
    const glass=document.querySelector('.glass')
    const sample=glass.querySelector('canvas').getContext('2d')
    const values=new Set()
    for(let i=0;i<20;i++)for(let j=0;j<20;j++){
      values.add(sample.getImageData(i*24+8,j*24+8,1,1).data.toString())
    }
    return {scale:glass.querySelector('.ruler').offsetWidth/glass.clientWidth*20,colors:values.size,sampled:sample.canvas.width,words:document.querySelector('main').innerText.trim().split(/\s+/).length-3}
  })
  check(Math.abs(state.scale-2)<.1,'scale')
  console.log(w,rm,state,errors)
  check(!errors.length,'console')
  await c.close()
 }
}
}finally{await b.close()}
