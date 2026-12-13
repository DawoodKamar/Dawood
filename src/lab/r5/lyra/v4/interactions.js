import { evidence } from './archive.js'
import './portal.js'
import { launch } from './launch.js'
import { counter } from './roll.js'
import {onPage, reduced} from '../../../r3/shared/chrome.js'
import { tick } from './detent.js'

onPage('lyra-v4', () => {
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
  counter(bundle)
  const {checks,run}=launch(bundle)
  const {archive,next}=evidence(bundle)
  const caseFront=$('.front-view')
  const wheels=all('.wheel',caseFront)
  const stage=$('.window',archive)
  const proof=$('.work-head')
  const minute=$('.machinery h2 span')
  const reflection=$('.bench-light')
  const lift=$('.lift')
  const effects=[]
  function countAgain(){
    // The lower counter reads a different outcome, in pull requests.
    // The three drums settle in order from left to right.
    wheels.forEach((el,i)=>{
      const digit=[2,1,7][i]
      const finish=-100*(10+digit)
      effects.push(el.animate([
        {transform:'translateY(-1000%)'},
        {transform:'translateY('+(finish-4)+'%)',offset:.89},
        {transform:'translateY('+finish+'%)'},
      ],{duration:800,delay:i*55,easing:'cubic-bezier(.23,.78,.24,1)',fill:'backwards'}))
    })
    effects.push(caseFront.animate([
      {transform:'translateY(-12px) rotate(-2deg)'},
      {transform:'translateY(0) rotate(.7deg)',offset:.43},
      {transform:'rotate(-.25deg)',offset:.69},
      {transform:'none'}
    ],{duration:800,easing:'cubic-bezier(.28,.66,.5,1)'}))
  }
  const changes=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      changes.unobserve(entry.target)
      if(reduced())continue
      if(entry.target===archive)delay(next,800)
      if(entry.target===checks)run()
      if(entry.target===caseFront)countAgain()
    }
  },{threshold:.56})
  changes.observe(archive)
  changes.observe(checks)
  changes.observe(caseFront)
  const nav=all('.dock a[href^="#"]')
  const areas=nav.map(a=>$(a.getAttribute('href')))
  const mechanism=$('.machinery'),gears=$('img',mechanism)
  const keys=all('.door-row')
  const field=$('textarea')
  const validate=()=>field.setCustomValidity(field.value&&!field.value.trim()?'Please write a message.':'')
  listen(field,'input',validate)
  let frameId=0
  const scroll=()=>{
    frameId=0
    const h=innerHeight
    const line=h*.47
    const ranges=areas.map(a=>a.getBoundingClientRect().top)
    const box=mechanism.getBoundingClientRect()
    const capture=stage.getBoundingClientRect()
    const cards=keys.map(a=>a.getBoundingClientRect())
    const active=ranges.findLastIndex(y=>y<line)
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
      const k=offset(box)
      const view=clamp((box.top/h-.18)/.79,0,1)
      gears.style.transform='translateY('+(-k*4)+'%) scale('+(1.11+.18*view)+')'
      reflection.style.transform='translateX('+(-k*128)+'%)'
      minute.style.translate=(view*5)+'% 0'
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
    effects.splice(0).forEach(a=>a.cancel())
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
    effects.forEach(a=>a.cancel())
    cancelAnimationFrame(frameId)
  }
})
