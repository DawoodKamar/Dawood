import {onPage,restoreScroll,arrival,navigationType} from '../../../r3/shared/chrome.js';
import {motion,drag,keys,clamp,handoff,swift,reduce} from './motion.js';
import {bindRooms} from './portal.js';

function conversion(figure,signal,enter){
  const wheel=figure.querySelector('[data-wheel]');
  const buttons=[...figure.querySelectorAll('[data-rate]')];
  const count=buttons.map(b=>Number(b.dataset.count));
  const reels=figure.querySelectorAll('.reading');
  const dates=figure.querySelector('.dates');
  let active;
  function render(p) {
    const i=Math.round(p);
    // A moving vane is a unit of the illustration. The printed figure is
    // always one of the measured values, including during the hand-off.
    const lo=Math.min(1,Math.floor(p));
    const teeth=Math.round(count[lo]+(count[lo+1]-count[lo])*(p-lo));
    const spin=(p-2)*12;
    const deg=teeth*360/count[2];
    wheel.style.setProperty('--paint',deg+'deg');
    wheel.style.setProperty('--angle',deg+spin+'deg');
    wheel.style.setProperty('--spin',spin+'deg');
    figure.style.setProperty('--pos',p);
    if(i===active)return;
    reels.forEach((row,k)=>row.style.setProperty('--offset',k-i));
    if(active!==undefined&&!reduce()){
      reels[i].getAnimations().forEach(animation=>animation.cancel());
      reels[i].animate([{translate:'0 '+(i>active?'15%':'-15%')},{translate:'0 0'}],
        {duration:swift,easing:'cubic-bezier(.22,.85,.22,1)'});
    }
    active=i;
    const {rate,quarter,count:n}=buttons[i].dataset;
    wheel.setAttribute('aria-valuenow',i);
    wheel.setAttribute('aria-valuetext',quarter+', '+rate+', '+n+' submissions per 1,000 page views');
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  }
  const motor=motion(render,enter?0:2,2,signal);
  motor.set(motor.value);
  if(enter) {
    document.documentElement.classList.remove('vega-entry');
    // One continuous sweep with a moment on the intermediate measurement.
    const curve=t=>t*t*(3-2*t);
    const pulse=p=>p<.5?curve(clamp((p-.12)/.34)):1+curve(clamp((p-.54)/.46));
    motor.to(2,handoff,0,p=>pulse(p)/2);
  }
  const go=i=>motor.to(i);
  drag(wheel,motor,signal,{tap:x=>go(x<.42?Math.max(0,active-1):x>.58?Math.min(2,active+1):(active+1)%3)});
  keys(wheel,signal,()=>active,go,2);
  let justDragged=false;
  drag(dates,motor,signal,{scale:3,absolute:x=>3*x-.5,tap:x=>go(clamp(Math.floor(x*3),0,2)),end:did=>{justDragged=did}});
  buttons.forEach((b,k)=>{
    b.addEventListener('click',e=>{
      if(!justDragged||!e.detail)go(k);
      justDragged=false;
    },{signal});
    keys(b,signal,()=>active,i=>{go(i);buttons[i].focus({preventScroll:true})},2);
  });
  return motor;
}

function archive(section,signal){
  const paper=section.querySelector('[data-paper]');
  const link=section.querySelector('[data-files]');
  const sources=link.dataset.files.split(' ');
  const dates=['May 2024','December 2024'];
  const edges=[...section.querySelectorAll('[data-edge]')];
  let active=-1;
  const motor=motion(p=>{
    const i=Math.round(p);
    const amount=Math.round(p*100);
    paper.style.setProperty('--wipe',(1-p)*100+'%');
    paper.setAttribute('aria-valuenow',amount);
    paper.setAttribute('aria-valuetext',amount===0||amount===100?dates[i]:amount+'% of the December 2024 capture');
    if(active===i)return;
    active=i;
    link.href=sources[i];
    link.setAttribute('aria-label','Open '+dates[i]+' capture');
    edges.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  },0,1,signal);
  let touched=false;
  const own=()=>{touched=true};
  function go(n){own();motor.to(n)}
  edges.forEach((b,i)=>{
    b.addEventListener('pointerup',e=>{if(e.pointerType==='touch')go(i)},{signal});
    b.addEventListener('click',()=>go(i),{signal});
    keys(b,signal,()=>active,k=>{go(k);edges[k].focus({preventScroll:true})},1);
  });
  keys(paper,signal,()=>Math.round(motor.value*10)/10,go,1,.1);
  drag(paper,motor,signal,{max:1,scale:-1,absolute:x=>1-x,tap:x=>go(x>.68?0:x<.32?1:1-active),start:own});
  return fraction=>{if(!touched)motor.set(reduce()?1:fraction)};
}

