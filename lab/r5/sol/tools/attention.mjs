import {pw,base,goto,folder} from './browser.mjs'
import fs from 'node:fs'
const v=process.argv[2]||'v5',out=folder(v)
const b=await pw.chromium.launch(),url=base+'/lab/r5/sol/'+v+'/'
const report=[],issues=[],errors=[]
try{
for(const [w,h] of [[360,640],[390,844],[1440,900]]){
  const p=await b.newPage({...(w<500?pw.devices['iPhone 13']:{}),viewport:{width:w,height:h}})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,170))})
  p.on('pageerror',e=>errors.push(e.message.slice(0,170)))
  const wait=ms=>p.waitForTimeout(ms),q=s=>p.locator(s)
  await goto(p,url,1290)
  const check=(v,name,x)=>{if(!v)issues.push([w,name,x])}
  const sample=async waitMS=>{
    await wait(waitMS)
    return p.evaluate(()=>{
      const el=document.querySelector('.dock'),s=getComputedStyle(el)
      const line=document.querySelector('.trace .trail')
      const point=document.querySelector('.trace .point')
      return {y:scrollY,focus:document.activeElement.id||document.activeElement.tagName,away:el.hasAttribute('data-away'),visible:s.pointerEvents!=='none'&&s.opacity>0&&el.getBoundingClientRect().top<innerHeight,remaining:parseFloat(line.style.strokeDashoffset),arrow:getComputedStyle(point).visibility}
    })
  }
  const data={w,h,sections:{},line:[]}
  data.ink=await p.evaluate(()=>{
    const path=getComputedStyle(document.querySelector('.cue .arrow'))
    const end=getComputedStyle(document.querySelector('.cue .nib'))
    return {endMs:Math.round(1000*(parseFloat(path.animationDelay)+parseFloat(path.animationDuration))),
      tipMs:Math.round(1000*parseFloat(end.animationDelay))}
  })
  check(data.ink.tipMs>=data.ink.endMs&&data.ink.endMs>0,'early drag cue tip',data.ink)
  data.start=await sample(100)
  check(data.start.visible,'dock missing on cover',data.start)
  await p.evaluate(()=>scrollTo(0,100))
  data.firstScroll=await sample(190)
  check(!data.firstScroll.visible,'dock brushing first heading',data.firstScroll)
  await p.evaluate(()=>scrollTo(0,0))
  await wait(335)
  const proof=await q('.proof').boundingBox()
  for(const t of [0,.24,.58,.72,.80,.90,1]){
    await p.evaluate(y=>scrollTo(0,y),proof.y+proof.height*(.1+t*.74)-h*.78)
    const frame=await sample(62);data.line.push(frame)
    check(frame.remaining<.0001||frame.arrow==='hidden','early arrowhead',frame)
  }
  check(data.line.at(-1).arrow==='visible','missing arrowhead',data.line.at(-1))
  for(const s of ['.story','[data-door="workshop"]','[data-door="hazmat"]','[data-door="chemistry"]','.test-left h2','.check','.lesson h2','.contact h2','#body','footer']){
    await q(s).evaluate(el=>el.scrollIntoView({block:'center'}))
    const x=await sample(325);data.sections[s]=x
    check(!x.visible,'dock covering '+s,x)
  }
  await p.evaluate(()=>scrollTo(0,0))
  await wait(370)
  for(const id of ['work','write']){
    const target=q('.dock [href="#'+id+'"]')
    await target.focus()
    await p.keyboard.press('Enter')
    const x=await sample(390)
    data[id]=x
    check(!x.visible,'dock held after keyboard jump to '+id,x)
    check(x.y>0,'keyboard jump did not move '+id,x)
    if(id==='write'){
      await q('#body').focus()
      await p.setViewportSize({width:w,height:Math.max(330,h-305)})
      await p.keyboard.type('Local draft')
      const keyboard=await sample(330)
      check(!keyboard.visible&&keyboard.focus==='body','keyboard covers message',keyboard)
      data.message=keyboard
    }
    await p.evaluate(()=>scrollTo(0,0));await wait(330)
  }
  report.push(data)
  await p.close()
}
}finally{await b.close()}
fs.writeFileSync(out+'attention.json',JSON.stringify({report,issues,errors},null,2))
console.log('Cases',report.length,'issues',issues,'errors',errors)
if(issues.length||errors.length)process.exitCode=1
