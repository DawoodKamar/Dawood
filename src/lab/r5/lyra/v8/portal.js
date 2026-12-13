// Keep the shared router, return coordinates, sound, room reveals and focus.
// One live surface above the old/new snapshots carries the actual image past
// the page swap. Cover crops become measured rectangles before the flight.
import { reduced } from '../../../r3/shared/chrome.js'
import { move,snap,expo } from './motion.js'

const home='lyra-v8'
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
const mix=(a,b,k)=>a+(b-a)*k
const px=n=>n.toFixed(2)+'px'
const rect=el=>el?.getBoundingClientRect()
let current=null,entry=null

function photograph(id) {
  const link=document.querySelector('[data-door="'+id+'"]')
  const plate=link?.querySelector('[data-door-glimpse]')
  const img=plate?.querySelector('img')
  if(!img)return
  const row=rect(plate),box=rect(img)
  if(row.top>=innerHeight||row.bottom<=0||!box.width)return
  const [fx,fy]=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const ratio=img.naturalWidth/img.naturalHeight||Number(img.getAttribute("width"))/Number(img.getAttribute("height"))
  const w=Math.max(box.width,box.height*ratio),h=w/ratio
  const x=box.left+(box.width-w)*fx, y=box.top+(box.height-h)*fy
  return {id,src:img.currentSrc||img.src,ground:link.dataset.doorGround,
    x,y,w,h,top:row.top,bottom:innerHeight-row.bottom}
}

function van() {
  const r=rect(document.querySelector('[data-shot-a] img'))
  if(r?.width&&r.top<innerHeight&&r.bottom>0)return {x:r.x,y:r.y,w:r.width}
}

function target(pic,actual){
  const W=innerWidth,H=innerHeight
  if(pic.id==='workshop'){
    if(actual)return actual
    // Approximate the van's parked position while the room loads. Replace
    // it with the painted position after Astro has applied the room's CSS.
    const wide=W>=900&&W>=1.25*H
    const h=wide?H:Math.max(300,H*.48)
    const w=Math.max(W,h*16/9)
    return {x:clamp((wide?.78:.5)*W-(wide?.654:.58)*w,W-w,0),y:0,w}
  }
  // The other two rooms have different backgrounds. Fill the entire
  // viewport with a close view of the glass neck or the lid first.
  const k=Math.max(W/pic.w,H/pic.h)*(pic.id==='chemistry'?1.21:1.29)
  const w=pic.w*k,h=pic.h*k
  const fx=pic.id==='chemistry'?.716:.615
  return {x:clamp(W*.55-w*fx,W-w,0),y:clamp(H*.5-h*.47,H-h,0),w}
}

function surface(pic,out,actual){
  const host=document.querySelector('.r3-time')
  if(!host)return
  const layer=document.createElement('div')
  layer.dataset.lyraFilm=pic.id
  layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:112;view-transition-name:lyra-flight;background:'+pic.ground
  const paper=document.createElement('img')
  paper.alt=''
  paper.decoding='sync'
  paper.src=pic.src
  paper.style.cssText='position:absolute;inset:0 auto auto 0;max-width:none;transform-origin:0 0;width:'+px(pic.w)+';height:'+px(pic.h)
  // A cloned image may still need one decode, even when cached. The old
  // photograph underneath is preferable to a frame of bare ground.
  if(!paper.complete){
    layer.style.background='transparent'
    paper.onload=()=>layer.style.background=pic.ground
  }
  layer.append(paper)
  host.append(layer)
  const pieces=[['inset(21% 0 72%)',-14],['inset(65% 0 32%)',9]].map(([cut,slip])=>{
    const strip=document.createElement('div')
    strip.style.cssText='position:absolute;inset:0;clip-path:'+cut
    const clone=paper.cloneNode()
    strip.append(clone)
    layer.append(strip)
    return {strip,slip,clone}
  })
  const flight={layer,source:pic,scene:target(pic,actual),opened:0,expanded:0,frame:0}
  const then=performance.now()
  // Reserve the last part of the trip for the reveal. Reach the exact
  // target before the image starts losing opacity, in both directions.
  const stop=expo((move-snap)/move-.04)
  function draw(now) {
    if(reduced()){close(flight);return}
    const age=Math.max(0,now-then)
    const progress=clamp(age/move)
    const u=clamp(expo(progress)/stop)
    const k=out?1-u:u
    const {source,scene}=flight
    const x=mix(source.x,scene.x,k),y=mix(source.y,scene.y,k)
    const scale=mix(source.w,scene.w,k)/pic.w
    const pose='translate3d('+px(x)+','+px(y)+',0) scale('+scale+')'
    paper.style.transform=pose
    layer.style.clipPath='inset('+px(source.top*(1-k))+' 0 '+px(source.bottom*(1-k))+' 0)'
    if(pieces.length){
      if(age>=snap){
        pieces.splice(0).forEach(({strip})=>strip.remove())
      }else{
        const jump=1-expo(age/snap)
        for(const {strip,slip,clone} of pieces){
          clone.style.transform=pose
          strip.style.transform='translateX('+px(slip*jump)+')'
        }
      }
    }
    // On a slow connection the full photograph stays in place, regardless
    // of how much time the router needs to prepare the destination.
    // Some mobile browsers suspend animation frames during the swap. A
    // missed frame must never skip straight from the crop into the fade.
    if(u===1&&flight.opened&&!flight.expanded)flight.expanded=now
    const reveal=Math.max(then+move-snap,flight.expanded||Infinity)
    const fade=clamp((now-reveal)/snap)
    layer.style.opacity=String(1-expo(fade))
    if(fade===1){
      close(flight)
      // The portal is finished. Keep keyboard users on the exact door
      // even when the original room is still finishing its own reveal.
      if(out&&document.body.dataset.page===home&&document.activeElement===document.body){
        document.querySelector('[data-door="'+pic.id+'"]')?.focus({preventScroll:true})
      }
      return
    }
    if(progress<1||flight.opened)flight.frame=requestAnimationFrame(draw)
    else flight.frame=0
  }
  flight.reveal=()=>{
    flight.opened=performance.now()
    if(!flight.frame)flight.frame=requestAnimationFrame(draw)
  }
  draw(then)
  return flight
}

