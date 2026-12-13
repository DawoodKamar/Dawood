import { reduced } from '../../../r3/shared/chrome.js';
import paperCss from './trip.css?inline';
import { mark, turn, paperMotion, perforate } from './motion.js';

// Give the print one quarter of a mark to decode under an opaque sheet.
// Never hold navigation open for a slow photo.
function develop(images){
  return Promise.race([
    Promise.allSettled(images.map(img=>img.decode())),
    new Promise(done=>setTimeout(done,mark/4))
  ]);
}

// A stylesheet is replaced at each end of the trip. Keep one copy of the
// same Archivo face in the document font set so neither the moving label nor
// the returning page needs a layout in fallback type.
let pressType=false;
export function warmType(){
  if(pressType||!window.FontFace||!document.fonts)return;
  pressType=true;
  for(const family of ['Switzer','Martian Mono']){
    document.fonts.load('500 16px "'+family+'"').catch(()=>{});
  }
  const face=new FontFace('SolPaper',"url('/lab/r3/workshop/fonts/archivo-var.woff2')",
    {weight:'100 900',display:'swap'});
  face.load().then(f=>document.fonts.add(f)).catch(()=>{});
}

// Take only the print and its label with us. Nothing behind the plate is
// rasterised for the transition and the room keeps its own navigation.
function sample(a) {
  const img=a.querySelector('img'),tab=a.querySelector('.tab');
  const frame=a.getBoundingClientRect();
  const pic=img.getBoundingClientRect();
  const [fx,fy]=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100);
  const label=tab.cloneNode(true);
  const copy=(to,from,props)=>{
    const c=getComputedStyle(from);
    for(const k of props.split(' '))to.style[k]=c[k];
  };
  copy(label,tab,'fontSize color letterSpacing padding gap backgroundColor width');
  copy(label.querySelector('strong'),tab.querySelector('strong'),'fontSize');
  copy(label.querySelector('svg'),tab.querySelector('svg'),'width height transform');
  return {frame,pic,fx,fy,src:img.currentSrc||img.src,aspect:img.naturalWidth/img.naturalHeight||16/9,
    tx:frame.x+tab.offsetLeft,ty:frame.y+tab.offsetTop,tw:tab.offsetWidth,th:tab.offsetHeight,
    label,logo:document.querySelector('.masthead .sol-word').cloneNode(true),
    id:a.dataset.door};
}

