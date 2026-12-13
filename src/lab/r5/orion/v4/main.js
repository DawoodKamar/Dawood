import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { instrument } from './instrument.js';
import { sculpture } from './sculptures.js';
import { evidence } from './evidence.js';
import { letterbox } from './envelope.js';
import './portal.js';

let retained = {};
onPage('orion-v4',()=>{
  const abort = new AbortController();
  const {signal}=abort;
  const $ = s=>document.querySelector(s);
  const all = s=>[...document.querySelectorAll(s)];
  const returning=arrival()==='back'||navigationType()==='traverse';
  if(!returning) retained={};
  const enter=!returning && !reduced() && !location.hash && scrollY<4;
  const dispose=instrument($('.instrument'),signal,{...retained,enter});
  const phone=sculpture($('.voice'),signal,retained.receiver);
  const gate=sculpture($('.tester'),signal,retained.check);
  const ids=all('.dock [data-index]').map(el=>({el,section:document.getElementById(el.dataset.index)}));
  let active, raf;
  function tick() {
    raf=0;
    let current=ids[0];
    for (const s of ids) if(s.section.getBoundingClientRect().top<=innerHeight*.43) current=s;
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-2) current=ids.at(-1);
    if(active!==current) {
      active?.el.removeAttribute('aria-current');
      active=current;
      current.el.setAttribute('aria-current','location');
    }
  }
  tick();
  function refresh() { if(!raf) raf=requestAnimationFrame(tick); }
  window.addEventListener('scroll',refresh,{signal,passive:true});
  window.addEventListener('resize',refresh,{signal});
  // Native anchors and history, with no permanent scroll-behaviour override.
  for(const {el,section} of ids) el.addEventListener('click',e=>{
    if(e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
  },{signal});

  const proof=$('.proof');
  const pair=evidence(proof,signal,retained.side);
  // A single switch propagates the same change to nineteen tours.
  const trigger=$('.trigger');
  const stems=all('.tour i');
  let ripple=0, complete=false;
  function applyFix(){
    cancelAnimationFrame(ripple);
    complete=true;
    const head=trigger.querySelector('.trigger-label');
    trigger.classList.add('pressed');
    stems.forEach(el=>el.classList.remove('lit'));
    const start=performance.now();
    let n=0;
    const draw=t=>{
      const phase=reduced()?1:Math.min(1,(t-start)/800);
      const lit=Math.min(19,Math.ceil(phase*19));
      while(n<lit)stems[n++].classList.add('lit');
      if(phase>.24)trigger.classList.remove('pressed');
      head.textContent=phase<1?String(n)+'/19':'19 demos';
      if(phase<1)ripple=requestAnimationFrame(draw);
      else $('.ring [role=status]').textContent='19 demos updated.';
    };
    ripple=requestAnimationFrame(draw);
  }
  trigger.addEventListener('click',applyFix,{signal});
  if(returning||reduced()){
    stems.forEach(el=>el.classList.add('lit'));
    trigger.querySelector('.trigger-label').textContent='19 demos';
  }
  const watch=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries){
      if(!isIntersecting) continue;
      watch.unobserve(target);
      if (reduced() || returning) continue;
      if(target.matches('.tour')){
        if(!complete) applyFix();
      } else if(target.matches('.requests')) {
        gate.play();
      } else if(target===proof) {
        pair.play();
      } else phone.play();
    }
  },{threshold:.48});
  all('.bank,.tour,.proof,.requests').forEach(e=>watch.observe(e));

  const letter=letterbox($('.letterbox'),signal);
  const inputs=all('.field input,.field textarea');
  const lights=all('.trio g');
  inputs.forEach((el,i)=>{
    if(retained.form) el.value=retained.form[i];
    const update=()=>{
      el.setCustomValidity(el.value && !el.value.trim()?'Please enter your '+el.name+'.':'');
      lights[i].classList.toggle('on',el.validity.valid);
      letter.set(i,el.validity.valid);
    };
    el.addEventListener('input',update,{signal});
    el.addEventListener('change',update,{signal});
    update();
  });
  return ()=>{
    abort.abort();letter.destroy();cancelAnimationFrame(raf);cancelAnimationFrame(ripple);watch.disconnect();
    retained={...dispose(),side:pair.dispose(),form:inputs.map(el=>el.value),receiver:phone.dispose(),check:gate.dispose()};
  };
});
