import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { mark as hold, turn, clamp, smooth, phase as advance } from './motion.js';
import { fan } from './fan.js';
import { originLink, warmType } from './trip.js';
import { preprint, putPrint } from './paper.js';
import { stationery } from './unfold.js';

let departure;
function restoring(url){
  return departure && departure.path===url.pathname &&
    (navigationType()==='traverse'||(departure.room&&
      (arrival()==='back'||url.hash==='#row-'+departure.room)));
}

// A reload inside a room loses this module's memory. Its own Back URL can
// still carry a row fragment. Read the existing visit record only when the
// row and route match, and only if this plate would still be in the viewport.
function fromRoomLink(){
  if(!location.hash.startsWith('#row-'))return;
  try {
    const rec=JSON.parse(sessionStorage.getItem('r3-door'));
    if(!rec||rec.from!==location.pathname||'#'+rec.row!==location.hash||
      rec.row!=='row-'+rec.id||!Number.isFinite(rec.y))return;
    if(navigationType()==='load'&&new URL(document.referrer).pathname!=='/lab/r3/'+rec.id+'/')return;
    const a=document.getElementById(rec.row)?.querySelector('a[data-door]');
    if(!a||a.dataset.door!==rec.id)return;
    return {room:rec.id,y:rec.y,width:innerWidth,choice:2,recordOnly:true};
  }catch { /* Storage unavailable or a direct deep link. Leave it to Astro. */ }
}

