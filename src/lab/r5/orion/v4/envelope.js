import { cast, finishes } from './metal.js';
import { reduced } from '../../../r3/shared/chrome.js';

// Three separate strokes, one for each field. Only validity flags enter
// the renderer. The text of a message never goes into an image.
function pattern(){
  const pins=[];
  for(let row=0;row<17;row++)for(let col=0;col<25;col++){
    const edge=Math.min(col,24-col);
    const frame=edge<2||row<2||row>14;
    const fold=Math.abs(row-1-.73*edge)<=1.18;
    const bottom=edge<=9&&Math.abs(row-15+.72*edge)<=1.04;
    const part=frame?0:fold?1:bottom?2:-1;
    const x=col-12,y=row-8;
    pins.push({
      x:15+.978*x+.21*y,y:12.05+.83*(.978*y-.21*x),
      part,h:part<0?1.24:part===1?2.76:2.43,
      phase:col/24,
    });
  }
  return pins.sort((a,b)=>a.y-b.y);
}
export function letterbox(host,signal){
  const canvas=host.querySelector('canvas');
  const c=canvas.getContext('2d');
  if(!c)return {set(){},destroy(){}};
  const pins=pattern();
  const {iron,white,copper}=finishes();
  const groups=[0,1,2].map(()=>({to:0,from:0,at:-600,value:0}));
  let visible=false,frame=0,unit=1,shade;
  function resize(){
    if(!visible)return;
    const width=Math.min(1070,Math.round(canvas.clientWidth*2.3));
    if(!width||width===canvas.width&&shade)return;
    unit=width/30;
    canvas.width=width;canvas.height=Math.round(22*unit);
    shade=document.createElement('canvas');
    shade.width=width;shade.height=canvas.height;
    const pen=shade.getContext('2d');
    pen.scale(unit,unit);
    pen.translate(15,12.6);pen.scale(1,.83);pen.rotate(-.211);
    pen.fillStyle='#3f3a2e45';
    pen.shadowBlur=unit*1.64;pen.shadowColor='#2825199c';
    pen.shadowOffsetX=unit*.38;pen.shadowOffsetY=unit*.65;
    pen.fillRect(-12.25,-8.25,24.5,16.5);
    request();
  }
  function request(){
    if(!frame&&visible&&!signal.aborted)frame=requestAnimationFrame(draw);
  }
  function draw(t){
    frame=0;
    if(!visible||!shade||signal.aborted)return;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.drawImage(shade,0,0);
    let moving=false;
    for(const group of groups) {
      const k=reduced()?1:Math.max(0,Math.min(1,(t-group.at)/300));
      if(k<1)moving=true;
      group.value=group.from+(group.to-group.from)*k;
    }
    for(const p of pins){
      const active=groups[p.part]?.value||0;
      const k=Math.max(0,Math.min(1,active*1.54-.54*p.phase));
      const sprite=p.part<0?iron[4]:k>.44?copper:white[1];
      const h=p.h+.48*k+.52*Math.sin(Math.PI*k);
      cast(c,sprite,p.x*unit,p.y*unit,.963*unit,h*unit);
    }
    host.classList.add('stamped');
    if(moving)request();
  }
  const resizeWatch=new ResizeObserver(resize);
  const view=new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;
    if(visible){resize();request()}
  },{rootMargin:'240px 0px'});
  view.observe(host);resizeWatch.observe(host);
  return {
    set(i,on){
      const g=groups[i];
      if(g.to===Number(on))return;
      g.from=g.value;g.to=Number(on);g.at=performance.now();
      host.dataset.valid=String(groups.reduce((sum,part)=>sum+part.to,0));
      request();
    },
    destroy(){
      cancelAnimationFrame(frame);view.disconnect();resizeWatch.disconnect();
    }
  };
}
