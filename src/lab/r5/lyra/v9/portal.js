// The same optical crop covers both documents. Its decoded image goes
// into the incoming body before Astro restores its scroll position.
import { rememberLayout,restoreLayout,warmType,useType } from './layout.js'
import { reduced } from '../../../r3/shared/chrome.js'
import { move,snap,expo } from './motion.js'

const home='lyra-v9'
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
const mix=(a,b,k)=>a+(b-a)*k
const px=n=>n.toFixed(2)+'px'
const rect=el=>el?.getBoundingClientRect()
let current=null,entry=null,returning=false

function photograph(id,offstage=false) {
  const link=document.querySelector('[data-door="'+id+'"]')
  const plate=link?.querySelector('[data-door-glimpse]')
  const img=plate?.querySelector('img')
  if(!img)return
  const row=rect(plate),box=rect(img)
  if(!box.width||(!offstage&&(row.top>=innerHeight||row.bottom<=0)))return
  const [fx,fy]=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const ratio=img.naturalWidth/img.naturalHeight||Number(img.getAttribute("width"))/Number(img.getAttribute("height"))
  const w=Math.max(box.width,box.height*ratio),h=w/ratio
  const x=box.left+(box.width-w)*fx, y=box.top+(box.height-h)*fy
  return {id,src:img.currentSrc||img.src,ground:link.dataset.doorGround,
    row:link.closest('[data-door-row]').id,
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

function surface(pic,back,actual){
  const layer=document.createElement('div')
  layer.dataset.lyraFilm=pic.id
  layer.setAttribute('aria-hidden','true')
  layer.inert=true
  layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:135;contain:strict;will-change:opacity,clip-path'
  const paper=new Image()
  paper.alt=''
  paper.decoding='async'
  paper.src=pic.src
  paper.style.cssText='position:absolute;inset:0 auto auto 0;max-width:none;transform-origin:0 0;width:'+px(pic.w)+';height:'+px(pic.h)+';will-change:transform'
  layer.append(paper)
  // These two moving strips are the short slip in the image before it
  // locks into the room. They are gone by the time the plate fills it.
  const pieces=[['inset(21% 0 72%)',-14],['inset(65% 0 32%)',9]].map(([cut,slip])=>{
    const strip=document.createElement('div')
    strip.style.cssText='position:absolute;inset:0;clip-path:'+cut
    const clone=paper.cloneNode()
    strip.append(clone)
    layer.append(strip)
    return {strip,slip,clone}
  })
  const flight={layer,back,source:pic,scene:target(pic,actual),opened:0,expanded:0,frame:0}
  const begin=performance.now()
  const decoded=()=>{
    if(paper.naturalWidth)layer.style.background=pic.ground
  }
  if(paper.complete)decoded()
  else paper.addEventListener('load',decoded,{once:true})
  flight.decoded=paper.decode().then(decoded,()=>{
    if(!paper.naturalWidth)close(flight)
  })
  document.body.append(layer)
  document.documentElement.style.setProperty('view-transition-name','none','important')
  const stop=expo(snap/move)
  function draw(now){
    if(reduced()){close(flight);return}
    // Back starts on the actual room. Cover it with the same photograph
    // while loading, then contract only when the original row is in place.
    const age=back&&!flight.opened?0:Math.max(0,now-(back?flight.opened:begin))
    const progress=clamp(age/move)
    const u=clamp(expo(progress)/stop)
    const k=back?1-u:u
    const {source,scene}=flight
    const x=mix(source.x,scene.x,k),y=mix(source.y,scene.y,k)
    const scale=mix(source.w,scene.w,k)/pic.w
    const pose='translate3d('+px(x)+','+px(y)+',0) scale('+scale+')'
    paper.style.transform=pose
    layer.style.clipPath='inset('+px(source.top*(1-k))+' 0 '+px(source.bottom*(1-k))+' 0)'
    if(pieces.length){
      if(age>=snap)pieces.splice(0).forEach(({strip})=>strip.remove())
      else for(const {strip,slip,clone} of pieces){
        clone.style.transform=pose
        strip.style.transform='translateX('+px(slip*(1-expo(age/snap)))+')'
      }
    }
    if(u===1&&flight.opened&&!flight.expanded)flight.expanded=now
    const reveal=Math.max((back?flight.opened:begin)+move-snap,flight.expanded||Infinity)
    const fade=clamp((now-reveal)/snap)
    layer.style.opacity=String(1-expo(fade))
    if(fade===1){close(flight);return}
    if(progress<1||flight.opened)flight.frame=requestAnimationFrame(draw)
    else flight.frame=0
  }
  flight.reveal=()=>{
    flight.opened=performance.now()
    if(!flight.frame)flight.frame=requestAnimationFrame(draw)
  }
  draw(begin)
  return flight
}

function close(flight){
  if(!flight)return
  clearTimeout(flight.timer)
  cancelAnimationFrame(flight.frame)
  flight.sheet?.remove()
  flight.mask?.remove()
  flight.restore?.()
  flight.layer.remove()
  if(current===flight)document.documentElement.style.removeProperty('view-transition-name')
  if(current!==flight)return
  current=null
  // The shared reveal cue starts the room's canvas. Give the uncovered
  // photograph a paint before it asks the browser for that work.
  if(flight.cue)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!current&&!flight.signal.aborted&&document.body.dataset.experience===flight.source.id){
      document.dispatchEvent(new CustomEvent('r3:door-revealed',{detail:flight.cue}))
    }
  }))
}