function transfer(photo,back) {
  const start=performance.now();
  const W=innerWidth,H=innerHeight, pad=Math.round(Math.min(W*.042,H*.04,42));
  const cut=Math.round(Math.max(48,Math.min(H*.097,101)));
  const root=document.createElement('div');
  root.id='sol-transfer';
  root.setAttribute('aria-hidden','true');
  root.inert=true;
  root.style.setProperty('--cut',cut+'px');
  root.style.setProperty('--pad',pad+'px');
  const make=(parent,name,tag='div')=>{
    const node=document.createElement(tag);node.className=name;parent.append(node);return node;
  };
  make(root,'','style').textContent=paperCss;
  const copies=[make(root,'copy'),make(root,'copy carbon')];
  const block=make(root,'block'),roll=make(block,'roll');
  const stub=make(roll,'stub'),sheet=make(roll,'sheet');
  stub.append(photo.logo.cloneNode(true));
  make(stub,'punch','span');
  const film=make(sheet,'negative'),img=make(film,'print','img');
  img.decoding='sync';
  img.src=photo.src;
  img.alt='';
  const label=photo.label.cloneNode(true);
  sheet.append(label);
  const crease=make(sheet,'crease');
  crease.style.opacity=0;
  const move=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
  const scale=(x,y=x)=>' scale('+x+','+y+')';
  const play=(el,keys,duration)=>paperMotion(el,keys,duration,back).finished.catch(()=>{});
  // One clipping rectangle sits inside another. The outer one follows the
  // paper, the inner one follows the photograph. Counter-scale the ink so the
  // border stays even and the photo keeps its aspect ratio on every frame.
  const pw=W-pad*2,ph=H-cut-pad*2;
  const iw=Math.max(pw,ph*photo.aspect),ih=iw/photo.aspect;
  film.style.width=pw+'px';film.style.height=ph+'px';
  img.style.width=iw+'px';img.style.height=ih+'px';
  const titleScale=Math.min(2.9,W*.79/photo.tw,H*.21/photo.th);
  roll.style.transform=move(0,cut);
  film.style.transform=move(pad,pad);
  img.style.transform=move((pw-iw)*photo.fx,(ph-ih)*photo.fy);
  label.style.transform=move(-5,H-cut-pad*3-photo.th*(1+titleScale)*.5)+scale(titleScale)+' rotate(-3deg)';
  root.style.visibility='hidden';
  document.documentElement.append(root);

  function file(r,duration) {
    const slide=(node,keys)=>play(node,keys.map(transform=>({transform})),duration);
    const {x,y,width:w,height:h}=r.frame;
    const sx=w/W,sy=h/H;
    const jobs=[];
    for(const [i,copy] of copies.entries()){
      const transform=(a,b,angle,u,v)=>move(a,b)+' rotate('+angle+'deg)'+scale(u,v);
      copy.hidden=false;
      jobs.push(play(copy,[
        {transform:transform(x,y,0,sx,sy)},
        {transform:transform(x*.62+(i?3:-8),y*.62-(i?15:21),i?1.8:-2.25,sx*.62+.404,sy*.62+.43),offset:.38},
        {transform:transform(0,0,0,1,1)}
      ],duration));
    }
    const negatives=[],titles=[];
    for(let i=0;i<=24;i++){
      const t=i/24,k=1-t;
      const u=sx*k+t,v=sy*k+t;
      const fw=(W*k+pw*t)*u,fh=(H*k+ph*t)*v;
      const zoom=r.pic.width/w*k+t;
      const a=Math.max(fw,fh*photo.aspect)*zoom,b=a/photo.aspect;
      const left=((fw*zoom-a)*photo.fx+fw*(1-zoom)*.5)*pw/fw;
      const top=((fh*zoom-b)*photo.fy+fh*(1-zoom)*.5)*ph/fh;
      negatives.push(move(left,top)+scale(a*pw/iw/fw,b*ph/ih/fh));
      const tx=((r.tx-x)*k-5*t)/u;
      const ty=((r.ty-y+photo.th*.5)*k+(H-pad*3-photo.th*titleScale*.5)*t)/v-cut*t-photo.th*.5;
      const size=k+t*titleScale;
      titles.push(move(tx,ty)+scale(size/u,size/v)+' rotate(-3deg)');
    }
    jobs.push(
      slide(block,[move(x,y)+scale(sx,sy),move(0,0)+scale(1)]),
      slide(roll,[move(0,0),move(0,cut)]),
      slide(film,[move(0,0)+scale(W/pw,H/ph),move(pad,pad)+scale(1)]),
      slide(img,negatives),slide(label,titles)
    );
    return Promise.all(jobs);
  }
  function rip(duration) {
    copies.forEach(x=>x.hidden=true);
    const paper=perforate(sheet,crease,W,H,duration,back);
    return Promise.all([
      ...paper.map(a=>a.finished.catch(()=>{})),
      play(stub,[
        {transform:move(0,0),offset:.55},
        {transform:move(-3,-cut-14),offset:.92},
        {transform:move(-3,-cut-14)}
      ],duration)
    ]);
  }
  // A trip has a single clock. A document swap that needs two extra frames
  // spends them under the opaque print instead of extending the animation.
  const left=budget=>Math.max(mark/2,budget-(performance.now()-start));
  async function begin(){
    // The plate on the current page stays in place until the travelling
    // copy can paint. A slow or missing image never holds up a link.
    await develop([img]);
    if(!root.isConnected)return;
    root.style.visibility='visible';
    // Both directions take one mark to cover the old document. The rest
    // of the turn belongs to the page we are actually going to read.
    return back?rip(mark):file(photo,mark);
  }
  return {root,begin,end:target=>back?file(target?sample(target):photo,left(turn)):rip(left(turn))};
}

