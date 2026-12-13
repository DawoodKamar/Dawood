import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { printer } from './paper.js';

const clamp = (value, max=1) => Math.max(0, Math.min(value,max));
const smooth = x => x*x*(3-2*x);
const hold = 280, turn = 820;
const ease = 'cubic-bezier(.19,.95,.2,1)';
let departure;

onPage('sol2', () => {
  const scope = new AbortController();
  const { signal } = scope;
  const q = selector => document.querySelector(selector);
  const bind = (el, type, handler, options={}) => el.addEventListener(type,handler,{...options,signal});
  const comingBack = arrival()==='back' && departure && navigationType()==='traverse';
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
    enlarge.setAttribute('aria-pressed',String(on));
    viewer.scrollLeft = viewer.scrollWidth*(source===0 ? .5 : .765)-viewer.clientWidth/2;
    viewer.scrollTop=source===0 ? 0 : (viewer.scrollHeight-viewer.clientHeight)/2;
  }
  function show(i) {
    source=i;
    const item=pictures[i];
    dialog.dataset.capture=String(i);
    image.src=item.href;
    image.alt=item.querySelector('img').alt;
    dialog.querySelector('.reader-label').textContent=item.querySelector('strong').textContent;
    dates.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    if (!dialog.open) dialog.showModal();
    zoom(dialog.hasAttribute('data-zoom'));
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
      if(dialog.hasAttribute('data-zoom')) return;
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
  const stock=printer(canvas);
  const phone = matchMedia('(pointer: coarse)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let driver=null, choice=comingBack ? departure.choice : 2;
  let p=choice, target=choice, velocity=0, tilt=0, tiltTarget=0, force=0;
  let intro = !reduced() && !arrival() && navigationType()!=='traverse' && scrollY<40;
  let raf=0, last=0, visible=true, lastScroll=0;
  const start = performance.now();
  departure=undefined;
  bind(document,'astro:before-preparation',e=>{
    if (e.sourceElement?.closest?.('a[data-door]')) {
      departure={y:scrollY,width:innerWidth,choice,fields:fields.map(n=>n.value)};
    }
  });
  const choose=(i,announce=true)=>{
    choice=i;
    if (!driver?.moved) scale.style.setProperty('--p',String(i));
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    if(announce)caption.textContent=controls[i].getAttribute('aria-label');
  };
  scale.inert=false;
  choose(choice,Boolean(comingBack));
  let stillWidth=0, movingWidth=0,scrolling=false,settled;
  const buffer=(w)=>{
    if(canvas.width!==w) {canvas.width=w;canvas.height=Math.round(w*122/132)}
  };
  const wake=()=>{
    if(!raf && visible && !signal.aborted && !document.hidden)raf=requestAnimationFrame(draw);
  };
  function draw(t) {
    raf=0;
    if (!stock || signal.aborted || !visible || document.hidden) return;
    const dt=Math.min(.04,Math.max(.001,(t-last)/1000));
    last=t;
    const still=reduced();
    const onset=intro&&!still ? clamp((t-start)/turn) : 1;
    intro=onset<1;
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
    const spread = (.09+.91*(1-Math.pow(1-onset,3)))*(1-lastScroll*.89);
    // Save overdraw during the gesture, then print the settled face at 2×.
    // The same geometry and ink are used for every resolution.
    const animating = !still && (scrolling || intro || drag || driver || p!==target || tilt!==tiltTarget || force>0);
    buffer(animating ? movingWidth : stillWidth);
    stock.draw(p,spread,swing,force);
    pile.classList.add('live');
    if (!still && (intro||(!drag&&p!==target)||tilt!==tiltTarget||(!driver&&force>0)||(driver&&force<.999))) wake();
  }
  const set=(i,speed=0)=>{
    target=clamp(Math.round(i),2);
    velocity=Math.max(-4,Math.min(4,speed));
    intro=false;
    choose(target);
    wake();
  };
  const resize=()=>{
    const w=Math.min(pile.offsetWidth,pile.offsetHeight*132/122);
    stillWidth=Math.max(400,Math.min(1500,Math.round(w*2)));
    movingWidth=Math.max(350,Math.min(486,Math.round(w*1.13)));
    wake();
  };
  const monitor = new ResizeObserver(resize);
  if(stock){monitor.observe(pile); resize();}
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible) wake();
  },{rootMargin:'40px'});
  observer.observe(pile);
  if(intro) {
    const paths=document.querySelectorAll('.masthead path');
    paths.forEach((letter,i)=>letter.animate([
      {translate:'0 -5px',scale:'1 .93',transformOrigin:'50% 50%'},
      {translate:'0 0',scale:'1 1',transformOrigin:'50% 50%'},
    ],{duration:hold,delay:i*26,easing:ease,fill:'backwards'}));
  }
  let blockTap=false;
  for (const el of [pile,scale]) {
    bind(el,'pointerdown',event=>{
      if(!event.isPrimary || event.button!==0) return;
      intro=false; blockTap=false;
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
      } else if(el===pile && event.type==='pointerup') set((choice+1)%3);
      else set(choice);
      wake();
    };
    bind(el,'pointerup',release); bind(el,'pointercancel',release);
    bind(el,'lostpointercapture',release);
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
  const proof=q('.proof'), order=q('.order'), check=q('.check'), ticks=[...check.querySelectorAll('path')];
  const letter=q('form.letter');
  let frame=0,lastCheck=-1;
  function update() {
    frame=0;
    const h=innerHeight;
    const quiet=reduced();
    const phase=(el,w=1)=>{
      const r=el.getBoundingClientRect();
      return smooth(clamp((h-r.top)/(Math.min(r.height,h)*w)));
    };
    const open=quiet ? 0 : smooth(clamp((scrollY-h*.02)/(h*.59)));
    if(open!==lastScroll){
      lastScroll=open;
      scrolling=true;
      clearTimeout(settled);
      settled=setTimeout(()=>{scrolling=false;wake()},150);
      wake();
    }
    const checkPhase=quiet ? 1 : phase(check,1.14);
    const paperPhase=quiet ? 1 : phase(letter,.8);
    const picture=quiet ? 1 : phase(order,1.3);
    proof.style.setProperty('--peel',quiet ? 1 : phase(proof,.88));
    proof.style.setProperty('--flip',quiet ? 1 : phase(pictures[1],1.19));
    proof.parentNode.style.setProperty('--feed',quiet ? 1 : smooth(clamp((scrollY-h*.03)/(h*.64))));
    order.style.setProperty('--open',picture);
    const t=checkPhase;
    check.style.setProperty('--feed',String(t));
    if(t!==lastCheck)ticks.forEach((path,i)=>{
      path.style.strokeDashoffset=String((1-clamp((t*39-i)/6))*27);
    });
    lastCheck=t;
    letter.style.rotate=(quiet?0:(1-paperPhase)*-3.5)+'deg';
  }
  function queue(){ if(!frame)frame=requestAnimationFrame(update); }
  bind(window,'scroll',queue,{passive:true});
  bind(window,'resize',queue,{passive:true});
  bind(motion,'change',()=>{queue();wake()});
  update();
  return ()=>{
    scope.abort();
    observer.disconnect();
    monitor.disconnect();
    clearTimeout(settled);
    cancelAnimationFrame(frame);cancelAnimationFrame(raf);
  };
});
