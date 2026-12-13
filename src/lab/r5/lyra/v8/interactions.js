import {move,snap,glide,expo} from './motion.js'
import { evidence } from './archive.js'
import './portal.js'
import { launch } from './launch.js'
import { counter } from './roll.js'
import {onPage, reduced} from '../../../r3/shared/chrome.js'
import { release } from './release.js'
import { tick } from './detent.js'

onPage('lyra-v8', () => {
  const exits = new AbortController()
  const {signal} = exits
  const $=(q,el=document)=>el.querySelector(q)
  const all=(q,el=document)=>Array.from(el.querySelectorAll(q))
  const listen = (node,type,fn,opts) => node.addEventListener(type,fn,{signal,...opts})
  const delay = (fn,ms) => {
    const timer = setTimeout(fn,ms)
    signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
    return timer
  }
  const media=matchMedia('(prefers-reduced-motion:reduce)')
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v))
  listen(document,'r3:sound',e=>{if(e.detail.on)delay(()=>tick(860),45)})

  const bundle={listen, reduced, tick, signal, delay, media}
  const {archive,next,dated}=evidence(bundle)
  counter({...bundle,dated})
  const {checks,run}=launch(bundle)
  const {caseFront,play}=release(bundle)
  const stage=$('.window',archive)
  const proof=$('.work-head')
  const minute=$('.machinery h2 span')
  const reflection=$('.bench-light')
  const lift=$('.lift')
  const rolls=new Set()
  function years(el) {
    // When the photograph arrives, the same mechanical wheels now read
    // calendar years. A second impression on each reel wraps the seam.
    const columns=all('.film',el)
    for (const [i,reel] of columns.entries()){
      const shift=i*.055
      const a=reel.animate([
        {transform:'translateY(-100%)',easing:glide},
        {transform:'translateY(-100%)',offset:.018+shift,easing:glide},
        {transform:'translateY(3%)',offset:.53+shift,easing:glide},
        {transform:'none'}
      ],{duration:move})
      rolls.add(a)
      a.finished.then(()=>rolls.delete(a),()=>rolls.delete(a))
    }
  }
  const stopYears=()=>{for(const a of rolls)a.cancel();rolls.clear()}
  const changes=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting||entry.intersectionRatio<.55)continue
      changes.unobserve(entry.target)
      if(reduced())continue
      if(entry.target===archive)delay(next,move)
      if(entry.target.classList.contains('year'))years(entry.target)
      if(entry.target===checks)run()
      if(entry.target===caseFront)play()
    }
  },{threshold:.56})
  changes.observe(archive)
  changes.observe(checks)
  changes.observe(caseFront)
  all('.year').forEach(el=>changes.observe(el))
  const nav=all('.dock a[href^="#"]')
  const dock=$('.dock')
  const areas=nav.map(a=>$(a.getAttribute('href')))
  const mechanism=$('.machinery'),gears=$('img',mechanism)
  const casing=$('.faceplate'), processText=$('.shell',mechanism)
  let open=reduced(),focusFrame=0
  function uncover(){
    cancelAnimationFrame(focusFrame)
    open=true
    casing.hidden=true
    processText.style.opacity=''
    processText.style.translate=''
  }
  if(!open){
    casing.hidden=false
    processText.style.opacity='0'
  }
  function enterCase(width,height){
    if(open)return
    open=true
    const film=parseFloat(getComputedStyle(casing).backgroundSize)||Math.min(width*1.38,innerHeight*.81,935)
    const factor=Math.min(8,Math.max(3.5,width/(film*.334),height*1.08/(film*.13)))
    let start
    const advance=now=>{
      start??=now
      const t=now-start
      if(t>=move){uncover();return}
      // Focus along the optical axis, through the counter's black glass.
      // Time the second stroke so a paused scroll always reveals the text.
      const k=expo(clamp(t/move,0,1))
      const aperture=1/(1-(1-1/factor)*k)
      casing.style.transform='scale('+aperture+')'
      casing.style.opacity=String(1-expo(clamp((t-move*.52)/snap,0,1)))
      const opacity=expo(clamp((t-move+snap)/snap,0,1))
      processText.style.opacity=String(opacity)
      processText.style.translate='0 '+((1-opacity)*14)+'px'
      focusFrame=requestAnimationFrame(advance)
    }
    focusFrame=requestAnimationFrame(advance)
  }
  const keys=all('.door-row')
  const table=$('.change-count')
  const field=$('textarea')
  const validate=()=>field.setCustomValidity(field.value&&!field.value.trim()?'Please write a message.':'')
  listen(field,'input',validate)
  let frameId=0
  const scroll=()=>{
    frameId=0
    const h=innerHeight
    const line=h*.47
    const ranges=areas.map(a=>a.getBoundingClientRect().top)
    const away=ranges.at(-1)<h-40
    const box=mechanism.getBoundingClientRect()
    const capture=stage.getBoundingClientRect()
    const machine=table.getBoundingClientRect()
    const cards=keys.map(a=>a.getBoundingClientRect())
    const active=ranges.findLastIndex(y=>y<line)
    if(away!==dock.inert){
      dock.toggleAttribute('data-away',away)
      dock.inert=away
    }
    nav.forEach((a,k)=>{
      if(k===active&&!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')
      if(k!==active&&a.hasAttribute('aria-current'))a.removeAttribute('aria-current')
    })
    if(reduced())return
    const offset=(r)=>clamp((r.y+r.height/2-h/2)/(h/2+r.height/2),-1,1)
    // Read first, then transform. Native scrolling controls the camera.
    if(ranges[0]>-4) {
      const progress=clamp(scrollY/h,0,1)
      lift.style.setProperty('--turn',3.8*Math.sin(progress*4)+'deg')
    }
    if(capture.bottom>0&&ranges[0]<h) {
      const u=clamp((ranges[0]-h*.08)/(h*.82),0,1)
      stage.style.transform='perspective(1300px) translateY('+(u*u*28)+'px) rotateX('+(-4*u)+'deg)'
      proof.style.translate='0 '+(u*u*19)+'px'
    }
    if(box.bottom>0&&box.top<h){
      if(h-box.top>Math.min(box.height*.79,h*.74))enterCase(box.width,box.height)
      const k=offset(box)
      const view=clamp((box.top/h-.18)/.79,0,1)
      gears.style.transform='translateY('+(-k*4)+'%) scale('+(1.11+.18*view)+')'
      reflection.style.transform='translateX('+(-k*128)+'%)'
      minute.style.translate=(view*5)+'% 0'
    }
    if(machine.bottom>0&&machine.top<h){
      // Let the viewer move from the macro scale of the loupe back to
      // the whole instrument. The readout remains a touchable button.
      const lift=1-expo(clamp((h-machine.top)/(.55*h),0,1))
      caseFront.style.scale=String(1+.63*lift)
      caseFront.style.translate='0 '+(lift*19)+'%'
    }
    cards.forEach((r,i)=>{
      if(r.bottom<0||r.top>h)return
      const k=offset(r)
      const img=$('.plate img',keys[i])
      img.style.translate='0 '+(-k*3)+'%'
      img.style.scale='1.08'
    })
  }
  const queue=()=>{if(!frameId)frameId=requestAnimationFrame(scroll)}
  listen(window,'scroll',queue,{passive:true})
  listen(window,'resize',queue,{passive:true})
  listen(media,'change',()=>{
    stopYears()
    uncover()
    caseFront.style.scale=''
    caseFront.style.translate=''
    gears.style.transform=''
    reflection.style.transform=''
    lift.style.removeProperty('--turn')
    stage.style.transform=''
    proof.style.translate=''
    minute.style.translate=''
    all('.plate img').forEach(el=>{el.style.translate='';el.style.scale=''})
    queue()
  })
  scroll()
  return () => {
    exits.abort()
    changes.disconnect()
    stopYears()
    cancelAnimationFrame(focusFrame)
    cancelAnimationFrame(frameId)
  }
})
