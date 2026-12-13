// The shared router still owns navigation, Back, Escape, sound and focus.
// A one-pixel named surface carries the actual photograph over the swap.
// It grows from its precise crop, then peels up along a perforated edge.
// The return uses the same layer, clock and keyframes in reverse.
import {reduced} from '../../../r3/shared/chrome.js';

let picked;
let comingFrom;
const enabled=()=>!reduced() && typeof document.startViewTransition==='function';
function photograph(link) {
  const photo=link?.querySelector('[data-door-glimpse] img');
  if(!photo)return;
  const r=photo.getBoundingClientRect();
  const [x,y]=getComputedStyle(photo).objectPosition.split(' ').map(q=>parseFloat(q)*.01);
  return {
    img:photo.currentSrc||photo.src,
    ratio:(photo.naturalWidth || photo.width)/(photo.naturalHeight || photo.height),
    x,y,left:r.left,top:r.top,width:r.width,height:r.height
  };
}

document.addEventListener('astro:before-preparation',event=>{
  picked=undefined;
  comingFrom=document.body.dataset.experience;
  if(!enabled()||document.body.dataset.page!=='sol3')return;
  const link=event.sourceElement?.closest?.('.door[data-door]');
  if(link)picked=photograph(link);
});

function tripCSS(photo,back) {
  const {left,top,width,height,img,x,y,ratio}=photo;
  const w=innerWidth,h=innerHeight;
  const size=Math.max(height,width/ratio);
  const iw=size*ratio;
  const sx=left+(width-iw)*x,sy=top+(height-size)*y;
  const scale=Math.max(w/iw,h/size)*1.02;
  const ex=(w-iw*scale)*x, ey=(h-size*scale)*y;
  // Clip in unscaled picture coordinates so all four sides keep their anchors.
  const edge=(l,t,r,b,torn=0)=>{
    const bottom=[];
    const n=Math.ceil(w/28);
    const pitch=(r-l)/n;
    for(let i=0;i<n;i++){
      const right=r-i*pitch;
      for(const [u,d] of [[0,0],[.31,0],[.39,.15],[.5,.2],[.61,.15],[.69,0]]) {
        bottom.push((right-u*pitch).toFixed(2)+'px '+(b-d*torn*pitch).toFixed(2)+'px');
      }
    }
    return 'polygon('+l+'px '+t+'px,'+r+'px '+t+'px,'+bottom.join(',')+','+l+'px '+b+'px)';
  };
  const a=edge(left-sx,top-sy,left+width-sx,top+height-sy);
  const b=edge(0,0,iw,size);
  const c=edge(0,0,iw,Math.min(size,(h+20-ey)/scale),1);
  const d=edge(0,0,iw,0,1);
  const timing='820ms linear '+(back?'reverse':'normal')+' both';
  return `
    ::view-transition-old(r3-page) {clip-path:none!important;z-index:1}
    ::view-transition-new(r3-page) {z-index:2;animation:sol-switch-three 820ms steps(1,end) both}
    ::view-transition-group(r3-page) {z-index:1}
    ::view-transition-group(sol-cover-three) {
      z-index:3;overflow:hidden;transform-origin:0 0;
      background-image:url("${img}");background-size:100% 100%;background-repeat:no-repeat;
      width:${iw}px;height:${size}px;
      animation:sol-peel-three ${timing}
    }
    ::view-transition-image-pair(sol-cover-three),.r3-door .r3-door-edge {display:none}
    @keyframes sol-switch-three {0%{opacity:0}${back?47:53}%{opacity:1}100%{opacity:1}}
    @keyframes sol-peel-three {
      0% {transform:translate(${sx}px,${sy}px) scale(1);clip-path:${a};animation-timing-function:cubic-bezier(.44,.01,.14,1)}
      51% {transform:translate(${ex}px,${ey}px) scale(${scale});clip-path:${b}}
      56% {transform:translate(${ex}px,${ey}px) scale(${scale});clip-path:${c};animation-timing-function:cubic-bezier(.45,.05,.16,1)}
      100%{transform:translate(${ex}px,${ey}px) scale(${scale});clip-path:${d}}
    }`;
}

document.addEventListener('astro:before-swap',event=>{
  const vt=event.viewTransition;
  if(!enabled()||!vt?.ready)return;
  const back=comingFrom && event.newDocument.body.dataset.page==='sol3' && document.documentElement.dataset.r3Trip==='out';
  if(!picked&&!back)return;
  const photo=picked,room=comingFrom;
  picked=undefined;
  const style=document.createElement('style');
  event.newDocument.head.append(style);
  function measure() {
    const capture=back ? photograph(document.querySelector('.door[data-door="'+room+'"]')) : photo;
    if(!capture||!capture.width||!capture.height)return;
    style.textContent=tripCSS(capture,back);
  }
  document.addEventListener('astro:after-swap',measure,{once:true});
  document.addEventListener('astro:page-load',measure,{once:true});
  vt.finished.then(()=>style.remove(),()=>style.remove());
});