function close(flight){
  if(!flight)return
  cancelAnimationFrame(flight.frame)
  flight.layer.remove()
  if(current===flight)current=null
}

const travelRules=`
  html::view-transition-group(lyra-flight) { z-index:12; animation:none }
  html::view-transition-image-pair(lyra-flight) { isolation:auto }
  html::view-transition-new(lyra-flight) { animation:none; mix-blend-mode:normal }
  html::view-transition-old(lyra-flight),html::view-transition-old(r3-page) { opacity:0!important; animation:none }
  .r3-door .r3-door-edge { display:none!important }
  [data-door-state=closing] .plate { clip-path:none!important }
`

document.addEventListener('astro:before-preparation',e=>{
  close(current)
  if(!document.startViewTransition||reduced()||document.body.dataset.page!==home)return
  const link=e.sourceElement?.closest?.('[data-door]')
  const source=link&&photograph(link.dataset.door)
  if(!source)return
  entry={source,width:innerWidth,height:innerHeight}
  const flight=current=surface(source,false)
  e.signal?.addEventListener('abort',()=>close(flight),{once:true})
  // Fetch in parallel with the opening movement. Do the expensive swap
  // after the short stroke, when the plate already covers the viewport.
  const travel=new Promise(resolve=>setTimeout(resolve,snap))
  const load=e.loader
  e.loader=async()=>{
    try{
      await Promise.all([load(),travel])
      if(!e.newDocument?.body?.dataset.experience)close(flight)
    }catch(error){
      close(flight)
      throw error
    }
  }
})

document.addEventListener('astro:before-swap',e=>{
  const transition=e.viewTransition
  if(!transition?.ready||!document.startViewTransition||reduced()){close(current);return}
  const from=document.body.dataset,to=e.newDocument.body.dataset
  const trip=document.documentElement.dataset.r3Trip
  const out=trip==='out'&&from.experience&&to.page===home
  if(!out&&!(trip==='in'&&from.page===home&&to.experience&&current))return
  const room=out?from.experience:to.experience
  const previous=out&&room==='workshop'?van():null
  const style=e.newDocument.createElement('style')
  style.textContent=travelRules
  e.newDocument.head.append(style)
  let flight=out?null:current
  const position=()=>{
    if(out){
      // On return the restored page may still be waiting for its fonts
      // and lazy images. The departure crop is exact at the same size.
      const match=entry?.source.id===room&&entry.width===innerWidth&&entry.height===innerHeight
      const shot=match?entry.source:photograph(room)
      if(!shot)return
      if(!flight)flight=current=surface(shot,true,previous)
      else flight.source=shot
    }else if(room==='workshop'&&flight){
      flight.scene=target(flight.source,van())
    }
  }
  document.addEventListener('astro:after-swap',position,{once:true})
  document.addEventListener('astro:page-load',position,{once:true})
  const ready=()=>{position();flight?.reveal()}
  transition.ready.then(ready,ready)
  transition.finished.catch(()=>{}).then(()=>style.remove())
})
