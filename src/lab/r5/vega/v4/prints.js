import {face} from './weave.js';
import {shape} from './shape.js';
import {spool} from './spool.js';
import {motion,clamp} from './motion.js';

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
  const move=printer(figure.querySelector('.housing'),shape,signal);
  return (_,p)=>move(p);
}
export function checkPrint(section,signal){
  const count=printer(section.querySelector('.count-window'),spool,signal,['0/5','1/5','2/5','3/5','4/5','5/5']);
  const motor=motion(count,0,5,signal);
  return n=>n?motor.to(n):motor.set(0);
}
export function launchPrint(proof){
  const marks=[...proof.querySelectorAll('.scale-mark')];
  const count=proof.querySelector('[data-counted]');
  let previous;
  return t=>{
    const pages=Math.round(t*marks.length);
    if(previous!==pages){
      previous=pages;
      count.textContent=String(pages);
      marks.forEach((m,i)=>m.classList.toggle('measured',i<pages));
    }
    proof.style.setProperty('--open',t);
    proof.style.setProperty('--release',clamp((t-.67)/.33));
  };
}
