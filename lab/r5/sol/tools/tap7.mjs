// Try the three print poses with cold and warm decoded image data. Changes
// in a trial are served only to its own browser context.
import {pw,goto,base,folder} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const variant=process.argv.slice(2)
const b=await pw.chromium.launch(),log=[]
try{
for(const sample of variant){
  const v=sample==='v5'?'v5':'v7'
  const p=await b.newPage({...pw.devices['iPhone 13'],viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  let patched=0
  if(!['base','v5','retained'].includes(sample))await p.route('**/sol/v7/paper.js*',async route=>{
    const res=await route.fetch()
    const old=await res.text()
    let src=old
    if(sample==='async')src=src.replace("img.decoding='sync';","if(!name.startsWith('pile'))img.decoding='sync';")
    if(sample==='refresh')src=src.replace('return image(pose(i)).ready;','const x=image(pose(i));return x.img.complete?x.img.decode().then(()=>true,()=>false):x.ready;')
    if(sample==='late')src=src.replace('    ready.then(ok=>{','    img.decode().then(()=>true,()=>false).then(ok=>{')
    if(sample==='stage')src=src.replace('    if(needed===i)return;','    if(needed===i)return;').replace('if(applied!==i){pic.replaceChildren(img);applied=i}',"if(applied!==i){pic.prepend(img);for(const node of pic.children)node.hidden=node!==img;applied=i}")
    if(old!==src)patched++
    await route.fulfill({response:res,body:src})
  })
  await goto(p,base+'/lab/r5/sol/'+v+'/',1350)
  if(process.env.PREPULL){
    const dev=await p.context().newCDPSession(p)
    for(const [from,to] of [[336,55],[54,337],[336,55],[55,335]]){
      for(let i=0;i<=43;i++){
        await dev.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[{x:from+(to-from)*i/43,y:447,id:1}]})
        await p.waitForTimeout(11)
      }
      await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await p.waitForTimeout(650)
    }
  }
  if(sample==='retained')await p.addStyleTag({content:'.leaves .rest{will-change:opacity}.leaves[data-playing] .rest{visibility:visible;opacity:0;}'})
  if(sample==='stage')await p.addStyleTag({content:'.leaves .rest img[hidden],.leaves .rest source{display:none!important}'})
  await p.evaluate(()=>{
    const sheet=document.querySelector('.leaves'),rest=document.querySelector('.rest')
    window.taps=[]
    let t0,last,n
    const m=new MutationObserver(()=>{
      if(taps.length&&t0&&!sheet.hasAttribute('data-playing'))taps.at(-1).seen=Math.round(performance.now()-t0)
    })
    m.observe(sheet,{attributeFilter:['data-playing']})
    const step=t=>{
      if(t0&&last&&t-last>25){
       let reading=rest.querySelector('img').currentSrc.split('/').at(-1)
       taps.at(-1).late.push([Math.round(t-t0),Math.round(t-last),reading])
      }
      last=t;requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
    document.addEventListener('pointerup',e=>{
      t0=performance.now()
      taps.push({label:e.target.closest('button')?.querySelector('span')?.textContent,late:[]})
    },true)
  })
  const times=[0,1,2,1,0,2,0,2,1,2,0,2]
  for(const i of times) {
    await p.locator('.quarters button').nth(i).tap()
    await p.waitForTimeout(680)
  }
  const entries=await p.evaluate(()=>window.taps)
  const late=entries.flatMap(x=>x.late)
  console.log(sample,'over 25',late.length,'max',Math.max(...late.map(x=>x[1]),0),'over 35',late.filter(x=>x[1]>35).length,'patch',patched,errors)
  log.push({sample,patched,entries,errors})
  writeFileSync(folder('v7/measure')+(process.env.PREPULL?'pull-':'tap-')+variant[0]+'.json',JSON.stringify(log,null,2))
  await p.close()
}
}finally{await b.close()}
