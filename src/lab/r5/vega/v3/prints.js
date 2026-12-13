import {dimensions,imprint} from './relief.js';
import {clamp,reduce} from './motion.js';

const phi=Math.PI;
function reserve(canvas,maxWidth,signal){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx||!globalThis.Path2D?.prototype.addPath||!globalThis.DOMMatrix)return ()=>{};
  let deviceWidth=0,latest;
  const show=()=>{
    if(!latest||!deviceWidth||signal.aborted)return;
    const {count,depth,options,active}=latest;
    const size=Math.min(active?690:maxWidth,deviceWidth);
    if(canvas.width!==size){
      canvas.width=size;
      canvas.height=Math.round(size*dimensions[1]/dimensions[0]);
    }
    imprint(ctx,count,depth,options);
    canvas.parentElement.dataset.print='ready';
  };
  const size=()=>{
    deviceWidth=Math.ceil(canvas.clientWidth*Math.min(2.5,window.devicePixelRatio||1));
    show();
  };
  size();
  const dimensionsObserver=new ResizeObserver(size);
  dimensionsObserver.observe(canvas);
  signal.addEventListener('abort',()=>dimensionsObserver.disconnect(),{once:true});
  return (count,depth,options,active=false)=>{
    latest={count,depth,options,active};
    show();
  };
}

export function ratePrint(figure,signal){
  const show=reserve(figure.querySelector('canvas'),1080,signal);
  return (n,point)=>{
    const moving=!reduce()&&Math.abs(point-Math.round(point))>.0001;
    const angle=moving?Math.sin(phi*(point%1)):0;
    const turn=angle**9;
    show(n,n,{turn,throwX:moving?Math.sin(phi*2*point)*.19:0},moving);
    figure.style.setProperty('--turn',turn.toFixed(4));
  };
}
export function launchPrint(proof,signal){
  const show=reserve(proof.querySelector('canvas'),830,signal);
  return t=>{
    // The artwork carries one layer for each page. Its cover folds back
    // while the underlying, unmodified launch screenshot comes into view.
    const phase=clamp(t/.69);
    const depth=1+Math.round(32*phase);
    show(33,depth,{throwX:-.13*(1-phase)},t>0&&t<1);
    proof.style.setProperty('--open',t);
    proof.style.setProperty('--release',clamp((t-.47)/.53));
  };
}
export function checkPrint(tester,signal){
  const show=reserve(tester.querySelector('canvas'),582,signal);
  return n=>show(n,Math.max(1,n),{pose:3});
}
