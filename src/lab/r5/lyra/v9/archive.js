import {snap,glide} from './motion.js'

// The counter and date arm share three real readings. There are also two
// dated captures without a measured quarter. Their stops turn only the arm.
export function evidence({listen,reduced,tick,signal,media}) {
  const archive=document.querySelector('.archive')
  const frame=archive.querySelector('.window')
  const faces=Array.from(frame.querySelectorAll('[data-view]'))
  const captions=Array.from(archive.querySelectorAll('[data-legend]'))
  const stops=Array.from(archive.querySelectorAll('[data-stop]'))
  const dial=archive.querySelector('.dates')
  const arm=dial.querySelector('.pin')
  const modal=document.querySelector('.enlarged')
  const captured=modal.querySelector('.captured')
  const expand=archive.querySelector('[data-open]')
  const clamp=x=>Math.max(0,Math.min(stops.length-1,x))
  let slot=0,spin=[],drag,ignore,reflect
  const cancel=()=>{
    spin.forEach(a=>a.cancel())
    spin=[]
  }
  const setAngle=angle=>arm.style.setProperty('--azimuth',angle+'deg')
  const angle=i=>14.4-7.2*i
  function select(n,direct=false){
    const was=slot
    slot=clamp(n)
    const focused=document.activeElement===faces[was]
    const from=Number.parseFloat(arm.style.getPropertyValue('--azimuth'))||0
    cancel()
    for(const [i,face] of faces.entries()){
      face.inert=i!==slot
      face.style.zIndex=i===slot?'2':'1'
      if(i===slot)captions[i].removeAttribute('aria-hidden')
      else captions[i].setAttribute('aria-hidden','true')
      stops[i].setAttribute('aria-pressed',String(i===slot))
    }
    const current=faces[slot], active=captions[slot]
    expand.setAttribute('aria-label','Full capture for '+active.querySelector('time').textContent)
    if(focused&&was!==slot)current.focus({preventScroll:true})
    setAngle(angle(slot))
    if(direct||reduced())return
    const roll=(el,frames)=>spin.push(el.animate(frames,{duration:snap,easing:glide}))
    if(!drag)roll(arm,[{transform:'rotate('+from+'deg)'},{transform:'rotate('+angle(slot)+'deg)'}])
    if(slot===was)return
    const sign=slot>was?1:-1
    // The incoming exposure rolls into the aperture, with the outgoing
    // plate still behind it. Nothing slides unless the reader turns the dial.
    roll(faces[was],[{visibility:'visible'},{visibility:'visible',transform:'translateY('+(-sign*12)+'%)'}])
    roll(current,[{transform:'translateY('+(sign*100)+'%)'},{transform:'translateY(0)'}])
    roll(active.querySelector('h2'),[{transform:'translateY('+(sign*15)+'%)',opacity:.35},{transform:'none',opacity:1}])
  }
  function turn(n){
    n=clamp(n)
    if(slot!==n)tick(670+n*90)
    select(n)
    const count=Number(faces[slot].dataset.proof)
    if(count)reflect?.(count)
  }
  function dated(count,show=true){
    const n=faces.findIndex(s=>Number(s.dataset.proof)===count)
    if(n<0)return ''
    if(show&&slot!==n)select(n,true)
    return captions[n].querySelector('time').textContent
  }
  function step(e,focus){
    const origin=focus?Number(e.target.closest('[data-stop]')?.dataset.stop??slot):slot
    const n={ArrowLeft:origin-1,ArrowRight:origin+1,Home:0,End:stops.length-1}[e.key]
    if(n===undefined)return
    e.preventDefault()
    turn(n)
    if(focus)stops[slot].focus({preventScroll:true})
  }
  listen(dial,'keydown',e=>step(e,true))
  listen(frame,'keydown',e=>step(e,false))
  function locate(e){
    const box=dial.getBoundingClientRect()
    return clamp((e.clientX-box.left)/box.width*5-.5)
  }
  function begin(e){
    if(!e.isPrimary||e.button!==0)return
    ignore=false
    drag={id:e.pointerId,root:e.currentTarget,x:e.clientX,y:e.clientY,width:e.currentTarget.clientWidth,origin:slot}
  }
  function pull(e){
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(!drag.locked){
      if(Math.abs(e.clientY-drag.y)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<5)return
      drag.root.setPointerCapture(e.pointerId)
      drag.locked=true
      cancel()
    }
    const n=drag.root===dial?locate(e):clamp(drag.origin-dx/(drag.width*.4))
    if(Math.round(n)!==slot)turn(Math.round(n))
    if(!reduced())setAngle(angle(n))
  }
  function end(e){
    if(drag?.id!==e.pointerId||e.type==='lostpointercapture'&&drag.root!==e.target)return
    const d=drag
    drag=null
    if(!d.locked)return
    ignore=true
    turn(e.type==='pointercancel'?d.origin:slot)
  }
  for(const root of [dial,frame]){
    listen(root,'pointerdown',begin)
    listen(root,'pointermove',pull)
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(root,name,end)
    listen(root,'click',e=>{
      if(ignore&&e.detail){e.preventDefault();e.stopImmediatePropagation();ignore=false}
    },{capture:true})
    listen(root,'dragstart',e=>e.preventDefault())
  }
  listen(dial,'click',e=>{
    const button=e.target.closest('[data-stop]')
    turn(button?Number(button.dataset.stop):Math.round(locate(e)))
  })
  function enlarge(e){
    if(e.currentTarget===frame&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!modal.showModal))return
    e.preventDefault()
    const original=faces[slot].querySelector('img')
    const img=original.cloneNode()
    img.loading='eager'
    captured.replaceChildren(img)
    modal.setAttribute('aria-label','Squirro, '+captions[slot].querySelector('time').textContent)
    modal.showModal()
    captured.focus({preventScroll:true})
    // Start a panned full capture at the same horizontal detail as the plate.
    const crop=getComputedStyle(original)
    const centre=(key,size)=>(parseFloat(crop.getPropertyValue(key))||size*.5)/size
    captured.scrollLeft=centre('--x',1440)*captured.scrollWidth-captured.clientWidth*.5
    captured.scrollTop=centre('--y',900)*captured.scrollHeight-captured.clientHeight*.5
  }
  listen(expand,'click',enlarge)
  listen(frame,'click',enlarge)
  listen(modal.querySelector('.close'),'click',()=>modal.close())
  listen(modal,'click',e=>{if(e.target===modal||e.target===captured||e.target.tagName==='IMG')modal.close()})
  listen(media,'change',cancel)
  signal.addEventListener('abort',()=>{cancel();if(modal.open)modal.close()})
  select(0,true)
  archive.classList.add('ready')
  return {archive,dated,sync:callback=>{reflect=callback}}
}
