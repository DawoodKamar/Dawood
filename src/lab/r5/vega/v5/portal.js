// Keep the rooms' real URLs, history entries, focus, sound and fallback. Replace
// just the shared split with the instrument's aperture on a trip to this page.
import {makeReel} from './reel.js';
import { arrival } from '../../../r3/shared/chrome.js';
import { handoff, swift, glide, reduce } from './motion.js';

const pageName='vega-v5';
const key=pageName+'-room';
let memory;
function remember(m){
  memory=m;
  try{sessionStorage.setItem(key,JSON.stringify(m))}catch{}
}
function recall(){
  try{return memory||JSON.parse(sessionStorage.getItem(key))}catch{return memory}
}

function irisGeometry(){
  const node=document.querySelector('[data-aperture]');
  if(!node)return;
  const b=node.getBoundingClientRect();
  return {x:b.x+b.width/2,y:b.y+b.height/2,size:b.width};
}

function transitionCSS({x,y,size},back){
  // The centre never moves. A captured photograph expands from that exact
  // point while the destination underneath it stays in its own coordinates.
  const width=document.documentElement.clientWidth;
  const height=innerHeight;
  const edge=2*Math.hypot(Math.max(width-x,x),Math.max(height-y,y))+20;
  const mask=`radial-gradient(closest-side,black 99.72%,transparent 100%)`;
  const dir=back?'reverse':'normal';
  const timing=`${handoff}ms ${glide} ${dir} both`;
  const fade=`${swift}ms ${glide} ${back?handoff-swift-handoff*.22:handoff*.22}ms ${dir} both`;
  return `
  .r3-door .r3-door-edge{display:none}
  ::view-transition-old(r3-page){clip-path:none!important;z-index:${back?2:1}}
  ::view-transition-new(r3-page){z-index:${back?1:2}}
  ::view-transition-${back?'old':'new'}(r3-page){
    mask-image:${mask};mask-repeat:no-repeat;
    mask-position:calc(50% + ${x-width/2}px) calc(50% + ${y-height/2}px);
    animation:vega-aperture ${timing};
  }
  ::view-transition-group(vega-iris){z-index:10}
  ::view-transition-${back?'new':'old'}(vega-iris){
    border-radius:50%;transform-origin:center;mix-blend-mode:normal;
    animation:vega-glass ${timing},vega-dissolve ${fade}
  }
  @keyframes vega-aperture {0%{mask-size:${size}px ${size}px}100%{mask-size:${edge}px ${edge}px}}
  @keyframes vega-glass {0%{scale:1}100%{scale:${edge/size}}}
  @keyframes vega-dissolve {0%{opacity:1}100%{opacity:0}}
  `;
}
let entrance;
document.addEventListener('astro:before-preparation',e=>{
  entrance=null;
  if(document.body.dataset.page!==pageName || !e.sourceElement?.closest?.('a.room'))return;
  const arrivalLink=e.sourceElement.closest('a.room');
  const prepare=e.loader;
  e.loader=async()=>{
    // A tap on a different row selects its photograph and opens it in one
    // action. Let that short reveal finish while Astro prepares the room.
    const img=document.querySelector('[data-aperture] img.active');
    const ready=img?Promise.allSettled([
      img.decode(),
      ...img.getAnimations().map(animation=>animation.finished)
    ]):Promise.resolve();
    await Promise.all([prepare(),Promise.race([ready,new Promise(r=>setTimeout(r,swift+45))])]);
    if(!e.signal.aborted && arrivalLink.isConnected && e.newDocument?.body.dataset.experience)entrance=irisGeometry();
  };
});
document.addEventListener('astro:before-swap',e=>{
  const entering=entrance;
  entrance=null;
  const back=document.body.dataset.experience&&e.newDocument.body.dataset.page===pageName;
  if(!back&&!entering)return;
  const saved=recall();
  const vt=e.viewTransition;
  let style;
  if(vt?.ready && !reduce() && document.documentElement.dataset.r3Trip) {
    style=e.newDocument.createElement('style');
    e.newDocument.head.append(style);
    if(entering)style.textContent=transitionCSS(entering,false);
    vt.finished.catch(()=>{}).then(()=>style.remove());
  }
  if(!back)return;
  const returning=document.body.dataset.experience;
  // Following the room's Next link changes the plate, while the position
  // from which the visitor left the front page still belongs to this trip.
  if(saved?.href===e.to.pathname)remember({...saved,door:returning});
  function align(){
    if(document.body.dataset.page!==pageName)return;
    if(saved && saved.href===location.pathname){
      window.scrollTo({top:saved.y,behavior:'instant'});
    }
    const box=irisGeometry();
    if(style&&box)style.textContent=transitionCSS(box,true);
  }
  document.addEventListener('astro:after-swap',align,{once:true});
  document.addEventListener('astro:page-load',align,{once:true});
});

