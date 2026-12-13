import { evidence } from './archive.js'
import './portal.js'
import { launch } from './launch.js'
import { counter } from './roll.js'
import {onPage, reduced, sound} from '../../../r3/shared/chrome.js'

onPage('lyra-v2', () => {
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
  const tick = (hz=850) => {
    const ac=sound.context
    if(!ac||ac.state!=='running')return
    const t=ac.currentTime
    for(const [step,freq,vol] of [[0,hz,.048],[.011,hz*1.84,.018]]){
      const src=ac.createOscillator(),gain=ac.createGain()
      src.type='triangle'
      src.frequency.setValueAtTime(freq,t+step)
      src.frequency.exponentialRampToValueAtTime(freq*.28,t+step+.04)
      gain.gain.setValueAtTime(vol,t+step)
      gain.gain.exponentialRampToValueAtTime(.0001,t+step+.042)
      src.connect(gain).connect(ac.destination)
      src.start(t+step);src.stop(t+step+.05)
    }
  }

  const bundle={listen, reduced, tick, signal, delay, media}
  counter(bundle)
  const {checks,run}=launch(bundle)
  const {archive,next}=evidence(bundle)
  const changes=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      changes.unobserve(entry.target)
      if(reduced())continue
      if(entry.target===archive)delay(next,800)
      if(entry.target===checks)run()
    }
  },{threshold:.56})
  changes.observe(archive)
  changes.observe(checks)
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
    const cards=keys.map(a=>a.getBoundingClientRect())
    const active=ranges.findLastIndex(y=>y<line)
    nav.forEach((a,k)=>{
      if(k===active&&!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')
      if(k!==active&&a.hasAttribute('aria-current'))a.removeAttribute('aria-current')
    })
    if(reduced())return
    const offset=(r)=>clamp((r.y+r.height/2-h/2)/(h/2+r.height/2),-1,1)
    if(box.bottom>0&&box.top<h){
      gears.style.transform='translateY('+(-offset(box)*5)+'%) scale(1.12)'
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
    gears.style.transform=''
    all('.plate img').forEach(el=>{el.style.translate='';el.style.scale=''})
    queue()
  })
  scroll()
  return () => {
    exits.abort()
    changes.disconnect()
    cancelAnimationFrame(frameId)
  }
})
