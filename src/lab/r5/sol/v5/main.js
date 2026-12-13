import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { mark as hold, turn, clamp, smooth, phase as advance } from './motion.js';
import { fan } from './fan.js';
import { originLink, warmType } from './trip.js';
import { preprint, putPrint } from './paper.js';
import { stationery } from './unfold.js';

let departure;
function restoring(path){
  return departure && departure.path===path &&
    (navigationType()==='traverse'||(arrival()==='back'&&departure.room));
}

// The new document already has the selected high-resolution picture before
// the room gives up the screen. The poster itself needs no canvas to return.
document.addEventListener('astro:before-swap',event=>{
  if(!restoring(event.to.pathname)||event.newDocument.body.dataset.page!=='sol5')return;
  putPrint(event.newDocument.querySelector('.rest'),departure.choice);
  const control=event.newDocument.querySelector('.quarters');
  control.style.setProperty('--p',String(departure.choice));
  control.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===departure.choice)));
  if(departure.room)event.newDocument.querySelector('.dock').dataset.away='';
});
onPage('sol5', () => {
  const scope=new AbortController();
  const {signal}=scope;
  const q=s=>document.querySelector(s);
  const bind=(el,type,handler,options={})=>el.addEventListener(type,handler,{...options,signal});
  const previous=restoring(location.pathname)?departure:null;
  departure=null;
  const current=fan({bind,signal,previous});
  const paper=stationery(current,signal);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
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
    image.alt=item.querySelector('img').alt;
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
    const target=returning?q(location.hash+' a[data-door]'):document.links[previous.link];
    const reset=()=>{
      if(signal.aborted)return;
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
  const proof=q('.proof'), order=q('.order'), check=q('.check'), ticks=[...check.querySelectorAll('.strike path')];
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
  const ring=q('.ring'),dock=q('.dock'),past=q('.past'),contact=q('.contact');
  // Wait until the reader reaches the photographs to request the two faces
  // used across the rooms. Keep this work off the cover and its first scroll.
  const type=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    type.disconnect();
    warmType();
  });
  type.observe(past);
  const underlined=q('.minutes path');
  const heads=Array.from(document.querySelectorAll('.case h2,.testing h2,.lesson h2'));
  const rooms=tabs.map(()=>0);
  let drawn=0,circled=0,picture=0,attached=0,stroke=0;
  let metrics, lastY=scrollY, turnY=scrollY, rising=false;
  function measure(){
    const origin=scrollY;
    const box=n=>{
      const r=n.getBoundingClientRect();
      return {y:r.top+origin,b:r.bottom+origin,h:r.height};
    };
    metrics={proof:box(proof),ring:box(ring),order:box(order),stamp:box(stamp),tabs:tabs.map(box),
      check:box(check),letter:box(letter),lesson:box(q('.lesson p')),contact:box(contact),past:box(past),
      heads:heads.map(box),nav:parseFloat(getComputedStyle(dock).bottom)+dock.offsetHeight};
  }
  function update() {
    frame=0;
    const y=scrollY,h=innerHeight,m=metrics,quiet=motion.matches;
    const phase=(box,w=1)=>quiet?1:advance((y+h-box.y)/(Math.min(box.h,h)*w));
    const open=quiet?0:advance(y/(h*.435));
    // Leave the marks on after a visit. Scroll only updates the section that
    // is entering the viewport. All metrics were cached at layout time.
    paper.unfold(open);
    drawn=quiet?1:Math.max(drawn,advance((y+h*.78-m.proof.y-m.proof.h*.1)/(m.proof.h*.74)));
    circled=quiet?1:Math.max(circled,advance((y+h*.94-m.ring.y)/(h*.32)));
    paper.mark(drawn,circled);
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
    if(stroke<1){
      stroke=quiet?1:Math.max(stroke,advance((h*.89+y-m.lesson.y)/(h*.24)));
      underlined.style.strokeDashoffset=String(1-stroke);
    }
    if(attached<1){
      attached=Math.max(attached,phase(m.stamp,.95));
      stamp.style.rotate=(1-attached)*14+'deg';
    }
    const paperPhase=phase(m.letter,.8);
    letter.style.rotate=(1-paperPhase)*-3+'deg';
    // Withdraw before the bottom edge can cut a heading, a plate or a form
    // field. A keyboard user can always retrieve the dock with Shift+Tab.
    const top=y+h-m.nav,bottom=y+h;
    const overlap=box=>box.y<bottom+32&&box.b>top-12;
    if(y>lastY){
      if(y-turnY>8)rising=false;
      if(!rising)turnY=y;
    }else if(y<lastY){
      if(turnY-y>50)rising=true;
      if(rising)turnY=y;
    }
    lastY=y;
    const protectedArea=overlap(m.past)||overlap(m.proof)||overlap(m.check)||
      bottom>=m.contact.y-25||m.heads.some(overlap);
    const away=protectedArea || (y>Math.min(58,h*.08) && !rising);
    if(dock.hasAttribute('data-away')!==away)dock.toggleAttribute('data-away',away);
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