export function bindRooms(section,signal,dial){
  const links=[...section.querySelectorAll('[data-door]')];
  const shots=[...section.querySelectorAll('[data-plate]')];
  const lens=section.querySelector('[data-lens]');
  const iris=section.querySelector('[data-aperture]');
  const paint=makeReel(lens,signal);
  let open=1,year;
  const saved=arrival()==='back'&&recall();
  const warm=()=>{
    for(const img of shots)img.loading='eager';
  };
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      warm();
      observer.disconnect();
    },{rootMargin:'75% 0px'});
    observer.observe(lens);
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  }else warm();
  if(saved)warm();
  let selected=-1;
  const select=(index,now=false)=>{
    if(selected===index||index<0||index>2)return;
    const previous=selected;
    selected=index;
    if(!now)shots[index].loading='eager';
    if(now){
      lens.classList.add('placed');
      requestAnimationFrame(()=>requestAnimationFrame(()=>lens.classList.remove('placed')));
    }
    iris.classList.add('loaded');
    shots.forEach((img,i)=>{
      img.classList.toggle('prev',i===previous&&!now);
      img.classList.toggle('active',i===selected);
      links[i].dataset.selected=String(i===index);
    });
    const link=links[index];
    year=link.dataset.year.slice(0,4);
    paint(open,year);
    lens.style.setProperty('--aim',(index-2)*62+'deg');
    lens.setAttribute('aria-label','Open '+link.querySelector('strong').textContent+', '+link.dataset.year);
  };
  if(saved)dial.set(saved.point??2);
  const row=links.findIndex(l=>l.dataset.door===saved?.door);
  select(row<0?2:row,true);
  links.forEach((a,i)=>{
    a.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)select(i)},{signal});
    a.addEventListener('pointermove',e=>{if(!iris.classList.contains('engaged')&&e.pointerType==='mouse'&&(e.movementX||e.movementY))select(i)},{signal});
    a.addEventListener('focus',()=>select(i),{signal});
    a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      select(i);
      remember({door:a.dataset.door,href:location.pathname,y:scrollY,point:Math.round(dial.value)});
      paint(1,year);
      iris.classList.add('engaged');
    },{signal});
  });
  let start,swiped=false;
  lens.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    start={x:e.clientX,y:e.clientY};swiped=false;
    lens.setPointerCapture(e.pointerId);
  },{signal});
  lens.addEventListener('pointermove',e=>{
    if(!start||swiped)return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)<34||Math.abs(dx)<Math.abs(e.clientY-start.y))return;
    select((selected+(dx<0?1:-1)+3)%3);
    swiped=true;
  },{signal});
  for(const type of ['pointerup','pointercancel'])lens.addEventListener(type,()=>{start=null},{signal});
  lens.addEventListener('click',e=>{if(!swiped||!e.detail)links[selected].click();swiped=false},{signal});
  lens.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();select((selected+(e.key==='ArrowRight'?1:2))%3);
    }
  },{signal});
  return p=>{
    open=reduce()||iris.classList.contains('engaged')?1:p;
    paint(open,year);
  };
}
