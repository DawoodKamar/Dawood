import {snap,move as handoff,expo} from './motion.js'
// Sample the actual 2,000 × 1,028 image, including for the little two-pixel
// ruler. The loupe illustrates scale. It does not claim to run a live diff.
export function launch({listen,reduced,tick,signal,media}){
  const checks=document.querySelector('.checks')
  const button=checks.querySelector('.replay')
  const image=button.querySelector('.neo')
  const film=button.querySelector('.photograph')
  const lens=button.querySelector('.lens')
  const glass=lens.querySelector('.glass')
  const paper=lens.querySelector('canvas')
  const label=button.querySelector('.replay-label')
  const status=checks.querySelector('[data-result]')
  const ctx=paper.getContext('2d',{alpha:false})
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const titleX=342/2000, titleY=500/1028
  let x=reduced()?titleX:.615, y=reduced()?titleY:.414, factor=0, enclosing=0, side=0, width=0, height=0
  let frame=0, ready=false, zoom=false, manual=false, held=null, stopClick=false, pending=false
  const stop=()=>cancelAnimationFrame(frame)
  function draw(){
    if(!ready||!width||!image.naturalWidth)return
    const w=image.naturalWidth,h=image.naturalHeight
    // At the second stop the lens shows exactly twenty image pixels across.
    // Drawing on integer boundaries keeps the two engraved ticks accurate.
    const area=Math.round(Math.max(20,side*w/(width*2.85))**(1-factor)*20**factor)
    const fx=Math.round(w*x),fy=Math.round(h*y)
    const r=paper.width
    ctx.imageSmoothingEnabled=factor<.85
    ctx.fillStyle='#f2f4f8'
    ctx.fillRect(0,0,r,r)
    ctx.drawImage(image,fx-Math.floor(area/2),fy-Math.floor(area/2),area,area,0,0,r,r)
    if(factor===1){
      ctx.fillStyle='rgba(7,28,64,.16)'
      for(let i=1;i<20;i++){
        const line=i*r/20
        ctx.fillRect(line,0,2,r)
        ctx.fillRect(0,line,r,2)
      }
    }
    // The bezel stays inside the viewport even when inspecting an edge.
    const dx=clamp(x*width,enclosing*.42,width-enclosing*.42)
    const dy=clamp(y*height,enclosing*.32,height-enclosing*.32)
    lens.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px)'
  }
  function measure(){
    width=film.clientWidth; height=film.clientHeight
    enclosing=lens.offsetWidth; side=glass.offsetWidth
    draw()
  }
  function reveal(){
    if(!image.complete||!image.naturalWidth||signal.aborted)return
    ready=true
    button.dataset.ready=''
    measure()
    if(pending)run()
  }
  const visible=()=>!checks.checkVisibility || checks.checkVisibility({contentVisibilityAuto:true})
  if(image.complete){if(visible())reveal()}
  else listen(image,'load',()=>{if(visible())reveal()})
  const watch=new ResizeObserver(()=>{if(visible()){if(!ready)reveal();else measure()}})
  watch.observe(film)
  function transition(duration,step){
    stop()
    if(reduced()){step(1);draw();return}
    let then
    function move(time){
      then??=time
      const t=clamp((time-then)/duration,0,1)
      step(t);draw()
      if(t<1)frame=requestAnimationFrame(move)
    }
    frame=requestAnimationFrame(move)
  }
  function toggle(){
    manual=true
    tick(zoom?670:1090)
    zoom=!zoom
    button.setAttribute('aria-pressed',String(zoom))
    label.textContent=zoom?'Zoom out':'Inspect two pixels'
    status.textContent=zoom?'Two screenshot pixels.':'Normal magnification.'
    const initial=factor
    transition(snap,t=>{factor=initial+((zoom?1:0)-initial)*expo(t)})
  }
  function place(fx,fy){
    manual=true
    stop()
    factor=zoom?1:0
    x=clamp(fx,0,1); y=clamp(fy,0,1)
    draw()
  }
  function follow(e){
    const box=film.getBoundingClientRect()
    place((e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height)
  }
  listen(film,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    stopClick=false
    held={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
    film.setPointerCapture(e.pointerId)
    follow(e)
  })
  listen(film,'pointermove',e=>{
    if(held?.id===e.pointerId){
      if(Math.hypot(held.x-e.clientX,held.y-e.clientY)>4)held.moved=true
      follow(e)
    }else if(e.pointerType==='mouse'&&!e.buttons&&(e.movementX||e.movementY))follow(e)
  })
  function release(e){
    if(!held||e.pointerId!==held.id||e.type==='lostpointercapture'&&e.target!==film)return
    stopClick=held.moved
    held=null
  }
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])listen(film,kind,release)
  listen(button,'click',e=>{
    if(stopClick&&film.contains(e.target)&&e.detail){stopClick=false;return}
    toggle()
  })
  listen(button,'keydown',e=>{
    const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!v||!ready)return
    e.preventDefault()
    const step=e.shiftKey?110:zoom?1:28
    place(x+step*v[0]/image.naturalWidth,y+step*v[1]/image.naturalHeight)
  })
  listen(media,'change',()=>{if(reduced()){stop();factor=zoom?1:0;draw()}})
  signal.addEventListener('abort',()=>{stop();watch.disconnect()})
  function run(){
    if(!ready&&image.complete&&image.naturalWidth)reveal()
    pending=!ready
    if(manual||reduced()||pending)return
    const sx=x,sy=y
    transition(handoff,t=>{
      const k=expo(t)
      x=sx+(titleX-sx)*k
      y=sy+(titleY-sy)*k-.12*Math.sin(Math.PI*t)
    })
  }
  return {checks,run}
}
