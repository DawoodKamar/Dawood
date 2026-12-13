import {onPage, reduced, sound} from '../../../r3/shared/chrome.js'

onPage('lyra-v1', () => {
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
  const ease='cubic-bezier(.18,.86,.2,1)'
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

  // The readout is continuous during a drag. Only the three measured
  // quarters can be selected. Nothing between them becomes a data point.
  const meter=$('.meter'),body=$('.machine'),lift=$('.lift'),dials=$('.dial'),scale=$('.scale')
  const spokes=all('.wheel'),buttons=all('[data-rate]'),counts=buttons.map(b=>+b.dataset.rate)
  const shadow=$('.under')
  let index=2, value=2, target=2, raf=0, drag=null, last=2, clickTimer=0, skipClick=false
  function roll(r){
    const v=clamp(r,0,2), i=Math.min(1, Math.floor(v))
    const n=counts[i]+(counts[i+1]-counts[i])*(v-i)
    const unit=n%10
    const tens=Math.floor(n/10)+Math.max(0,unit-9)
    const nums=[0,tens,unit]
    for(let j=1;j<3;j++)spokes[j].style.transform='translate3d(0,'+(-100*(10+nums[j]))+'%,0)'
    dials.style.setProperty('--cursor',v*50+'%')
    const nearest=Math.round(v)
    if(nearest!==last){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===nearest)))
      $('.count').textContent=counts[nearest]+' '
      if(drag)tick(660+nearest*170)
      last=nearest
    }
    value=r
  }
  function press(){
    if(reduced())return
    clearTimeout(clickTimer)
    body.classList.add('is-press')
    clickTimer=delay(()=>body.classList.remove('is-press'),110)
  }
  function settle(i, initial=false){
    cancelAnimationFrame(raf)
    target=clamp(i,0,2)
    index=target
    const start=value
    const dest=target
    const duration=initial?800:Math.max(320,Math.min(510,Math.abs(target-value)*300))
    let then
    if(!initial)tick(890+target*90)
    if(reduced()){
      roll(dest)
      lift.style.transform=''
      return
    }
    const from=lift.style.transform||'none'
    lift.style.transform=''
    lift.getAnimations().forEach(a=>a.cancel())
    lift.animate(initial?[
      {transform:'translate(4%, -5%) rotate(13deg) scale(.91)'},
      {transform:'translate(0,0) rotate(-1deg) scale(1.01)',offset:.73},
      {transform:'none'}
    ]:[{transform:from},{transform:'none'}], {duration:initial?800:320,easing:ease})
    if(initial)shadow.animate([{transform:'scaleX(.63)',opacity:.3},{transform:'scaleX(.87)',opacity:1}],{duration:800,easing:ease})
    function frame(now){
      then??=now
      const t=clamp((now-then)/duration,0,1)
      roll(start+(dest-start)*(1-(1-t)**(initial?2.5:3.5)))
      if(t<1)raf=requestAnimationFrame(frame)
      else roll(dest)
    }
    raf=requestAnimationFrame(frame)
  }
  function startDrag(e){
    if(!e.isPrimary||e.button!==0||drag)return
    const x=e.clientX
    drag={id:e.pointerId,x,y:e.clientY,p:value,time:e.timeStamp,previous:x,v:0,lock:false,origin:e.currentTarget}
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.lock){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>5){drag=null;return}
      if(Math.abs(dx)<4)return
      cancelAnimationFrame(raf)
      drag.origin.setPointerCapture(e.pointerId)
      drag.lock=true
      meter.classList.add('is-drag')
      lift.getAnimations().forEach(a=>a.cancel())
      drag.width=scale.getBoundingClientRect().width
      drag.p=value
    }
    const dt=Math.max(1,e.timeStamp-drag.time)
    const newV=clamp((e.clientX-drag.previous)/dt,-3,3)
    drag.v=.53*drag.v+.47*newV
    drag.previous=e.clientX;drag.time=e.timeStamp
    const p=clamp(drag.p+dx*2/drag.width,-.16,2.16)
    if(!reduced()) lift.style.transform='translateX('+clamp(dx*.07,-20,20)+'px) rotate('+clamp(dx*.03,-6,6)+'deg) scale(.985)'
    roll(reduced()?Math.round(p):p)
  }
  function stopDrag(e){
    if(e.type==='lostpointercapture'&&e.target!==drag?.origin)return
    if(!drag||e.pointerId!==drag.id)return
    const d=drag
    drag=null
    meter.classList.remove('is-drag')
    if(!d.lock)return
    skipClick=true
    delay(()=>skipClick=false,0)
    const v=e.timeStamp-d.time<95?clamp(d.v*155/d.width,-.87,.87):0
    settle(e.type==='pointercancel'?index:Math.round(value+v))
  }
  for(const src of [body,dials]){
    listen(src,'pointerdown',startDrag)
    listen(src,'pointermove',move)
    for(const e of ['pointerup','pointercancel','lostpointercapture'])listen(src,e,stopDrag)
    listen(src,'click',e=>{if(skipClick){e.preventDefault();e.stopImmediatePropagation()}},{capture:true})
  }
  listen(window,'pointerup',stopDrag)
  listen(window,'pointercancel',stopDrag)
  listen(body,'click',()=>{press();settle((index+1)%3)})
  listen(scale,'click',e=>{
    const r=scale.getBoundingClientRect()
    settle(Math.round((e.clientX-r.x)*2/r.width));press()
  })
  buttons.forEach((b,i)=>{
    listen(b,'click',()=>{press();settle(i)})
    listen(b,'keydown',e=>{
      const n={ArrowRight:i+1,ArrowUp:i+1,ArrowDown:i-1,ArrowLeft:i-1,Home:0,End:2}[e.key]
      if(n===undefined)return
      e.preventDefault()
      buttons[clamp(n,0,2)].focus({preventScroll:true})
      press();settle(n)
    })
  })
  listen(media,'change',()=>{if(reduced())settle(index)})
  if(!reduced()&&!location.hash&&scrollY<20){
    roll(0);settle(2,true)
  } else roll(2)
  listen(body,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat){press();settle((index+1)%3)}
    }
  })
  // Captures remain actual, dated images. Enlarge opens the original aspect
  // ratio, including the complete archived form on small screens.
  const archive=$('.archive'),screens=all('[data-view]'),legends=all('[data-legend]')
  const modal=$('.enlarged'),captured=$('.captured')
  let which=0,manual=false,activeAnimations=[]
  function showScreen(n,dir=1){
    const prev=which
    which=(n+screens.length)%screens.length
    activeAnimations.forEach(a=>a.cancel())
    activeAnimations=[]
    screens.forEach((el,k)=>{
      const live=k===which
      el.inert=!live
      el.style.zIndex=live?'2':k===prev?'1':'0'
      legends[k].hidden=!live
    })
    if(prev===which||reduced())return
    for(const [el,from,to] of [[screens[prev],0,dir*-100],[screens[which],dir*100,0]]){
      activeAnimations.push(el.animate([{transform:'translateY('+from+'%)'},{transform:'translateY('+to+'%)'}],{duration:520,easing:ease}))
    }
  }
  showScreen(0);archive.classList.add('ready')
  all('[data-step]').forEach(b=>listen(b,'click',()=>{
    const step=Number(b.dataset.step)
    manual=true;tick();showScreen(which+step,step)
  }))
  screens.forEach(el=>listen(el,'click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!modal.showModal)return
    e.preventDefault();manual=true
    const img=$('img',el).cloneNode()
    img.loading='eager'
    captured.replaceChildren(img)
    modal.showModal()
    captured.scrollLeft=(captured.scrollWidth-captured.clientWidth)/2
  }))
  listen($('.close'),'click',()=>modal.close())
  listen(modal,'click',e=>{if(e.target===modal||e.target===captured||e.target.tagName==='IMG') modal.close()})
  const checks=$('.checks'),replay=$('.replay')
  let replayTimer=0
  function run(){
    if(reduced()){
      const text=$('span',replay)
      clearTimeout(replayTimer)
      text.textContent='33 pages checked'
      replayTimer=delay(()=>text.textContent='Replay the checks',1600)
      return
    }
    checks.classList.remove('run')
    void checks.offsetWidth
    checks.classList.add('run')
    clearTimeout(replayTimer)
    replayTimer=delay(()=>checks.classList.remove('run'),980)
  }
  listen(replay,'click',()=>{tick(900);run()})
  const changes=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      changes.unobserve(entry.target)
      if(reduced())continue
      if(entry.target===archive)delay(()=>{if(!manual)showScreen(1)},600)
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
    cancelAnimationFrame(raf)
    cancelAnimationFrame(frameId)
    if(modal.open)modal.close()
  }
})