let stock,trip;
// A history traversal has no source element. Resolve the same local link that
// a tap would have followed before Astro swaps the outgoing document.
export function originLink(event){
  const anchor=event.sourceElement?.closest?.('a');
  if(anchor||event.navigationType!=='traverse')return anchor;
  return Array.from(document.links).find(a=>!a.getAttribute('href').startsWith('#')&&
    a.origin===event.to.origin&&a.pathname===event.to.pathname);
}
function stamp(a){
  if(!a)return;
  a.dataset.today='';
  setTimeout(()=>a.removeAttribute('data-today'),1600);
}
function release(t){
  if(trip!==t)return;
  clearTimeout(t.timer);
  for(const animation of t.root.getAnimations({subtree:true}))animation.cancel();
  t.root.remove();
  trip=null;
  // The room starts its snow or water on this cue. Give the uncovered room
  // a paint before asking it to create a graphics context.
  if(t.reveal)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!trip&&!t.signal.aborted&&document.body.dataset.experience===t.door)
      document.dispatchEvent(new CustomEvent('r3:door-revealed',{detail:t.reveal}));
  }));
}

document.addEventListener('astro:before-preparation',event=>{
  if(trip)release(trip);
  const here=document.body.dataset.page==='sol7';
  const link=here?originLink(event):null;
  const back=!here&&event.to.pathname===stock?.path;
  if(link?.dataset.door){
    // A reader may follow Next experience inside a room. Keep that return
    // photograph available too, even though its front page is now detached.
    const prints=new Map(Array.from(document.querySelectorAll('.chapters a[data-door]'),
      a=>[a.dataset.door,sample(a)]));
    stock={path:event.from.pathname,prints};
    warmType();
  }else if(!back)return;
  const photo=stock.prints.get(back?document.body.dataset.experience:link.dataset.door);
  if(!photo)return;
  if(reduced()||!Element.prototype.animate)return;
  const t=trip={...transfer(photo,back),back,door:photo.id,signal:event.signal};
  event.signal.addEventListener('abort',()=>release(t),{once:true});
  t.timer=setTimeout(()=>release(t),4500);
  const load=event.loader;
  event.loader=async()=>{
    try{await Promise.all([t.begin(),load()])}
    catch(err){release(t);throw err}
  };
});
document.addEventListener('astro:before-swap',e=>{
  if(!trip)return;
  trip.vt=e.viewTransition;
  if(trip.back){
    if(pressType)e.newDocument.body.style.setProperty('--font','SolPaper,Sol,Arial,sans-serif');
    // The new document opens at the plates. The browser would otherwise
    // start loading their neighbours only after scroll restoration.
    for(const img of e.newDocument.querySelectorAll('.past img'))img.loading='eager';
  }
  // A focused link forces layout of the departing body in the new stylesheet.
  if(document.activeElement?.matches('a[data-door],a[data-back]'))document.activeElement.blur();
});
document.addEventListener('astro:after-swap',()=>{
  // The sheet is fully opaque now. The rooms' normal interrupted-trip branch
  // still places their captions, preserves Back and focuses the correct row.
  const vt=trip?.vt;
  if(trip?.back)trip.plates=develop([...document.querySelectorAll('.past img')]);
  if(!vt?.skipTransition)return;
  // A browser Forward navigation has no link to register the shared handler.
  // Skipping a native snapshot intentionally rejects its ready promise.
  vt.ready?.catch(()=>{});
  vt.skipTransition();
});
document.addEventListener('astro:page-load',()=>{
  const t=trip;
  if(!t)return;
  const target=t.back?document.querySelector('a[data-door="'+t.door+'"]'):null;
  requestAnimationFrame(async()=>{
    if(t.plates)await t.plates;
    if(trip!==t)return;
    t.end(target).finally(()=>{
      if(trip!==t)return;
      release(t);
      stamp(target);
    });
  });
});
// The shared clock belongs to the shorter split. Announce the reveal when
// this sheet actually clears the room, including on a cold first visit.
document.addEventListener('r3:door-revealed',e=>{
  if(!trip||trip.back||!e.detail?.door)return;
  trip.reveal=e.detail;
  e.stopImmediatePropagation();
},true);
document.addEventListener('r3:door-closed',e=>{
  if(!trip&&document.body.dataset.page==='sol7')stamp(e.target.querySelector('.door'));
});
