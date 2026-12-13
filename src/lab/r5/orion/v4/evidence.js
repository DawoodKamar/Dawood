import { reduced } from '../../../r3/shared/chrome.js';

// The two views are dated captures, so only the reveal is continuous.
// The controls always name a real picture with its actual field count.
export function evidence(proof, signal, initial=0) {
  const buttons=[...proof.querySelectorAll('.compare button')];
  const shots=[...proof.querySelectorAll('.prints a')];
  const window=proof.querySelector('.prints');
  let side=initial,touched=false,start,skip=0,auto;
  function show(i) {
    side=i;
    proof.dataset.side=String(side);
    proof.classList.remove('peeking');
    proof.style.removeProperty('--cover');
    shots.forEach((el,j)=>{
      const on=i===j;
      buttons[j].setAttribute('aria-pressed',String(on));
      el.tabIndex=on?0:-1;
      el.toggleAttribute('inert',!on);
      if(on)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true');
    });
  }
  show(initial);
  for(const [i,b] of buttons.entries())b.addEventListener('click',()=>{
    touched=true;show(i);
  },{signal});
  window.addEventListener('dragstart',e=>e.preventDefault(),{signal});
  window.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,width:window.offsetWidth,time:e.timeStamp,fraction:side};
    skip=0;
  },{signal});
  window.addEventListener('pointermove',e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x;
    if(!start.dragging) {
      if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-start.y))return;
      start.dragging=true;
      touched=true;
      window.setPointerCapture(e.pointerId);
      proof.classList.add('peeking');
    }
    const p=Math.min(1,Math.max(0,side-dx/start.width));
    start.fraction=p;
    proof.style.setProperty('--cover',((1-(reduced()?Math.round(p):p))*100).toFixed(3)+'%');
  },{signal,passive:true});
  function finish(e){
    // Transferring implicit capture from the image to the window fires an
    // extra, bubbling lostpointercapture. Only the window can end the drag.
    if(e.type==='lostpointercapture'&&e.target!==window)return;
    if(!start||start.id!==e.pointerId)return;
    if(start.dragging){
      skip=performance.now()+380;
      const dx=e.clientX-start.x;
      const quick=e.type==='pointerup'&&Math.abs(dx)>22&&e.timeStamp-start.time<340;
      show(quick?Number(dx<0):Math.round(start.fraction));
    }
    start=null;
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,finish,{signal});
  window.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!start?.dragging)start=null},{signal});
  window.addEventListener('click',e=>{if(e.detail&&performance.now()<skip)e.preventDefault()},{signal,capture:true});
  return {
    play(){
      auto=setTimeout(()=>{
        if(!touched&&!start&&!reduced()&&!proof.matches(':focus-within,:hover'))show(1);
      },1080);
    },
    dispose(){clearTimeout(auto);return side},
  };
}
