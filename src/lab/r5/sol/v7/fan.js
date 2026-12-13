import {press,preprint} from './paper.js';
import {mark,turn,idle,glide,phase,clamp} from './motion.js';
import {reduced} from '../../../r3/shared/chrome.js';

const windowMS=120;
function releaseStop(touch,lift) {
  const last=touch.points.at(-1);
  const first=touch.points.find(p=>last.t-p.t<=windowMS);
  const delta=last.t-first.t;
  let speed=delta>6 && lift-last.t<windowMS ? (last.x-first.x)/delta : 0;
  if (Math.sign(speed)!==Math.sign(last.x-touch.x)) speed=0;
  // Once a deliberate pull clears a quarter stop, honour the direction.
  // A longer drag can still pass the next mark and reach the far end.
  const initial=Math.round(touch.p);
  const travel=touch.progress-initial;
  const step=Math.sign(travel);
  const nearest=Math.round(touch.progress);
  const next=nearest===initial&&Math.abs(travel)>=.25?initial+step:nearest;
  // Flick projection starts at the nearest natural stop. Don't double-count
  // the reduced threshold for a very short, fast gesture.
  if (Math.abs(speed)>.46 && Math.abs(last.x-touch.x)>=16) {
    return clamp(nearest+Math.sign(speed),2);
  }
  return next;
}

