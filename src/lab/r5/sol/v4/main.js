import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { printer } from './paper.js';
import { stationery } from './unfold.js';

const clamp = (value, max=1) => Math.max(0, Math.min(value,max));
const smooth = x => x*x*(3-2*x);
const hold = 280, turn = 820;
const ease = 'cubic-bezier(.19,.95,.2,1)';
let departure;

onPage('sol4', () => {
  const scope = new AbortController();
  const { signal } = scope;
  const q = selector => document.querySelector(selector);
  const bind = (el, type, handler, options={}) => el.addEventListener(type,handler,{...options,signal});
  const comingBack = departure && navigationType()==='traverse'
      && (arrival()==='back'||departure.returnLink!==undefined);
  if(comingBack&&departure.returnLink!==undefined) {
    const link=document.links[departure.returnLink];
    requestAnimationFrame(()=>{if(!signal.aborted) link?.focus({preventScroll:true})});
  }
  if (comingBack && departure.width===innerWidth) {
    const y = departure.y;
    scrollTo(0,y);
    requestAnimationFrame(()=>{ if(!signal.aborted) scrollTo(0,y); });
  }
  const form = q('form[name=contact]');
  const fields = [...form.querySelectorAll('input[required],textarea')];
  if (comingBack && departure.fields) fields.forEach((el,i) => el.value=departure.fields[i]);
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

  const pile=q('.pile'), scale=q('.quarters');
  const controls=[...scale.querySelectorAll('button')];
  const caption=q('.fan figcaption');
  const canvas=q('.fan canvas');
  const stock=printer(canvas,q('.printed'));
  const paper=stationery(canvas,stock,q('.case'));
  const phone = matchMedia('(pointer: coarse)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let driver=null, choice=comingBack ? departure.choice : 2;
  let p=choice, target=choice, velocity=0, tilt=0, tiltTarget=0, force=0;
  let intro = !reduced() && !arrival() && navigationType()!=='traverse' && scrollY<40;
  if (intro) choice=p=target=0;
  let prompted=Boolean(comingBack);
  let raf=0, last=0, visible=true, lastScroll=0;
  const start = performance.now();
  departure=undefined;
  bind(document,'astro:before-preparation',e=>{
    const link=e.sourceElement?.closest?.('a');
    if(!link||e.to.pathname===e.from.pathname||e.to.origin!==location.origin)return;
    // Restore an unfinished note on Back. No field ever goes to persistent storage.
    departure={y:scrollY,width:innerWidth,choice,fields:fields.map(n=>n.value)};
    if(!link.hasAttribute('data-door'))departure.returnLink=Array.from(document.links).indexOf(link);
  });
  const pen=scale.querySelector('.sled path');
  let ink;
  const circle=()=>{
    if(reduced()||signal.aborted)return;
    ink?.cancel();
    ink=pen.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:hold,easing:'ease-out'});
  };
  const choose=(i,announce=true)=>{
    if(announce&&i!==choice) circle();
    choice=i;
    if (!driver?.moved) scale.style.setProperty('--p',String(i));
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    if(announce)caption.textContent=controls[i].getAttribute('aria-label');
  };
  if (!stock) {
    pile.querySelector('source')?.remove();
    scale.dataset.still='';
    intro=false; choice=p=target=2;
  }
  scale.inert=!stock;
  choose(choice,Boolean(comingBack));
  let stillWidth=0, movingWidth=0, foldingWidth=0, scrolling=false,settled;
  const buffer=(w)=>{
    if(canvas.width!==w) {canvas.width=w;canvas.height=Math.round(w*122/132)}
  };
  const wake=()=>{
    if(!raf && visible && !signal.aborted && !document.hidden)raf=requestAnimationFrame(draw);
  };
  function scrollInProgress() {
    scrolling=true;
    clearTimeout(settled);
    settled=setTimeout(()=>{scrolling=false;wake()},180);
  }
  function draw(t) {
    raf=0;
    if (!stock || signal.aborted || !visible || document.hidden) return;
    const dt=Math.min(.04,Math.max(.001,(t-last)/1000));
    last=t;
    const still=reduced();
    const onset=intro&&!still ? clamp((t-start)/(turn+hold*.5)) : 1;
    if(intro) {
      // An opening demonstration uses the same three readings as an actual drag.
      p=target=smooth(clamp((onset-.04)/.33))+smooth(clamp((onset-.48)/.44));
      const i=Math.round(p);
      if(i!==choice) {choose(i,false);circle()}
      if(onset>=1) {
        intro=false;
        delete scale.dataset.grabbed;
        choose(2,false);
      } else {
        scale.dataset.grabbed='';
        scale.style.setProperty('--p',String(p));
      }
    }
    const drag=driver?.moved;
    if(still) { p=Math.round(target); velocity=tilt=force=0; }
    else {
      // Damped response, integrated in <=8ms steps even on a slow frame.
      if(!drag) {
        const steps=Math.ceil(dt*125), step=dt/steps;
        for(let i=0;i<steps;i++) {
          velocity+=((target-p)*320-velocity*30)*step;
          p+=velocity*step;
        }
        if(Math.abs(p-target)<.0009 && Math.abs(velocity)<.009) { p=target; velocity=0; }
      }
      force+=((driver?1:0)-force)*(1-Math.exp(-dt*30));
      tilt+=(tiltTarget-tilt)*(1-Math.exp(-dt*16));
      if (Math.abs(tiltTarget-tilt)<.001) tilt=tiltTarget;
      if(!driver && Math.abs(force)<.001) force=0;
    }
    const swing = still ? 0 : tilt+Math.max(-.65,Math.min(.65,velocity*.04))+.46*Math.sin(onset*2*Math.PI)*(1-onset);
    const spread = (1-.28*Math.sin(onset*2*Math.PI)*(1-onset))*(1-lastScroll*.89);
    // Save overdraw during the gesture, then print the settled face at 2×.
    // The same geometry and ink are used for every resolution.
    const animating = !still && (scrolling || intro || drag || driver || p!==target || tilt!==tiltTarget || force>0);
    const motionWidth=scrolling ? foldingWidth : movingWidth;
    buffer(animating ? motionWidth : stillWidth);
    stock.draw(p,spread,swing,force,animating);
    paper.unfold(lastScroll);
    pile.classList.add('live');
    const hint=!prompted && p>1.61 && onset>.673 && lastScroll<.012;
    if(hint!==pile.hasAttribute('data-hint'))pile.toggleAttribute('data-hint',hint);
    if (!still && (intro||(!drag&&p!==target)||tilt!==tiltTarget||(!driver&&force>0)||(driver&&force<.999))) wake();
  }
  const set=(i,speed=0)=>{
    prompted=true;
    target=clamp(Math.round(i),2);
    velocity=Math.max(-4,Math.min(4,speed));
    if(intro)delete scale.dataset.grabbed;
    intro=false;
    choose(target);
    wake();
  };
  const resize=()=>{
    const {width,height}=pile.getBoundingClientRect();
    stock.size(width,height);
    const w=Math.min(width,height*132/122);
    pile.style.setProperty('--size',w+'px');
    stillWidth=Math.max(400,Math.min(1500,Math.round(w*2)));
    movingWidth=Math.max(340,Math.min(465,Math.round(w*.94)));
    foldingWidth=Math.min(movingWidth,Math.max(335,Math.min(402,Math.round(w*.76))));
    wake();
  };
  const monitor = new ResizeObserver(resize);
  if(stock){monitor.observe(pile); resize();}
  const observer=new IntersectionObserver(entries=>{
    const before=visible;
    visible=entries[0].isIntersecting;
    if(visible&&!before) {
      // Re-enter at gesture resolution. Wait for the scroll to stop before
      // spending a full-size frame on a sheet mostly outside the viewport.
      if(!reduced() && scrollY>0)scrollInProgress();
      wake();
    }
  },{rootMargin:'40px'});
  observer.observe(pile);
  if(intro) {
    const paths=[...document.querySelectorAll('.masthead path')].filter(el=>el.getClientRects().length);
    paths.forEach((letter,i)=>letter.animate([
      {translate:'0 -5px',scale:'1 .93',transformOrigin:'50% 50%'},
      {translate:'0 0',scale:'1 1',transformOrigin:'50% 50%'},
    ],{duration:hold,delay:i*26,easing:ease,fill:'backwards'}));
  }
  let blockTap=false;
  for (const el of [pile,scale]) {
    bind(el,'pointerdown',event=>{
      if(!event.isPrimary || event.button!==0) return;
      if(intro){delete scale.dataset.grabbed;intro=false}
      prompted=true;
      blockTap=false;
      driver={id:event.pointerId, x:event.clientX, y:event.clientY, p, last:event.clientX, at:event.timeStamp, rate:0, moved:false, width:el.clientWidth };
      pile.classList.add('plucked');
      wake();
    });
    bind(el,'pointermove',event=>{
      if(!driver) {
        if(el!==pile || phone.matches || reduced()) return;
        const box=pile.getBoundingClientRect();
        tiltTarget=.8*((event.clientX-box.left)/box.width-.5);
        wake();
        return;
      }
      if(driver.id!==event.pointerId) return;
      const dx=event.clientX-driver.x;
      if(!driver.moved) {
        if(Math.abs(dx)<6 || Math.abs(dx)<Math.abs(event.clientY-driver.y))return;
        driver.moved=true;
        scale.dataset.grabbed='';
        el.setPointerCapture(event.pointerId);
        blockTap=true;
      }
      const sensitivity=(el===scale ? 3 : 2.75)/driver.width;
      const rate=(event.clientX-driver.last)*sensitivity*1000/Math.max(8,event.timeStamp-driver.at);
      driver.rate=.63*driver.rate+.37*rate;
      driver.last=event.clientX; driver.at=event.timeStamp;
      const raw=driver.p+dx*sensitivity;
      target=clamp(raw,2);
      velocity=0; p=target;
      scale.style.setProperty('--p',String(p));
      tiltTarget=clamp((raw-target+.5))*1.2-.6;
      if(choice!==Math.round(target)) choose(Math.round(target),false);
      wake();
    },{passive:true});
    const release=event=>{
      if(!driver||driver.id!==event.pointerId)return;
      const d=driver;
      driver=null; tiltTarget=0;
      delete scale.dataset.grabbed;
      pile.classList.remove('plucked');
      if(d.moved) {
        const speed = event.type==='pointerup' && event.timeStamp-d.at<92 ? Math.max(-6,Math.min(6,d.rate)) : 0;
        set(p+speed*.125,speed);
        circle();
      } else if(el===pile && event.type==='pointerup') set((choice+1)%3);
      else set(choice);
      wake();
    };
    bind(el,'pointerup',release); bind(el,'pointercancel',release);
    // A touch first belongs to the tapped text or button. When we transfer
    // it to the whole track, the child's lost-capture event bubbles here.
    bind(el,'lostpointercapture',event=>{if(event.target===el) release(event)});
    bind(el,'pointerleave',event=>{
      if(driver&&!driver.moved){driver=null;pile.classList.remove('plucked');set(choice)}
      if(!driver) {tiltTarget=0;wake()}
    });
  }
  controls.forEach((b,i)=>{
    bind(b,'click',ev=>{if(!blockTap||ev.detail===0)set(i);blockTap=false;});
    bind(b,'keydown',ev=>{
      const options={Home:0,End:2,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,ArrowUp:(i+1)%3,ArrowDown:(i+2)%3};
      if(!(ev.key in options))return;
      ev.preventDefault();
      const n=options[ev.key];
      controls[n].focus({preventScroll:true});
      set(n);
    });
  });
  bind(document,'visibilitychange',wake);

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
  const ring=q('.ring');
  const rooms=tabs.map(()=>0);
  // Leave the ink on once it has been drawn. Scrolling back to the work
  // should still show all of the evidence. Only Print again retracts the slip.
  let drawn=0, circled=0, picture=0, attached=0;
  function update() {
    frame=0;
    const h=innerHeight;
    const quiet=reduced();
    const phase=(r,w=1)=>smooth(clamp((h-r.top)/(Math.min(r.height,h)*w)));
    const open=quiet ? 0 : smooth(clamp(scrollY/(h*.43)));
    // Finish all measurements before touching a style. There is no reason
    // to visit the proof layout again once both marks have dried.
    if(drawn<1) {
      const r=proof.getBoundingClientRect();
      drawn=quiet ? 1 : Math.max(drawn,smooth(clamp((h*.73-r.top-r.height*.12)/(r.height*.74))));
    }
    if(circled<1) circled=quiet ? 1 : Math.max(circled,smooth(clamp((h*.94-ring.getBoundingClientRect().top)/(h*.35))));
    if(picture<1) picture=quiet ? 1 : Math.max(picture,phase(order.getBoundingClientRect(),1.3));
    if(attached<1) attached=quiet ? 1 : Math.max(attached,phase(stamp.getBoundingClientRect()));
    tabs.forEach((tab,i)=>{
      if(rooms[i]<1)rooms[i]=quiet ? 1 : Math.max(rooms[i],phase(tab.getBoundingClientRect(),.9));
    });
    const paperPhase=quiet ? 1 : phase(letter.getBoundingClientRect(),.8);
    const state=check.getBoundingClientRect();
    const checkPhase=quiet ? 1 : phase(state,1.14);

    if(open!==lastScroll){
      lastScroll=open;
      if(!visible||open===0||open===1) paper.unfold(open);
      if(visible && !quiet)scrollInProgress();
      wake();
    } else if(scrolling && visible)scrollInProgress();
    paper.mark(drawn,circled);
    order.style.setProperty('--open',picture);
    tabs.forEach((tab,i)=>tab.style.setProperty('--arrive',rooms[i]));
    if(manual && (state.top>h || state.bottom<0)){
      cancelAnimationFrame(replay);
      again.removeAttribute('aria-busy');
      manual=false;
      print(1);
    }
    if(!manual)print(Math.max(lastCheck,checkPhase));
    stamp.style.rotate=(1-attached)*15+'deg';
    letter.style.rotate=(1-paperPhase)*-3.5+'deg';
  }
  function queue(){ if(!frame)frame=requestAnimationFrame(update); }
  bind(window,'scroll',queue,{passive:true});
  bind(window,'resize',queue,{passive:true});
  bind(motion,'change',()=>{queue();wake()});
  update();
  return ()=>{
    scope.abort();
    ink?.cancel();
    paper.disconnect();
    observer.disconnect();
    monitor.disconnect();
    clearTimeout(settled);clearTimeout(flash);
    cancelAnimationFrame(replay);cancelAnimationFrame(frame);cancelAnimationFrame(raf);
  };
});
