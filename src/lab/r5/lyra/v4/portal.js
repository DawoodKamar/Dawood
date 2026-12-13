// Keep the shared history, audio, slip, warming and focus path. Two temporary
// layers carry the photograph itself and the room's ground across the cut.
// Both directions use the same timeline, including browser Back.
import { reduced } from '../../../r3/shared/chrome.js'

const rect = node => node?.getBoundingClientRect()
const px = n => n.toFixed(2)+'px'
const move = (x,y,k=1) => 'translate('+px(x)+','+px(y)+') scale('+k+')'
const inset = (top,left,bottom,right) => 'inset('+[top,right,bottom,left].map(px).join(' ')+')'
function plate(id) {
  const link = document.querySelector('[data-door="'+id+'"]')
  const film = link?.querySelector('[data-door-glimpse]')
  const image = film?.querySelector('img')
  if (!image) return
  const row=rect(film), box=rect(image)
  if (row.top>=innerHeight || row.bottom<=0 || !box.height) return
  const [fx, fy] = getComputedStyle(image).objectPosition.split(' ').map(n => parseFloat(n)/100)
  const ratio = image.naturalWidth / image.naturalHeight || Number(image.getAttribute("width"))/Number(image.getAttribute("height"))
  const w=Math.max(box.width,box.height*ratio), h=w/ratio
  const x=box.left+(box.width-w)*fx, y=box.top+(box.height-h)*fy
  return {
    id, src:image.currentSrc||image.src, ground:link.dataset.doorGround,
    row,x,y,w,h,clip:inset(row.top-y,row.left-x,y+h-row.bottom,x+w-row.right)
  }
}
function scene(id) {
  if (id!=='workshop') return
  const frame=rect(document.querySelector('[data-shot-a] img'))
  if (frame?.top<innerHeight && frame?.bottom>0) return frame
}

function travel({id,src,ground,row,x,y,w,h,clip}, target, out) {
  const W=innerWidth, H=innerHeight
  // The van is the same exposure on both sides. End at its actual size and
  // offset in the workshop. On the other two doors travel into the object.
  const k = target ? target.width/w : Math.max(W/w,H/h)*1.09
  const center = id==='chemistry' ? .725 : .6
  const finalX = target ? target.left : Math.max(W-w*k, Math.min(0,W/2-center*w*k))
  const finalY = target ? target.top : (H-h*k)/2
  const timing='710ms cubic-bezier(.64,.04,.19,1) '+(out?'reverse':'normal')+' both'
  const start=inset(row.top,0,H-row.bottom,0)
  return `
    [data-door-state=closing] .plate { clip-path:none!important }
    .r3-door .r3-door-edge { display:none }
    ::view-transition-old(r3-page) {
      clip-path:none!important;
      animation:lyra-cut 710ms step-end both;
    }
    ::view-transition-group(lyra-film), ::view-transition-group(lyra-light) {
      overflow:clip; transform-origin:0 0; background-repeat:no-repeat;
      animation:lyra-light ${timing};
      width:${W}px; height:${H}px;
      z-index:2; background-color:${ground};
    }
    ::view-transition-group(lyra-film) {
      z-index:3; background-image:url("${src}"); background-size:100% 100%;
      width:${px(w)}; height:${px(h)};
      animation-name:lyra-film;
    }
    ::view-transition-image-pair(lyra-film), ::view-transition-image-pair(lyra-light) { visibility:hidden }
    @keyframes lyra-cut { 0%{opacity:1} ${out?38:62}%,100%{opacity:0} }
    @keyframes lyra-light {
      0%   { transform:none; clip-path:${start}; opacity:1 }
      59%  { transform:none; clip-path:inset(0px); opacity:1 }
      63%  { opacity:1 }
      100% { transform:none; clip-path:inset(0px); opacity:0 }
    }
    @keyframes lyra-film {
      0%   { transform:${move(x,y)}; clip-path:${clip}; opacity:1 }
      62%  { transform:${move(finalX,finalY,k)}; clip-path:inset(0px); opacity:1 }
      100% { transform:${move(finalX,finalY,k)}; clip-path:inset(0px); opacity:0 }
    }
  `
}

document.addEventListener('astro:before-swap', e=>{
  const vt=e.viewTransition
  if (!vt?.ready || !document.startViewTransition || reduced()) return
  const from=document.body.dataset, to=e.newDocument.body.dataset
  const kind=document.documentElement.dataset.r3Trip
  const out=kind==='out' && from.experience && to.page==='lyra-v4'
  if (!out && !(kind==='in' && from.page==='lyra-v4' && to.experience)) return
  const id=out?from.experience:to.experience
  const start=out?scene(id):plate(id)
  const style=e.newDocument.createElement('style')
  e.newDocument.head.append(style)
  function locate(){
    if (!style.isConnected) return
    const source=out?plate(id):start
    if (!source) return
    style.textContent=travel(source, out?start:scene(id), out)
  }
  document.addEventListener('astro:after-swap',locate,{once:true})
  document.addEventListener('astro:page-load',()=>{
    locate()
    // The font can settle one frame after the scroll position is restored.
    if(out)document.fonts.ready.then(locate)
  },{once:true})
  vt.finished.catch(()=>{}).then(()=>style.remove())
})