function checker(section,signal){
  const button=section.querySelector('[data-run]');
  const targets=[...section.querySelectorAll('[data-url]')];
  const stations=[...section.querySelectorAll('.station')];
  const tally=section.querySelector('[data-responded]');
  const report=section.querySelector('[data-report]');
  const output=section.querySelector('[data-current]');
  const arc=section.querySelector('.arc');
  async function inspect(item){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),6500);
    const cancel=()=>controller.abort();
    signal.addEventListener('abort',cancel,{once:true});
    try{
      const res=await fetch(item.dataset.url,{headers:{Accept:'text/html'},signal:controller.signal,cache:'no-store'});
      if(!res.ok || res.redirected || !res.headers.get('content-type')?.includes('text/html'))return false;
      const html=await res.text();
      // Check the returned document, including the expected route identity.
      // No scripts or third-party resources from the response are run.
      return html.includes('data-page="'+item.dataset.key+'"') && /<main\b/i.test(html) && /<title\b[^>]*>\s*\S/i.test(html);
    }catch{return false}
    finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
  }
  button.addEventListener('click',async()=>{
    if(button.getAttribute('aria-disabled')==='true')return;
    button.setAttribute('aria-disabled','true');
    button.firstElementChild.textContent='Checking…';
    targets.forEach((t,i)=>{delete t.dataset.ok;delete stations[i].dataset.ok});
    tally.textContent='0';
    report.textContent='Checking five pages on this site.';
    const failures=[];
    for(const [i,item] of targets.entries()){
      if(signal.aborted)return;
      const name=item.textContent.trim();
      output.textContent=name;
      arc.style.setProperty('--sweep',((i+.5)*36)+'deg');
      item.dataset.ok='pending';
      const [ok]=await Promise.all([inspect(item),reduce()?null:new Promise(r=>setTimeout(r,swift))]);
      if(signal.aborted)return;
      if(!ok)failures.push(name);
      item.dataset.ok=stations[i].dataset.ok=String(ok);
      item.setAttribute('aria-label',name+(ok?' responded':' did not respond as expected'));
      tally.textContent=String(i+1-failures.length);
    }
    arc.style.setProperty('--sweep','180deg');
    output.textContent=failures.length?'Check failed':'Pages responded';
    report.textContent=failures.length?'Check failed for '+failures.join(', ')+'.':'All five pages returned the expected HTML.';
    button.firstElementChild.textContent='Run again';
    button.removeAttribute('aria-disabled');
  },{signal});
}

// Scroll simply turns the comparison and unfolds 33 sheets. No spacers,
// pinned scroll or permanent render loop. The native scroll position is also
// the point we return to after a room closes.
onPage('vega-v1',()=>{
  const lifetime=new AbortController();
  const {signal}=lifetime;
  const front=document.querySelector('main');
  const enter=document.documentElement.classList.contains('vega-entry')&&!arrival()&&navigationType()==='load'&&!reduce()&&!scrollY;
  const dial=conversion(front.querySelector('[data-instrument]'),signal,enter);
  document.documentElement.classList.remove('vega-entry');
  const work=front.querySelector('[data-archive]');
  const compare=archive(work,signal);
  checker(front.querySelector('[data-release]'),signal);
  const stack=front.querySelector('.stack');
  const paper=work.querySelector('.paper');
  const jump=document.querySelector('.jump');
  const dock=document.querySelector('.dock');
  const form=front.querySelector('form');
  for(const field of form.querySelectorAll('input[name=name],textarea[name=message]')){
    field.addEventListener('input',()=>{
      const prompt=field.name==='name'?'Enter your name.':'Enter your message.';
      field.setCustomValidity(field.value&&!field.value.trim()?prompt:'');
    },{signal});
  }
  const scenes=bindRooms(front.querySelector('[data-history]'),signal,dial);
  restoreScroll();
  let raf=0,prevTop,prevFan,prevCompare;
  const progress=(el,start,finish)=>{
    const b=el.getBoundingClientRect();
    const ratio=(b.y+b.height*.5)/innerHeight;
    const t=clamp((start-ratio)/(start-finish));
    return t*t*(3-2*t);
  };
  function frame(){
    raf=0;
    const rm=reduce();
    const wipe=rm?1:progress(paper,.92,.48);
    const fan=rm?1:progress(stack,.99,.53);
    const top=scrollY>work.offsetTop-100;
    if(wipe!==prevCompare){compare(wipe);prevCompare=wipe}
    if(fan!==prevFan){stack.style.setProperty('--open',fan);prevFan=fan}
    if(top!==prevTop){
      prevTop=top;
      jump.href=top?'#top':'#work';
      jump.lastElementChild.textContent=top?'Top':'The work';
      jump.firstElementChild.setAttribute('class','direction '+(top?'up':'down'));
    }
    scenes(progress(front.querySelector('[data-lens]'),.99,.5));
    dock.classList.toggle('typing',form.contains(document.activeElement)||form.getBoundingClientRect().bottom<innerHeight*.88);
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  for(const type of ['scroll','resize','focusin','focusout']) window.addEventListener(type,queue,{signal,passive:true});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',queue,{signal});
  frame();
  return ()=>{cancelAnimationFrame(raf);lifetime.abort()};
});
