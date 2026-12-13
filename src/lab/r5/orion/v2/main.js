import { onPage, reduced, arrival, navigationType } from '../../../r3/shared/chrome.js';
import { instrument } from './instrument.js';
import './portal.js';

const ease='cubic-bezier(.18,.89,.22,1)';
let retained = {};
onPage('orion-v2',()=>{
  const abort = new AbortController();
  const {signal}=abort;
  const $ = s=>document.querySelector(s);
  const all = s=>[...document.querySelectorAll(s)];
  const returning=arrival()==='back'||navigationType()==='traverse';
  if(!returning) retained={};
  const enter=!returning && !reduced() && !location.hash && scrollY<4;
  if(enter) $('.identity').classList.add('stamped');
  const dispose=instrument($('.instrument'),signal,{...retained,enter});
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
  const buttons=all('.compare button');
  const shots=all('.prints a');
  let side=retained.side??0;
  let touched=returning;
  function show(i,animate=true) {
    const prev=side;
    side=i;proof.dataset.side=String(side);
    shots.forEach((el,j)=>{
      buttons[j].setAttribute('aria-pressed',String(j===i));
      el.tabIndex=j===i?0:-1;
      el.toggleAttribute('inert',j!==i);
      if(j===i) el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true');
      el.getAnimations().forEach(a=>a.cancel());
      if(prev===i||!animate||reduced())return;
      if(j===i)el.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:800,easing:ease});
      else el.animate([{opacity:1,clipPath:'inset(0)'},{opacity:1,clipPath:'inset(0 0 0 100%)'}],{duration:800,easing:ease});
    });
  }
  show(side,false);
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{touched=true;show(i)},{signal}));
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
  if(returning){
    stems.forEach(el=>el.classList.add('lit'));
    trigger.querySelector('.trigger-label').textContent='19 demos';
  }
  function lift(group) {
    if(reduced())return;
    group.querySelectorAll('i').forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      const bank=group.matches('.bank');
      const n=bank?i%12+Math.floor(i/12)*.8:i;
      const delay=n*(bank?30:25);
      const kick=bank?(el.classList.contains('passed')?parseFloat(el.style.getPropertyValue('--rise'))*26:0):25;
      el.animate([{transform:'translateY(0)'},{transform:'translateY(-'+kick+'%)',offset:.41},{transform:'translateY(0)'}],
        {duration:300,delay,easing:'ease-in-out'});
    });
  }
  const replay=$('.replay');
  replay.hidden=reduced();
  replay.addEventListener('click',()=>lift($('.bank')),{signal});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{replay.hidden=reduced()},{signal});
  let flip;
  const watch=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries){
      if(!isIntersecting) continue;
      watch.unobserve(target);
      if (reduced() || returning) continue;
      if(target.matches('.tour')){
        if(!complete) applyFix();
      } else if(target.matches('.requests')){
        // Animate one strip per column, keeping 217 individual pin faces.
        for(const [i,strip] of [...target.children].entries()){
          strip.animate([{transform:'translateY(4%)',opacity:.24},{transform:'translateY(-1%)',opacity:1,offset:.74},{transform:'none'}],{duration:300,delay:i*16,fill:'backwards',easing:ease});
        }
      } else if(target===proof) {
        flip=setTimeout(()=>{
          if(!touched && !reduced() && !proof.matches(':focus-within,:hover')) show(1);
        },1150);
      } else lift(target);
    }
  },{threshold:.48});
  all('.bank,.tour,.proof,.requests').forEach(e=>watch.observe(e));

  const inputs=all('.field input,.field textarea');
  const lights=all('.trio i');
  inputs.forEach((el,i)=>{
    if(retained.form) el.value=retained.form[i];
    const update=()=>{
      el.setCustomValidity(el.value && !el.value.trim()?'Please enter your '+el.name+'.':'');
      lights[i].classList.toggle('on',el.validity.valid);
    };
    el.addEventListener('input',update,{signal});
    el.addEventListener('change',update,{signal});
    update();
  });
  return ()=>{
    abort.abort();cancelAnimationFrame(raf);cancelAnimationFrame(ripple);clearTimeout(flip);watch.disconnect();
    retained={...dispose(),side,form:inputs.map(el=>el.value)};
  };
});
