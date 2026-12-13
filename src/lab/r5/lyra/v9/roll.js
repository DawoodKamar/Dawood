import {snap,move as handoff,glide,clickEase} from './motion.js'
// Movement only changes the register. The three real rates and dates are
// always visible. The loop at the top is fixed in the O.
export function counter({listen, reduced, tick, signal, delay, media, dated}) {
  const meter=document.querySelector('.meter')
  const body=meter.querySelector('.machine'), lift=body.querySelector('.lift')
  const dials=meter.querySelector('.dial'),scale=meter.querySelector('.scale')
  const spokes=Array.from(body.querySelectorAll('.wheel')),buttons=Array.from(meter.querySelectorAll('[data-rate]'))
  const counts=buttons.map(b=>+b.dataset.rate)
  const needle=scale.querySelector('.needle')
  const help=meter.querySelector('#scrub-help'), hint=help.querySelector('span'), prompt=hint.textContent
  const link=meter.querySelector('.receipt'), receipt=link.querySelector('span')
  const shadow=body.querySelector('.under')
  const selected=meter.querySelector('[data-selected]')
  const glint=body.querySelector('.glint')
  const measure=scale.querySelector('[data-measure]'),monthLabel=scale.querySelector('[data-month]')
  const units=measure.textContent
  const clamp=(n,min=0,max=2)=>Math.max(min,Math.min(n,max))
  let index=2, value=2, raf=0, drag=null, active=-1, clickTimer=0, skipClick=false
  let moves=[], key='', holdTimer=0, holding=false, saved=2
  let swingFrame=0, lean=0, lastRow=-1
  function angle(a){
    lean=a
    lift.style.setProperty('--lean',a+'deg')
  }
  function coast(speed){
    cancelAnimationFrame(swingFrame)
    if(reduced()){ angle(0);return }
    // The pull rotates the mass around the wire. A faster pull adds a
    // deflection independent of the three stops. An idle finger stays put.
    const first=clamp(-speed*5,-6.3,6.3)
    angle(first)
    const then=performance.now()
    function decay(t){
      const progress=clamp((t-then)/snap,0,1)
      angle(first*(1-clickEase(progress,.12)))
      if(progress<1)swingFrame=requestAnimationFrame(decay)
    }
    swingFrame=requestAnimationFrame(decay)
  }
  function roll(r){
    const v=clamp(r)
    const nearest=Math.round(v)
    const manual=meter.hasAttribute('data-choice')
    // The opening sequence is continuous. During a drag the lever and
    // needle follow the hand, while each ratchet lands on a real number.
    // A hand resting midway must not leave two half-numbers in the glass.
    let row=nearest
    if(!manual){
      const i=Math.min(1,Math.floor(v))
      const t=clamp((v-i-.17)/.66,0,1)
      row=i+t*t*(3-2*t)
    }
    if(row!==lastRow){
      for(let j=1;j<3;j++)spokes[j].style.transform='translate3d(0,'+(-100*row)+'%,0)'
      lastRow=row
    }
    needle.style.setProperty('--bearing',(22-v*22)+'deg')
    lift.style.setProperty('--sweep',((2-clamp(r,-.08,2.08))/2).toString())
    shadow.style.setProperty('--spill',((v-1)*11)+'%')
    // Keep the published comparison intact during the opening roll.
    // The first intentional pull turns it into a single live reading.
    const label=String(counts[manual?nearest:2])
    if(selected.textContent!==label)selected.textContent=label
    const reading=manual?label+' forms per 1,000':units
    if(measure.textContent!==reading)measure.textContent=reading
    if(nearest!==active){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===nearest)))
      body.setAttribute('aria-label',counts[nearest]+' form submissions per 1,000 page views. Next reading.')
      if(drag?.lock)tick(660+nearest*170)
      active=nearest
      markMonth()
    }
    value=r
  }
  function press(){
    if(reduced())return
    clearTimeout(clickTimer)
    body.classList.add('is-press')
    clickTimer=delay(()=>body.classList.remove('is-press'),122)
  }
  function pause(){
    cancelAnimationFrame(raf)
    moves.forEach(a=>a.cancel())
    moves=[]
  }
  function reflections(){
    const animate=(el,frames,duration)=>moves.push(el.animate(frames,{duration,easing:glide}))
    animate(shadow,[{transform:'scaleX(.76)',opacity:.6},{transform:'scaleX(.87)',opacity:1}],snap)
    animate(glint,[{transform:'translateX(-83%)',opacity:0},{opacity:.8,offset:.33},{opacity:0,transform:'translateX(96%)'}],handoff)
  }
  function markMonth(){
    monthLabel.textContent=holding?' · Release to replay':
      link.hidden||active!==index?'':' · '+receipt.textContent+' ↓'
  }
  function adjustHint(){
    hint.textContent=holding?'Release to replay':prompt
    help.hidden=Boolean(receipt.textContent)&&!holding
    link.hidden=!help.hidden
    markMonth()
  }
  function settle(i,replay=false,chosen=true){
    pause()
    index=clamp(i)
    if(chosen){
      meter.dataset.choice=''
      const month=dated(counts[index])
      receipt.textContent=month
      link.setAttribute('aria-label','See '+month+' capture')
    }
    adjustHint()
    cancelAnimationFrame(swingFrame)
    const initialLean=lean
    const first=value
    const destination=index
    if(!replay||holding)tick(790+destination*145)
    if(reduced()){
      angle(0)
      roll(destination)
      lift.style.transform=''
      return
    }
    const pair=replay&&Math.abs(destination-first)>1.15
    const duration=pair?handoff:snap
    reflections()
    let then
    function frame(now){
      then??=now
      const t=clamp((now-then)/duration,0,1)
      if(initialLean)angle(initialLean*(1-clickEase(clamp((now-then)/snap,0,1),.15)))
      if(pair){
        // Two short movements with a pause on the observed middle value.
        // The same path runs back to the first reading while held.
        if(t<.39)roll(first+(1-first)*clickEase(t/.39))
        else if(t<.55)roll(1)
        else roll(1+(destination-1)*clickEase((t-.55)/.45))
      }else roll(first+(destination-first)*clickEase(t))
      if(t<1)raf=requestAnimationFrame(frame)
      else roll(destination)
    }
    raf=requestAnimationFrame(frame)
  }
  function arm(){
    saved=index
    holdTimer=setTimeout(()=>{
      meter.dataset.choice=''
      holding=true
      body.classList.add('is-held')
      settle(0,true,false)
    },snap)
  }
  function release(cancel=false){
    clearTimeout(holdTimer)
    if(!holding)return false
    holding=false
    body.classList.remove('is-held')
    if(!cancel)tick(970)
    settle(cancel?saved:2,!cancel,!cancel)
    return true
  }
  function startDrag(e){
    if(!e.isPrimary||e.button!==0||drag||key)return
    const x=e.clientX
    drag={id:e.pointerId,x,y:e.clientY,p:value,time:e.timeStamp,previous:x,v:0,lock:false,origin:e.currentTarget}
    if(e.currentTarget===body){
      body.setPointerCapture(e.pointerId)
      arm()
    }
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id||holding)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.lock){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>5){clearTimeout(holdTimer);drag=null;return}
      if(Math.abs(dx)<4)return
      clearTimeout(holdTimer)
      pause()
      drag.origin.setPointerCapture(e.pointerId)
      drag.lock=true
      meter.dataset.choice=''
      receipt.textContent=''
      adjustHint()
      meter.classList.add('is-drag')
      drag.width=scale.getBoundingClientRect().width*.724
      drag.p=value
    }
    // On some mice pointerdown and the first move share a timestamp.
    // Give that first sample a frame so a slow pull starts gently.
    const dt=Math.max(drag.previous===drag.x?1000/60:1,e.timeStamp-drag.time)
    const newV=clamp((e.clientX-drag.previous)/dt,-3,3)
    drag.v=.53*drag.v+.47*newV
    drag.previous=e.clientX;drag.time=e.timeStamp
    coast(drag.v)
    const p=clamp(drag.p+dx*2/drag.width,-.08,2.08)
    roll(reduced()?Math.round(p):p)
  }
  function stopDrag(e){
    if(e.type==='lostpointercapture'&&e.target!==drag?.origin)return
    if(!drag||e.pointerId!==drag.id)return
    const d=drag
    drag=null
    meter.classList.remove('is-drag')
    const ended=release(e.type!=='pointerup')
    if(!d.lock&&!ended)return
    skipClick=true
    delay(()=>skipClick=false,0)
    if(ended)return
    const v=e.timeStamp-d.time<=120?clamp(d.v*150/d.width,-.78,.78):0
    settle(e.type==='pointercancel'?index:Math.round(value+v),false,e.type!=='pointercancel')
  }
  for(const src of [body,dials]){
    listen(src,'pointerdown',startDrag)
    listen(src,'pointermove',move)
    for(const e of ['pointerup','pointercancel','lostpointercapture'])listen(src,e,stopDrag)
    listen(src,'click',e=>{if(skipClick){e.preventDefault();e.stopImmediatePropagation()}},{capture:true})
  }
  listen(window,'pointerup',stopDrag)
  listen(window,'pointercancel',stopDrag)
  listen(body,'contextmenu',e=>{if(drag||holding)e.preventDefault()})
  listen(link,'click',()=>dated(counts[index]))
  listen(body,'click',()=>{press();settle((index+1)%3)})
  listen(scale,'click',e=>{
    const r=scale.getBoundingClientRect()
    settle(Math.round(((e.clientX-r.x)/r.width-.138)*2/.724));press()
  })
  function keys(e,i,focus){
    const n={ArrowRight:i+1,ArrowUp:i+1,ArrowDown:i-1,ArrowLeft:i-1,Home:0,End:2}[e.key]
    if(n===undefined)return
    e.preventDefault()
    if(focus)buttons[clamp(n)].focus({preventScroll:true})
    press();settle(n)
  }
  buttons.forEach((b,i)=>{
    listen(b,'click',()=>{press();settle(i)})
    listen(b,'keydown',e=>keys(e,i,true))
  })
  listen(media,'change',()=>{
    if(reduced()){
      pause()
      cancelAnimationFrame(swingFrame)
      angle(0)
      lift.style.transform=''
      roll(index)
    }
  })
  function cancelHold(){
    key=''
    release(true)
  }
  listen(body,'blur',()=>{if(key)cancelHold()})
  listen(window,'blur',()=>{
    if(drag?.lock)settle(index,false,false)
    drag=null
    meter.classList.remove('is-drag')
    cancelHold()
  })
  listen(body,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat&&!drag&&!key){key=e.key;arm()}
    }else if(e.key==='Escape'&&key)cancelHold()
    else if(!key)keys(e,index,false)
  })
  listen(body,'keyup',e=>{
    if(e.key!==key)return
    key=''
    if(!release()){press();settle((index+1)%3)}
  })
  if(!reduced()&&!location.hash&&scrollY<20){
    roll(0);settle(2,true,false)
  } else roll(2)
  signal.addEventListener('abort',()=>{clearTimeout(holdTimer);cancelAnimationFrame(swingFrame);pause()})
  // A dated plate can move the upper scale only to a published reading.
  return count=>{
    const matched=counts.indexOf(count)
    if(matched<0)return
    pause()
    cancelAnimationFrame(swingFrame)
    angle(0)
    index=matched
    meter.dataset.choice=''
    receipt.textContent=dated(count,false)
    link.setAttribute('aria-label','See '+receipt.textContent+' capture')
    adjustHint()
    roll(matched)
  }
}
