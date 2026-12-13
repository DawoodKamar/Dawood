import {face} from './weave.js';
import {shape} from './shape.js';
import {countAt,tips} from './length.js';
import {spool} from './spool.js';
import {motion,clamp,drag,keys} from './motion.js';

// The folds are shaded once, offline. Only the ink needs to move. Its curves
// and all the graduations use the same projection as the woven blue backing.
function printer(container,geometry,signal,labels){
  const canvas=container.querySelector('canvas');
  const context=canvas.getContext('2d');
  if(!context)return ()=>{};
  const draw=face(context,geometry);
  let at=0;
  function move(p){
    at=p;
    draw(at,labels);
  }
  function resize(){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    const density=Math.min(2.5,devicePixelRatio,1320/width);
    canvas.width=Math.round(width*density);
    canvas.height=Math.round(height*density);
    move(at);
    container.dataset.print='';
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  return move;
}

export function ratePrint(figure,signal){
  const housing=figure.querySelector('.housing');
  const plane=housing.querySelector('[data-tips]');
  const move=printer(housing,shape,signal);
  return (_,p)=>{
    const length=countAt(p);
    plane.setAttribute('d',tips(length));
    housing.style.setProperty('--length',length/51);
    move(p);
  };
}
export function checkPrint(section,signal){
  const count=printer(section.querySelector('.count-window'),spool,signal,['0/5','1/5','2/5','3/5','4/5','5/5']);
  const motor=motion(count,0,5,signal);
  return n=>n?motor.to(n):motor.set(0);
}
// The timed sweep and a manual scrub share one position. The 33 markings
// stand for the 33 pages. The text is a record of the named stage, never
// a simulated live audit of somebody else's site.
export function launchPrint(proof,signal){
  const buttons=[...proof.querySelectorAll('[data-stage]')];
  const readout=proof.querySelector('[data-stage-readout]');
  const last=buttons.length-1;
  let previous,manual=false,dragged=false;
  const motor=motion(p=>{
    const active=Math.round(p);
    proof.style.setProperty('--open',p/last);
    if(previous===active)return;
    previous=active;
    readout.textContent=buttons[active].dataset.stage;
    buttons.forEach((b,k)=>{
      b.classList.toggle('done',k<=active);
      b.setAttribute('aria-pressed',String(k===active));
    });
  },0,last,signal);
  const go=i=>{manual=true;motor.to(i)};
  const stepAt=x=>clamp(x*buttons.length-.5,0,last);
  drag(proof,motor,signal,{
    max:last,scale:buttons.length,
    absolute:x=>{manual=true;return stepAt(x)},
    tap:x=>go(Math.round(stepAt(x))),
    end:value=>{dragged=value}
  });
  buttons.forEach((b,k)=>{
    b.addEventListener('click',e=>{
      if(!dragged||!e.detail)go(k);
      dragged=false;
    },{signal});
    keys(b,signal,()=>previous,i=>{go(i);buttons[i].focus({preventScroll:true})},last);
  });
  return p=>{if(!manual)motor.set(p*last)};
}