// Only the photograph is visible at full extension. Leave one border
// box behind it so the browser saves the same scroll coordinate without
// restyling the entire departing page. Keep the original, including any
// form input, in case the navigation is interrupted before the swap.
function parkScene(flight){
  const main=document.querySelector('body > main,body > :has(> main)')
  if(!main||!flight.layer.style.background)return
  const focus=main.contains(document.activeElement)?document.activeElement:null
  const spacer=main.cloneNode(false)
  spacer.setAttribute('aria-busy','true')
  spacer.style.height=main.getBoundingClientRect().height+'px'
  flight.layer.style.clipPath='inset(0px 0 0px 0)'
  main.replaceWith(spacer)
  flight.restore=()=>{
    if(!spacer.isConnected)return
    spacer.replaceWith(main)
    focus?.focus({preventScroll:true})
  }
}

// The native router still owns the URL, history, sound and room lifecycle.
// A decoded plate covers the whole swap, so no second page snapshot has to
// be rasterised behind it. A short cap keeps an image failure from gating a link.
const within=(work,time)=>Promise.race([work,new Promise(done=>setTimeout(done,time))])
function prepare(doc,back,source){
  const urls=new Set([source.src])
  if(back){
    restoreLayout(doc,entry.layout)
    useType(doc.documentElement)
    for(const img of doc.querySelectorAll('.door-row img')){
      img.loading='eager'
      urls.add(new URL(img.getAttribute('src'),location.href).href)
    }
  }else{
    for(const img of doc.querySelectorAll('img[fetchpriority=high],[data-shot-a] img,link[rel=preload][as=image]')){
      const path=img.getAttribute('src')||img.getAttribute('href')
      if(path)urls.add(new URL(path,location.href).href)
    }
  }
  return within(Promise.all([...urls].map(src=>{
    const img=new Image()
    img.decoding='async'
    img.src=src
    return img.decode().catch(()=>{})
  })),snap)
}
document.addEventListener('astro:before-preparation',e=>{
  close(current)
  returning=false
  const here=document.body.dataset.page===home
  const room=document.body.dataset.experience
  const back=Boolean(!here&&e.to.pathname===entry?.path&&entry.photos.has(room))
  const link=here&&(e.sourceElement?.closest?.('a[data-door]')||
    (e.navigationType==='traverse'&&Array.from(document.querySelectorAll('a[data-door]')).find(a=>a.pathname===e.to.pathname)))
  if(!link&&!back)return
  const source=back?entry.photos.get(room):photograph(link.dataset.door)
  returning=back&&source.row
  if(!source)return
  if(here){
    warmType()
    // Retain the other negatives too. A visitor can follow a room's
    // Next experience link before coming back through a different door.
    const photos=new Map([[source.id,source]])
    for(const a of document.querySelectorAll('a[data-door]')){
      if(photos.has(a.dataset.door))continue
      const other=photograph(a.dataset.door,true)
      if(other)photos.set(other.id,other)
    }
    entry={source,photos,path:e.from.pathname,layout:rememberLayout()}
  }
  const animate=document.startViewTransition&&!reduced()
  const flight=animate?surface(source,back,back&&source.id==='workshop'?van():null):null
  if(flight){
    current=flight
    flight.signal=e.signal
    e.signal.addEventListener('abort',()=>close(flight),{once:true})
    flight.timer=setTimeout(()=>close(flight),4800)
  }
  if(back&&flight)flight.decoded.then(()=>{
    if(current===flight)parkScene(flight)
  })
  const load=e.loader
  e.loader=async()=>{
    try{
      const get=async()=>{
        await load()
        const doc=e.newDocument
        if(!doc||!(back?doc.body.dataset.page===home:doc.body.dataset.experience===source.id)){
          close(flight)
          return
        }
        await prepare(doc,back,source)
      }
      const cover=flight&&!back?new Promise(resolve=>setTimeout(resolve,snap)):Promise.resolve()
      await Promise.all([get(),cover,flight&&within(flight.decoded,snap)])
      if(flight&&!back&&current===flight)parkScene(flight)
    }catch(error){close(flight);throw error}
  }
})
document.addEventListener('astro:before-swap',e=>{
  const t=current
  if(!t)return
  // Blur while the old stylesheet still applies. Otherwise a focused link
  // asks the browser to measure the departing page in the new page's fonts.
  if(document.activeElement?.matches('a[data-door],a[data-back]'))document.activeElement.blur()
  t.vt=e.viewTransition
  // Hold the initial picture above a cheap first layout. Release the
  // restriction before any destination controller measures its page.
  if(!t.back){
    t.sheet=e.newDocument.createElement('style')
    t.mask=e.newDocument.createElement('style')
    t.mask.textContent='body > :is(main,:has(> main)){display:none!important}'
    if(e.navigationType==='traverse'&&history.state?.scrollY){
      t.mask.textContent='main > * {display:none!important} main {min-height:'+px(history.state.scrollY+innerHeight)+'}'
    }
    e.newDocument.head.append(t.mask)
    t.sheet.textContent='main > section ~ section {content-visibility:auto; contain-intrinsic-block-size:auto 100svh}'
    e.newDocument.head.append(t.sheet)
  }
  e.newDocument.body.append(t.layer)
})
document.addEventListener('astro:after-swap',()=>{
  const t=current
  if(t)t.restore=null
  if(t?.vt?.skipTransition){
    const show=()=>requestAnimationFrame(()=>t.mask?.remove())
    t.vt.ready?.then(show,show)
    t.vt.skipTransition()
  }else t?.mask?.remove()
  if(returning&&entry&&document.body.dataset.page===home){
    // A refresh after Back should return to the door, even if the reader
    // originally reached it by following the dated evidence link.
    const url=new URL(location.href)
    url.hash=returning
    returning=false
    history.replaceState(history.state,'',url)
    const parked=document.querySelectorAll('[data-parked]')
    requestAnimationFrame(()=>parked.forEach(el=>el.removeAttribute('data-parked')))
  }
})
// A room controller can first run from an imported script or from the
// page-load event. Expose the room in time for either route.
document.addEventListener('astro:page-load',()=>current?.mask?.remove(),true)
document.addEventListener('astro:page-load',()=>{
  const t=current
  if(!t)return
  const alternate=t.back&&t.source.id!==entry.source.id
  const resized=t.back&&(entry.layout.width!==innerWidth||entry.layout.height!==innerHeight)
  if(alternate||resized){
    // The address bar can change while a room is open. Preserve native
    // restoration unless a different row or an offscreen door needs framing.
    requestAnimationFrame(()=>{
      if(t!==current)return
      const {row,id}=t.source
      if(alternate||!photograph(id)){
        document.getElementById(row)?.scrollIntoView({block:alternate?'start':'center',behavior:'instant'})
      }
      requestAnimationFrame(()=>{
        if(t!==current)return
        t.source=photograph(id)||t.source
        t.reveal()
      })
    })
    return
  }
  if(!t.back&&t.source.id==='workshop')t.scene=target(t.source,van())
  t.reveal()
})
document.addEventListener('r3:door-revealed',event=>{
  if(!current||current.back||!event.detail?.door||document.body.dataset.experience!==current.source.id)return
  current.cue=event.detail
  event.stopImmediatePropagation()
},true)
