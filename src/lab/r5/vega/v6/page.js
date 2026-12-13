import {onPage,restoreScroll,arrival,navigationType} from '../../../r3/shared/chrome.js';
import {motion,drag,keys,clamp,handoff,swift,reduce} from './motion.js';
import {bindRooms} from './portal.js';
import {ratePrint,launchPrint,checkPrint} from './prints.js';
import {bindReader} from './reader.js';

function conversion(figure,signal,enter){
  const wheel=figure.querySelector('[data-wheel]');
  const print=ratePrint(figure,signal);
  const units=figure.querySelector('[data-units]');
  const buttons=[...figure.querySelectorAll('[data-rate]')];
  const count=buttons.map(b=>Number(b.dataset.count));
  const dates=figure.querySelector('.dates');
  let active;
  function render(p) {
    const i=Math.round(p);
    // Only the three dated measurements are printed on the tape. The
    // caption follows whichever one is closest to the centre.
    print(count[i],p);
    figure.style.setProperty('--pos',p);
    if(i===active)return;
    active=i;
    const {rate,quarter,count:n}=buttons[i].dataset;
    figure.dataset.total=units.textContent=n;
    wheel.setAttribute('aria-valuenow',i);
    wheel.setAttribute('aria-valuetext',quarter+', '+rate+', '+n+' form submissions per 1,000 page views');
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  }
  const motor=motion(render,enter?0:2,2,signal);
  motor.set(motor.value);
  if(enter) {
    document.documentElement.classList.remove('vega-entry');
    // One continuous sweep with a moment on the intermediate measurement.
    const curve=t=>t*t*(3-2*t);
    const pulse=p=>p<.5?curve(clamp((p-.08)/.36)):1+curve(clamp((p-.54)/.46));
    motor.to(2,handoff,0,p=>pulse(p)/2);
  }
  const go=i=>motor.to(i);
  drag(wheel,motor,signal,{scale:1.95,tap:x=>go(x<.42?(active+2)%3:(active+1)%3)});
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
  // A fully clipped image can remain unloaded even while its parent is
  // visible. Bring all three plates in before the first drag or replay.
  const loadPlates=()=>{
    for(const img of paper.querySelectorAll('img'))img.loading='eager';
  };
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      loadPlates();
      observer.disconnect();
    },{rootMargin:'80% 0px'});
    observer.observe(section);
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  }else loadPlates();
  const link=section.querySelector('[data-files]');
  const sources=link.dataset.files.split(' ');
  const dates=['May 2024','December 2024','December 2024 form'];
  const demo=section.querySelector('[data-demo]');
  const spot=section.querySelector('[data-hotspot]');
  const report=section.querySelector('[data-demo-state]');
  let open=false;
  function linkTo(i){
    link.href=sources[i];
    link.setAttribute('aria-label','Enlarge '+dates[i]+' capture');
  }
  function displayForm(value){
    open=value;
    section.dataset.modal=String(value);
    demo.setAttribute('aria-pressed',String(value));
    spot.setAttribute('aria-pressed',String(value));
    spot.setAttribute('aria-label',value?'Close the archived demo form':'Replay the December demo button');
    demo.firstElementChild.textContent=value?'Close form':'Open form';
    report.textContent=value?'December 2024. The booking form opens over the homepage.':'Archived form closed.';
    linkTo(value?2:active);
  }
  const edges=[...section.querySelectorAll('[data-edge]')];
  let active=-1;
  const motor=motion(p=>{
    const i=Math.round(p);
    const amount=Math.round(p*100);
    section.style.setProperty('--comparison',p);
    spot.hidden=amount<98;
    paper.style.setProperty('--wipe',(1-p)*100+'%');
    paper.setAttribute('aria-valuenow',amount);
    paper.setAttribute('aria-valuetext',amount===0||amount===100?dates[i]:amount+'% of the December 2024 capture');
    if(active===i)return;
    active=i;
    linkTo(i);
    edges.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  },0,1,signal);
  let touched=false;
  const own=()=>{touched=true;if(open)displayForm(false)};
  function replay(){
    touched=true;
    if(!open)motor.set(1);
    displayForm(!open);
  }
  bindReader(section,link,signal,replay);
  demo.addEventListener('click',replay,{signal});
  spot.addEventListener('click',replay,{signal});
  section.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open){displayForm(false);demo.focus({preventScroll:true})}
    else if((e.key==='Enter'||e.key===' ')&&e.target===paper){e.preventDefault();replay()}
  },{signal});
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
  const tally=section.querySelector('[data-responded]');
  const show=checkPrint(section,signal);
  const counter=n=>{
    tally.textContent=String(n);
    show(n);
  };
  counter(0);
  const report=section.querySelector('[data-report]');
  const output=section.querySelector('[data-current]');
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
    targets.forEach(t=>{delete t.dataset.ok;t.removeAttribute('aria-label')});
    counter(0);
    report.textContent='Checking five pages on this site.';
    const failures=[];
    for(const [i,item] of targets.entries()){
      if(signal.aborted)return;
      const name=item.textContent.trim();
      output.textContent=name;
      item.dataset.ok='pending';
      const [ok]=await Promise.all([inspect(item),reduce()?null:new Promise(r=>setTimeout(r,swift))]);
      if(signal.aborted)return;
      if(!ok)failures.push(name);
      item.dataset.ok=String(ok);
      item.setAttribute('aria-label',name+(ok?' responded':' did not respond as expected'));
      counter(i+1-failures.length);
    }
    output.textContent=failures.length?'Check failed':'Pages responded';
    report.textContent=failures.length?'Check failed for '+failures.join(', ')+'.':'All five pages returned the expected HTML.';
    button.firstElementChild.textContent='Run again';
    button.removeAttribute('aria-disabled');
  },{signal});
}

