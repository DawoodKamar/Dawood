// Movement only changes the register. The three real rates and dates are
// always visible. The loop at the top is fixed in the O on wider layouts.
export function counter({listen, reduced, tick, signal, delay, media}) {
  const meter=document.querySelector('.meter')
  const body=meter.querySelector('.machine'), lift=body.querySelector('.lift')
  const dials=meter.querySelector('.dial'),scale=meter.querySelector('.scale')
  const spokes=Array.from(body.querySelectorAll('.wheel')),buttons=Array.from(meter.querySelectorAll('[data-rate]'))
  const counts=buttons.map(b=>+b.dataset.rate)
  const shadow=body.querySelector('.under')
  const glint=body.querySelector('.glint')
  const wide=matchMedia('(min-width:901px)')
  const clamp=(n,min=0,max=2)=>Math.max(min,Math.min(n,max))
  let index=2, value=2, raf=0, drag=null, active=-1, clickTimer=0, skipClick=false
  let hand=0, moves=[]
  function roll(r){
    const v=clamp(r), i=Math.min(1,Math.floor(v))
    const n=counts[i]+(counts[i+1]-counts[i])*(v-i)
    const unit=n%10
    const tens=Math.floor(n/10)+Math.max(0,unit-9)
    const pos=[0,tens,unit]
    for(let j=1;j<3;j++)spokes[j].style.transform='translate3d(0,'+(-100*(10+pos[j]))+'%,0)'
    dials.style.setProperty('--cursor',v*50+'%')
    const nearest=Math.round(v)
    if(nearest!==active){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===nearest)))
      body.setAttribute('aria-label',counts[nearest]+' form submissions per 1,000 page views. Next reading.')
      if(drag)tick(660+nearest*170)
      active=nearest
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
  function swing(initial,force){
    const start=hand||(initial?7:force)
    const effects=[]
    for(let i=0;i<=30;i++){
      const t=i/30
      const v=start*Math.exp(-4.45*t)*Math.cos(10.6*t)*(1-t*t)
      const x=wide.matches?0:Math.abs(v)*-.12
      effects.push({transform:'translateY('+x+'%) rotate('+v+'deg)'})
    }
    hand=0
    lift.style.transform=''
    const animate=(el,frames,duration)=>moves.push(el.animate(frames,{duration,easing:'linear'}))
    animate(lift,effects,800)
    animate(shadow,[{transform:'scaleX(.76)',opacity:.6},{transform:'scaleX(.87)',opacity:1}],320)
    animate(glint,[{transform:'translateX(-83%)',opacity:0},{opacity:.8,offset:.33},{opacity:0,transform:'translateX(96%)'}],800)
  }
  function settle(i,initial=false){
    pause()
    index=clamp(i)
    const first=value
    const destination=index
    if(!initial)tick(790+destination*145)
    if(reduced()){
      roll(destination)
      lift.style.transform=''
      return
    }
    const duration=initial?930:320
    swing(initial,Math.sign(first-destination)*2.4)
    let then
    const ease=t=>1-(1-t)**3
    function frame(now){
      then??=now
      const t=clamp((now-then)/duration,0,1)
      if(initial){
        // Two short movements with a pause on the observed middle value.
        const v=t<.41?ease(t/.41):t<.52?1:1+ease((t-.52)/.48)
        roll(v)
      }else roll(first+(destination-first)*ease(t))
      if(t<1)raf=requestAnimationFrame(frame)
      else roll(destination)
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
      pause()
      drag.origin.setPointerCapture(e.pointerId)
      drag.lock=true
      meter.classList.add('is-drag')
      drag.width=scale.getBoundingClientRect().width
      drag.p=value
    }
    const dt=Math.max(1,e.timeStamp-drag.time)
    const newV=clamp((e.clientX-drag.previous)/dt,-3,3)
    drag.v=.53*drag.v+.47*newV
    drag.previous=e.clientX;drag.time=e.timeStamp
    const p=clamp(drag.p+dx*2/drag.width,-.12,2.12)
    if(!reduced()){
      hand=clamp(-dx*.045,-7.2,7.2)
      lift.style.transform='rotate('+hand+'deg)'
    }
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
    const v=e.timeStamp-d.time<85?clamp(d.v*150/d.width,-.78,.78):0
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
      lift.style.transform=''
      roll(index)
    }
  })
  listen(body,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault()
      if(!e.repeat){press();settle((index+1)%3)}
    }else keys(e,index,false)
  })
  if(!reduced()&&!location.hash&&scrollY<20){
    roll(0);settle(2,true)
  } else roll(2)
  signal.addEventListener('abort',pause)
}
