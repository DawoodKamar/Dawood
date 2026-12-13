// Only journeys between this front page and the shared rooms use the pin.
// The room router continues to own preloading, Escape, history and focus.
import { reduced } from '../../../r3/shared/chrome.js';

const page = 'orion-v2';
const available = () => !!document.startViewTransition && !reduced();
let departure;
let faces;
// Removing the front stylesheet also removes its CSS FontFace objects.
// Keep both faces addressable through the swap. Even one fallback frame
// changes the height above the door, so scroll anchoring would move it.
function rememberFaces(){
  if(!window.FontFace || faces) return;
  const family=[
    ['Orion Display','/lab/r3/hazmat/fonts/big-shoulders-latin.woff2','100 900'],
    ['Orion Text','/lab/r2/kilo/fonts/Satoshi-Variable.woff2','300 900'],
  ];
  faces=family.map(([name,url,weight])=>{
    const face=new FontFace(name,'url('+url+')',{weight});
    face.load().then(f=>document.fonts.add(f)).catch(()=>{});
    return face;
  });
}

function center(el) {
  const r=el.getBoundingClientRect();
  return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2};
}

function path(x,y,r,reverse) {
  const perimeter = reverse ? 'M-2 -2 H'+(innerWidth+2)+' V'+(innerHeight+2)+' H-2 Z ' : '';
  const hole='M'+(x-r)+' '+y+' a '+r+' '+r+' 0 1 1 '+(2*r)+' 0 a '+r+' '+r+' 0 1 1 '+(-2*r)+' 0 Z';
  return 'path(evenodd,"'+perimeter+hole+'")';
}

// Both directions trace exactly the same arc. There is no camera pan.
// The head of the pin becomes the orange bevel around the cut in the paper.
function aperture({x,y,r},reverse) {
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+6;
  const timing='800ms cubic-bezier(.74,0,.26,1) '+(reverse?'reverse':'normal')+' both';
  const ring = (rad,thickness) => {
    const d=2*(rad+thickness);
    return 'transform:translate('+(x-d/2)+'px,'+(y-d/2)+'px);width:'+d+'px;height:'+d+'px;border-width:'+thickness+'px';
  };
  return `
    .r3-door-win,.r3-door-edge{display:none!important}
    ::view-transition-group(r3-page){animation:none}
    ::view-transition-old(r3-page){clip-path:none!important;z-index:1;animation:none;mix-blend-mode:normal}
    ::view-transition-new(r3-page){z-index:2;mix-blend-mode:normal;animation:orion-cut ${timing}}
    ::view-transition-group(orion-eye){z-index:3;border:solid #ff6008;border-radius:50%;box-sizing:border-box;overflow:hidden;animation:orion-rim ${timing}}
    ::view-transition-image-pair(orion-eye){animation:orion-opal ${timing}}
    ::view-transition-old(orion-eye),::view-transition-new(orion-eye){animation:none;mix-blend-mode:normal}
    @keyframes orion-cut{from{clip-path:${path(x,y,r,reverse)}}to{clip-path:${path(x,y,radius,reverse)}}}
    @keyframes orion-rim{from{${ring(r,5)}}to{${ring(radius,0)}}}
    @keyframes orion-opal{0%{opacity:1}32%,100%{opacity:0}}
  `;
}

document.addEventListener('astro:before-preparation',e=>{
  if(document.body.dataset.page!==page) return;
  const door=e.sourceElement?.closest?.('a[data-door]');
  if(!door) return;
  rememberFaces();
  const pin=door.querySelector('.portal');
  departure={y:scrollY,width:innerWidth,id:door.dataset.door,point:center(pin)};
  if(!available()) return;
  pin.style.viewTransitionName='orion-eye';
  const load=e.loader;
  e.loader=async()=>{
    await load();
    if(!e.signal.aborted) departure.point=center(pin);
  };
  e.signal.addEventListener('abort',()=>{pin.style.viewTransitionName='';delete door.dataset.doorState},{once:true});
});

document.addEventListener('astro:before-swap', e=>{
  const room=document.body.dataset.experience;
  const opening=!!(document.body.dataset.page===page && e.newDocument?.body.dataset.experience && departure);
  const closing=!!(room && e.newDocument?.body.dataset.page===page);
  if(!opening && !closing) return;
  const same=closing && departure?.id===room && departure.width===innerWidth;
  function land() {
    if(same) window.scrollTo({top:departure.y,left:0,behavior:'instant'});
  }
  if(closing) {
    for (const img of e.newDocument.querySelectorAll('.plates img')) img.loading='eager';
    document.addEventListener('astro:after-swap',land,{once:true});
    document.addEventListener('astro:page-load',()=>{
      land();
      const body=document.body;
      requestAnimationFrame(()=>{if(body===document.body) land()});
    },{once:true});
  }
  const vt=e.viewTransition;
  if(!vt?.ready || !available() || !document.documentElement.dataset.r3Trip) return;
  const style=e.newDocument.createElement('style');
  e.newDocument.head.append(style);
  let pin;
  function locate(){
    if(opening) style.textContent=aperture(departure.point,false);
    else {
      pin=document.querySelector('.door[data-door="'+room+'"] .portal');
      if(!pin)return;
      pin.style.viewTransitionName='orion-eye';
      style.textContent=aperture(center(pin),true);
    }
  }
  document.addEventListener('astro:after-swap',locate,{once:true});
  document.addEventListener('astro:page-load',locate,{once:true});
  const done=()=>{
    style.remove();
    if(pin?.isConnected) {
      pin.style.viewTransitionName='';
      if(document.activeElement===document.body) {
        pin.closest('a')?.focus({preventScroll:true});
      }
    }
  };
  vt.finished.then(done,done);
});