// The new document already has the selected high-resolution picture before
// the room gives up the screen. The poster itself needs no canvas to return.
document.addEventListener('astro:before-swap',event=>{
  if(!restoring(event.to)||event.newDocument.body.dataset.page!=='sol7')return;
  putPrint(event.newDocument.querySelector('.rest'),departure.choice);
  const control=event.newDocument.querySelector('.quarters');
  control.removeAttribute('data-initial');
  control.style.setProperty('--p',String(departure.choice));
  control.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===departure.choice)));
  if(departure.room)event.newDocument.querySelector('.dock').dataset.mini='';
});
onPage('sol7', () => {
  const scope=new AbortController();
  const {signal}=scope;
  const q=s=>document.querySelector(s);
  const bind=(el,type,handler,options={})=>el.addEventListener(type,handler,{...options,signal});
  const previous=restoring(location)?departure:fromRoomLink();
  departure=null;
  const current=fan({bind,signal,previous});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const paper=stationery(bind,signal,motion);
  const form = q('form[name=contact]');
  const fields = [...form.querySelectorAll('input[required],textarea')];
  if (previous?.fields) fields.forEach((el,i) => el.value=previous.fields[i]);
  fields.forEach(el => {
    const validate = () => el.setCustomValidity(el.value && !el.value.trim() ? 'Please enter more than spaces.' : '');
    validate();
    bind(el,'input',validate);
  });
  const dialog=q('.reader');
  const pictures = [...document.querySelectorAll('.capture')];
  const image = dialog.querySelector('img');
  const dates = [...dialog.querySelectorAll('button[data-source]')];
  const enlarge = dialog.querySelector('.zoom');
  const viewer = dialog.querySelector('.reader-body');
  let source=0;
  function zoom(on) {
    dialog.toggleAttribute('data-zoom',on);
    enlarge.querySelector('span').textContent=on?'Fit page':'Zoom';
    const x=source===0 ? .5 : .765;
    viewer.scrollLeft=on ? viewer.scrollWidth*x-viewer.clientWidth*.5 : 0;
    viewer.scrollTop=source===0 || !on ? 0 : (viewer.scrollHeight-viewer.clientHeight)/2;
  }
  function show(i) {
    source=i;
    const item=pictures[i];
    dialog.dataset.capture=String(i);
    image.src=item.href;
    image.alt=item.dataset.caption;
    const full=dialog.querySelector('.reader-label');
    full.href=item.href;
    full.querySelector('span').textContent=item.querySelector('strong').textContent;
    dates.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const first=!dialog.open;
    if(first) {dialog.showModal();dialog.querySelector('.exit').focus({preventScroll:true})}
    zoom(first ? innerWidth<720 : dialog.hasAttribute('data-zoom'));
  }
  bind(enlarge,'click',()=>zoom(!dialog.hasAttribute('data-zoom')));
  bind(dialog,'close',()=>zoom(false));
  bind(dialog,'click',ev=>{
    const r=dialog.getBoundingClientRect();
    if(ev.target===dialog && (ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)) dialog.close();
  });
  bind(dialog.querySelector('.exit'),'click',()=>dialog.close());
  bind(dialog,'keydown',ev=>{
    if(ev.key==='ArrowRight'||ev.key==='ArrowLeft') {
      if(dialog.hasAttribute('data-zoom')&&ev.target===viewer) return;
      ev.preventDefault();
      show(1-source);
    }
  });
  pictures.forEach((pic,index)=>{
    if(!dialog.showModal)return;
    pic.setAttribute('aria-haspopup','dialog');
    bind(pic,'click',ev=>{
      if(ev.button!==0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)return;
      ev.preventDefault();
      show(index);
    });
    bind(dates[index],'click',()=>show(index));
  });

  // Use the actual departure coordinates for both the room link and browser
  // Back. Keep the draft in memory only until the current in-site visit ends.
  bind(document,'astro:before-preparation',e=>{
    const link=originLink(e);
    if(!link||e.to.pathname===e.from.pathname||e.to.origin!==location.origin)return;
    departure={y:window.scrollY,width:innerWidth,path:e.from.pathname,room:link.dataset.door,
      choice:current(),fields:fields.map(n=>n.value),link:Array.from(document.links).indexOf(link)};
    preprint(departure.choice);
  });
  if(previous){
    // Only a room-to-room trip explicitly navigates to a new row. During
    // history traversal the saved entry may still include an older fragment.
    const returning=previous.room && navigationType()!=='traverse' && location.hash.startsWith('#row-') && location.hash!=='#row-'+previous.room;
    const row=returning?location.hash.slice(1):'row-'+previous.room;
    const target=previous.room?document.getElementById(row)?.querySelector('a[data-door]'):document.links[previous.link];
    const reset=()=>{
      if(signal.aborted)return;
      if(previous.recordOnly&&target) {
        const {top,bottom}=target.getBoundingClientRect();
        if(top+scrollY>=previous.y+innerHeight||bottom+scrollY<=previous.y)return;
      }
      if(!returning&&previous.width===innerWidth&&scrollY!==previous.y)window.scrollTo(0,previous.y);
      target?.focus({preventScroll:true});
    };
    reset();
    requestAnimationFrame(()=>{
      reset();
      // An old row fragment can receive focus on the router's first frame.
      if(!returning && previous.room && location.hash.startsWith('#row-'))requestAnimationFrame(reset);
    });
  }

  // Three movements on native scroll. Nothing waits for a reveal in order to be read.
  const order=q('.order'), check=q('.check'), ticks=[...check.querySelectorAll('.strike path')];
  const letter=q('form.letter');
  const again=q('.repeat'), tabs=[...document.querySelectorAll('.door')];
  const stamp=q('.stamp');
  let frame=0,lastCheck=-1,manual=false,replay=0,flash;
  function print(t) {
    if(t===lastCheck)return;
    check.style.setProperty('--feed',String(t));
    ticks.forEach((path,i)=>{
      // The last row comes through the printer slot first.
      const start=.36+(ticks.length-1-i)*.016;
      path.style.strokeDashoffset=String((1-clamp((t-start)/.1))*27);
    });
    lastCheck=t;
  }
  again.hidden=false;
  bind(again,'click',()=>{
    manual=true;
    cancelAnimationFrame(replay);
    clearTimeout(flash);
    again.setAttribute('aria-busy','true');
    const done=()=>again.removeAttribute('aria-busy');
    if (reduced()) {
      print(1);
      flash=setTimeout(done,hold);
      return;
    }
    const start=performance.now(), at=lastCheck;
    function feed(t){
      if(signal.aborted)return;
      const x=t-start;
      if(reduced()||x>=turn+hold) {print(1);done();return}
      print(x<hold ? at*(1-smooth(clamp(x/hold))) : smooth(clamp((x-hold)/turn)));
      replay=requestAnimationFrame(feed);
    }
    replay=requestAnimationFrame(feed);
  });
  const dock=q('.dock'),past=q('.past'),contact=q('.contact');
  // Wait until the reader reaches the photographs to request the two faces
  // used across the rooms. Keep this work off the cover and its first scroll.
  const type=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    type.disconnect();
    warmType();
  });
  type.observe(past);
  const rooms=tabs.map(()=>0);
  let picture=0,attached=0,metrics;
  function measure(){
    paper.measure();
    const origin=scrollY;
    const box=n=>{
      const r=n.getBoundingClientRect();
      return {y:r.top+origin,b:r.bottom+origin,h:r.height};
    };
    metrics={order:box(order),stamp:box(stamp),tabs:tabs.map(box),
      check:box(check),letter:box(letter),contact:box(contact)};
  }
  function update() {
    frame=0;
    const y=scrollY,h=innerHeight,m=metrics,quiet=motion.matches;
    const phase=(box,w=1)=>quiet?1:advance((y+h-box.y)/(Math.min(box.h,h)*w));
    paper.update(y,h);
    if(picture<1) {
      picture=Math.max(picture,phase(m.order,1.2));
      order.style.setProperty('--open',picture);
    }
    tabs.forEach((tab,i)=>{
      if(rooms[i]>=1)return;
      rooms[i]=Math.max(rooms[i],phase(m.tabs[i],.92));
      tab.style.setProperty('--arrive',rooms[i]);
    });
    if(manual&&(m.check.y>h+y||m.check.b<y)){
      cancelAnimationFrame(replay);
      again.removeAttribute('aria-busy');
      manual=false;
      print(1);
    }
    if(!manual)print(Math.max(lastCheck,phase(m.check,1.1)));
    if(attached<1){
      attached=Math.max(attached,phase(m.stamp,.95));
      stamp.style.rotate=(1-attached)*14+'deg';
    }
    const paperPhase=phase(m.letter,.8);
    letter.style.rotate=(1-paperPhase)*-3+'deg';
    // Fold the cover ticket into the blank margin of the document.
    const base=y+h;
    const small=y>76;
    const contact=base>=m.contact.y+32;
    const toggle=(attr,state)=>{
      if(dock.hasAttribute(attr)!==state)dock.toggleAttribute(attr,state);
    };
    toggle('data-mini',small);
    toggle('data-away',contact);
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function resize(){measure();queue()}
  const layout=new ResizeObserver(resize);
  layout.observe(q('main'));layout.observe(dock);
  bind(window,'scroll',queue,{passive:true});
  bind(window,'resize',resize,{passive:true});
  bind(motion,'change',queue);
  measure();
  update();
  return ()=>{
    scope.abort();
    layout.disconnect();type.disconnect();
    clearTimeout(flash);
    cancelAnimationFrame(replay);cancelAnimationFrame(frame);
  };
});