// Scroll moves the comparison and measures the 33-page launch. No spacers,
// pinned scroll or permanent render loop. The native scroll position is also
// the point we return to after a room closes.
onPage('vega-v6',()=>{
  const lifetime=new AbortController();
  const {signal}=lifetime;
  const front=document.querySelector('main');
  const enter=document.documentElement.classList.contains('vega-entry')&&!arrival()&&navigationType()==='load'&&!reduce()&&!scrollY;
  const readings=conversion(front.querySelector('[data-instrument]'),signal,enter);
  document.documentElement.classList.remove('vega-entry');
  const work=front.querySelector('[data-archive]');
  const compare=archive(work,signal);
  checker(front.querySelector('[data-release]'),signal);
  const stack=front.querySelector('.stack');
  const proof=front.querySelector('.proof');
  const reveal=launchPrint(proof,signal);
  const paper=work.querySelector('.paper');
  const aperture=front.querySelector('[data-lens]');
  const jump=document.querySelector('.jump');
  const dock=document.querySelector('.dock');
  const form=front.querySelector('form');
  for(const field of form.querySelectorAll('input[name=name],textarea[name=message]')){
    field.addEventListener('input',()=>{
      const prompt=field.name==='name'?'Enter your name.':'Enter your message.';
      field.setCustomValidity(field.value&&!field.value.trim()?prompt:'');
    },{signal});
  }
  const scenes=bindRooms(front.querySelector('[data-history]'),signal,readings);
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
    const wipe=rm||scrollY>=work.offsetTop-2?1:progress(paper,.93,.595);
    const fan=rm?1:progress(stack,.97,.56);
    const top=scrollY>work.offsetTop-100;
    if(wipe!==prevCompare){compare(wipe);prevCompare=wipe}
    if(fan!==prevFan){
      reveal(fan);
      prevFan=fan;
    }
    if(top!==prevTop){
      prevTop=top;
      jump.href=top?'#top':'#work';
      jump.lastElementChild.textContent=top?'Top':'The work';
      jump.firstElementChild.setAttribute('class','direction '+(top?'up':'down'));
    }
    scenes(progress(aperture,.802,.478));
    dock.classList.toggle('typing',form.contains(document.activeElement)||form.getBoundingClientRect().bottom<innerHeight*.88);
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  for(const type of ['scroll','resize','focusin','focusout']) window.addEventListener(type,queue,{signal,passive:true});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',queue,{signal});
  frame();
  return ()=>{cancelAnimationFrame(raf);lifetime.abort()};
});
