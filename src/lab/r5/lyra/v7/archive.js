import {snap,move as handoff,glide} from './motion.js'
// The archive rolls on a scheduled change and on a button press. On a phone
// the film also tracks a fingertip horizontally. Native vertical scroll wins.
export function evidence({listen,reduced,tick,delay,signal,media}) {
  const archive=document.querySelector('.archive')
  const frame=archive.querySelector('.window')
  const screens=Array.from(frame.querySelectorAll('[data-view]'))
  const legends=Array.from(archive.querySelectorAll('[data-legend]'))
  const modal=document.querySelector('.enlarged')
  const captured=modal.querySelector('.captured')
  let which=0, manual=false, effects=[], drag=null, suppress=false
  const wrap=n=>(n+screens.length)%screens.length
  function stop(){
    effects.forEach(a=>a.cancel())
    effects=[]
    screens.forEach(el=>{el.style.transform=''})
  }
  function select(n,dir=1,dx=null,instant=false,automatic=false){
    const previous=which
    const refocus=document.activeElement===screens[which]
    which=wrap(n)
    stop()
    screens.forEach((el,k)=>{
      const live=k===which
      el.inert=!live
      el.style.zIndex=live?'2':k===previous?'1':'0'
      legends[k].hidden=!live
    })
    if(refocus)screens[which].focus({preventScroll:true})
    if(reduced()||instant)return
    const move=(el,from,to)=>{
      const pos=p=>'translate'+(dx===null?'Y':'X')+'('+p+'%)'
      effects.push(el.animate([{transform:pos(from)},{transform:pos(to)}],{duration:automatic?handoff:snap,easing:glide}))
    }
    if(previous!==which){
      move(screens[previous],dx||0,-dir*100)
      move(screens[which],dir*100+(dx||0),0)
    }else if(dx){
      move(screens[which],dx,0)
      move(screens[wrap(which+dir)],dir*100+dx,dir*100)
    }
  }
  function change(dir){
    manual=true
    tick()
    select(which+dir,dir)
  }
  listen(archive,'focusin',()=>manual=true)
  archive.querySelectorAll('[data-step]').forEach(b=>listen(b,'click',()=>change(Number(b.dataset.step))))
  listen(frame,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    change(e.key==='ArrowRight'?1:-1)
  })
  listen(frame,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    manual=true
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,moving:false,dx:0}
  })
  listen(frame,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    if(!drag.moving){
      if(Math.abs(y)>Math.abs(x)&&Math.abs(y)>4){drag=null;return}
      if(Math.abs(x)<6)return
      stop()
      frame.setPointerCapture(e.pointerId)
      drag.width=frame.getBoundingClientRect().width
      drag.moving=true
    }
    const d=drag.dx=Math.max(-100,Math.min(100,100*x/drag.width))
    const dir=drag.dir=x<0?1:-1
    if(reduced())return
    screens.forEach((el,k)=>{
      const near=k===wrap(which+dir)
      el.style.zIndex=k===which?'2':near?'1':'0'
      el.style.transform='translateX('+(k===which?d:near?d+dir*100:100)+'%)'
    })
  })
  function release(e){
    if(e.type==='lostpointercapture'&&e.target!==frame)return
    if(!drag||drag.id!==e.pointerId)return
    const {moving,start,dx,dir}=drag
    drag=null
    if(!moving)return
    suppress=true
    delay(()=>suppress=false,0)
    const advance=e.type==='pointerup' && Math.abs(dx)>(e.timeStamp-start<320?8:20)
    if(advance)tick()
    select(which+(advance?dir:0),dir,dx)
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(frame,type,release)
  listen(frame,'dragstart',e=>e.preventDefault())
  screens.forEach(el=>listen(el,'click',e=>{
    if(suppress){e.preventDefault();return}
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!modal.showModal)return
    e.preventDefault()
    manual=true
    const img=el.querySelector('img').cloneNode()
    img.loading='eager'
    captured.replaceChildren(img)
    modal.showModal()
    captured.focus({preventScroll:true})
    captured.scrollLeft=(captured.scrollWidth-captured.clientWidth)/2
  }))
  listen(modal.querySelector('.close'),'click',()=>modal.close())
  listen(modal,'click',e=>{if(e.target===modal||e.target===captured||e.target.tagName==='IMG') modal.close()})
  listen(media,'change',stop)
  signal.addEventListener('abort',()=>{stop();if(modal.open)modal.close()})
  select(0)
  archive.classList.add('ready')
  // A chosen quarter pins its own dated capture. Ordinary reading still
  // turns once from the site at joining to the form on the homepage.
  function dated(count){
    const n=screens.findIndex(s=>Number(s.dataset.proof)===count)
    if(n<0)return ''
    manual=true
    select(n,1,null,true)
    return legends[n].querySelector('strong').textContent
  }
  return {archive,dated,next:()=>{if(!manual&&!reduced())select(1,1,null,false,true)}}
}