export function fan({bind,signal,previous}) {
  const pile=document.querySelector('.pile');
  const scale=document.querySelector('.quarters');
  const controls=Array.from(scale.querySelectorAll('button'));
  const pen=scale.querySelector('path');
  const caption=document.querySelector('.fan figcaption');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let driver,blockTap=false,ink,timer,raf=0,hidden=false;
  let scrolling=false,asking=!previous;
  let demo=!previous&&!motion.matches&&!location.hash&&scrollY<32;
  let p=demo?0:previous?.choice??2, choice=p, selected=p;
  let tween,started,readyForIntro=false;
  const printer=press(pile,wake);
  function wake(){
    if(!raf&&!hidden&&!document.hidden&&!signal.aborted)raf=requestAnimationFrame(draw);
  }
  function circle(){
    if(reduced())return;
    ink?.cancel();
    ink=pen.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:mark,easing:glide});
  }
  function point(i,announce=false){
    choice=i;
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    if(announce)caption.textContent=controls[i].getAttribute('aria-label');
  }
  function hint(){
    const show=asking&&p>=1.93&&scrollY<10;
    if(show!==pile.hasAttribute('data-hint'))pile.toggleAttribute('data-hint',show);
  }
  function draw(t) {
    raf=0;
    if(hidden||signal.aborted||document.hidden)return;
    const still=motion.matches;
    let sway=0;
    if(demo) {
      // A busy first paint or a slow image must not let the circle race
      // ahead of the six-sheet print. Start the clock on a drawable frame.
      if(!readyForIntro&&!still)return;
      started??=t;
      const u=still?1:clamp((t-started)/turn);
      p=phase((u-.025)/.34)+phase((u-.45)/.49);
      sway=.66*Math.sin(u*2*Math.PI)*(1-u);
      if(u===1) {demo=false;selected=2;delete scale.dataset.grabbed}
    } else if(tween){
      const u=still?1:clamp((t-tween.start)/mark);
      p=tween.from+(selected-tween.from)*(1-Math.pow(1-u,3));
      sway=(selected-tween.from)*Math.sin(u*Math.PI)*.19;
      if(u===1) {p=selected;tween=null}
    } else if(driver?.moved) sway=driver.sway;
    if(demo||driver?.moved){
      scale.style.setProperty('--p',String(p));
      if(choice!==Math.round(p)) {point(Math.round(p));circle()}
    } else if(!tween) {
      if(choice!==selected)point(selected);
      scale.style.setProperty('--p',String(selected));
    }
    if(!still&&(demo||tween||driver?.moved)) {
      printer.draw(p,sway,driver?.moved?1:0);
      if(demo||tween)wake();
    } else if(!scrolling)printer.settle(Math.round(p));
    hint();
  }
  function set(i,announce=true){
    asking=false;
    selected=i;
    demo=false;
    delete scale.dataset.grabbed;
    scale.style.setProperty('--p',String(i));
    if(choice!==i||p!==i)circle();
    point(i,announce);
    preprint(i);
    if(motion.matches||Math.abs(i-p)<.001){p=i;tween=null}
    else tween={from:p,start:performance.now()};
    wake();
  }

  function scroll(){
    // Scrolling only composites an existing picture. An interrupted gesture
    // keeps its last low-res backing until at least 340ms of scroll silence.
    scrolling=true;
    clearTimeout(timer);
    if(demo){demo=false;selected=p=2;point(2);scale.style.setProperty('--p','2');delete scale.dataset.grabbed;printer.draw(2,0,0)}
    hint();
    timer=setTimeout(()=>{scrolling=false;wake()},idle);
  }
  function measure(){
    const rect=pile.getBoundingClientRect();
    printer.size(rect.width,rect.height);
    wake();
  }
  const observeSize=new ResizeObserver(measure);
  const inView=new IntersectionObserver(entries=>{
    hidden=!entries[0].isIntersecting;
    if(!hidden)wake();
  },{rootMargin:'72px'});
  observeSize.observe(pile);
  inView.observe(pile);

  for(const el of [pile,scale]){
    bind(el,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||driver)return;
      // A touch can be the beginning of a vertical scroll. Do not wake the
      // renderer or capture it until its direction is unambiguous.
      driver={id:e.pointerId,el,x:e.clientX,y:e.clientY,p,progress:p,width:el.clientWidth,
        moved:false,points:[{x:e.clientX,t:e.timeStamp}],sway:0};
      blockTap=false;
    });
    bind(el,'pointermove',e=>{
      if(!driver){
        if(el===pile&&e.pointerType==='mouse'&&!motion.matches&&!scrolling){
          const rect=el.getBoundingClientRect();
          const position=(e.clientX-rect.left)/rect.width-.5;
          el.style.setProperty('--hover',position*4+'deg');
        }
        return;
      }
      if(e.pointerId!==driver.id||driver.el!==el)return;
      const dx=e.clientX-driver.x,dy=e.clientY-driver.y;
      if(!driver.moved) {
        if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
        if(Math.abs(dy)>Math.abs(dx)){driver=null;return}
        driver.moved=blockTap=true;asking=demo=false;tween=null;
        scale.dataset.grabbed='';
        pile.classList.add('plucked');
        el.setPointerCapture(e.pointerId);
      }
      const raw=driver.p+dx*(el===scale?3:2.75)/driver.width;
      driver.progress=p=clamp(raw,2);
      driver.sway=clamp(raw-p+.5)*1.2-.6;
      driver.points.push({x:e.clientX,t:e.timeStamp});
      while(driver.points.length>2&&e.timeStamp-driver.points[1].t>windowMS)driver.points.shift();
      wake();
    },{passive:true});
    const release=e=>{
      if(!driver||driver.id!==e.pointerId||driver.el!==el)return;
      const done=driver;
      driver=null;
      pile.classList.remove('plucked');
      if(done.moved){
        const stop=e.type==='pointerup'?releaseStop(done,e.timeStamp):Math.round(done.progress);
        set(stop);
      } else if(el===pile&&e.type==='pointerup')set((choice+1)%3);
    };
    bind(el,'pointerup',release);
    bind(el,'pointercancel',release);
    bind(el,'lostpointercapture',e=>{if(e.target===el)release(e)});
    bind(el,'pointerleave',()=>{
      if(driver&&!driver.moved)driver=null;
      if(!driver) pile.style.removeProperty('--hover');
    });
  }
  controls.forEach((b,i)=>{
    bind(b,'click',e=>{if(!blockTap||!e.detail)set(i);blockTap=false});
    bind(b,'keydown',e=>{
      const actions={Home:0,End:2,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,ArrowUp:(i+1)%3,ArrowDown:(i+2)%3};
      if(!(e.key in actions))return;
      const j=actions[e.key];
      e.preventDefault();
      controls[j].focus({preventScroll:true});
      set(j);
    });
  });
  bind(document,'visibilitychange',wake);
  bind(motion,'change',wake);
  bind(window,'scroll',scroll,{passive:true});
  measure();
  point(choice,Boolean(previous));
  scale.style.setProperty('--p',String(choice));
  pile.classList.add('live');
  scale.removeAttribute('data-initial');
  controls.forEach(b=>b.disabled=false);
  if(demo){
    Promise.all([printer.prepare(),preprint(0)]).then(([ok])=>{
      if(signal.aborted||!demo)return;
      preprint(2);
      readyForIntro=true;
      if(!ok)started=-Infinity;
      wake();
    });
    scale.dataset.grabbed='';
    const paths=Array.from(document.querySelectorAll('.masthead path')).filter(node=>node.getClientRects().length);
    paths.forEach((letter,i)=>letter.animate([
      {translate:'0 -5px',scale:'1 .93',transformOrigin:'50% 50%'},
      {translate:'0 0',scale:'1 1',transformOrigin:'50% 50%'}
    ],{duration:mark,delay:i*22,easing:glide,fill:'backwards'}));
  } else printer.settle(choice);
  signal.addEventListener('abort',()=>{
    ink?.cancel();cancelAnimationFrame(raf);clearTimeout(timer);
    inView.disconnect();observeSize.disconnect();
  },{once:true});
  return ()=>choice;
}
