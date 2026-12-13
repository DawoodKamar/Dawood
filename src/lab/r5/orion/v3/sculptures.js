// Two more arrangements of the same steel. Each pin has a permanent
// identity in both layouts, including the eight unsuccessful test calls.
import { cast, finishes } from './metal.js';
import { reduced } from '../../../r3/shared/chrome.js';

const {PI,sin,cos,hypot,max,min,round,floor}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>x*x*(3-2*x);
const lerp=(a,b,t)=>a+(b-a)*t;
const turn=(x,y,a)=>[x*cos(a)-y*sin(a),.84*(y*cos(a)+x*sin(a))];

export function handset(){
  const pins=[];
  const counts=[3,4,5,5,5,2,2,2,2];
  const arch=[3.8,2.6,1.6,.88,.5,.24,.08,.02,0];
  for(const side of [-1,1]) for(const [col,rows] of counts.entries()){
    const u=side*(counts.length-col-.5);
    for(let row=0;row<rows;row++){
      const [x,y]=turn(u,arch[col]+row,-2.53);
      const lit=row!==rows-1||col>=4;
      pins.push({x,y,h:1.14+.21*cos(u*.37),lit});
    }
  }
  return pins;
}

export function checkmark(){
  function distance(x,y,a,b,c,d) {
    const u=c-a, v=d-b;
    const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));
    return hypot(x-a-u*t,y-b-v*t);
  }
  const sites=[];
  for(let j=0;j<28;j++)for(let i=0;i<38;i++){
    const line=min(distance(i,j,4,13,13,22),distance(i,j,13,22,32,4));
    // Fit the nearest 217 pin centres to the two strokes of the check.
    const d=line+(sin(i+j*.7)+1)*.001;
    const [x,y]=turn(i-18,j-14,.085);
    sites.push({x,y,h:2.4+.45*cos(i*.25+j*.5),d,lit:true});
  }
  return sites.sort((a,b)=>a.d-b.d).slice(0,217);
}

const W=960,H=670;
function fit(points,padding){
  const bounds=fn=>points.map(fn);
  const x0=min(...bounds(p=>p.x)), x1=max(...bounds(p=>p.x));
  const y0=min(...bounds(p=>p.y-p.h)),y1=max(...bounds(p=>p.y));
  const u=min(W/(x1-x0+padding),H/(y1-y0+padding+.65));
  const l=(W-u*(x1+x0))/2, t=(H-u*(y1+y0))*.5-u*.07;
  return points.map(p=>({x:l+p.x*u,y:t+p.y*u,h:p.h*u,d:u*.963}));
}
function arrange(phone){
  const raw=phone?handset():checkmark();
  const cols=phone?12:31;
  raw.sort((a,b)=>Number(b.lit)-Number(a.lit)||a.y-b.y);
  const rows=[];
  for(let i=0;i<raw.length;i+=cols){
    const slice=raw.slice(i,i+cols);
    slice.sort((a,b)=>Number(b.lit)-Number(a.lit)||a.x-b.x);
    rows.push(...slice);
  }
  const symbol=fit(rows,phone?3.35:3.95);
  const tiles=fit(rows.map((_,i)=>({x:i%cols,y:floor(i/cols)*(phone?1.43:1.6),h:phone?.58:.7})),phone?2.5:2.2);
  return rows.map(({lit},i)=>({a:symbol[i],b:tiles[i],lit,order:i}));
}

// Render shadows only when dimensions change. During a turn the two
// contact shadows crossfade as the pins leave and settle into their seats.
function shadows(pins,key,scale,phone) {
  const off=document.createElement('canvas');
  off.width=round(W*scale);off.height=round(H*scale);
  const c=off.getContext('2d');
  c.scale(scale,scale);
  const d=pins[0][key].d;
  c.shadowColor=phone?'#000e':'#322b24a8';
  c.shadowBlur=d*scale*.79;
  c.shadowOffsetX=d*scale*.22;c.shadowOffsetY=d*scale*.26;
  c.fillStyle=phone?'#000b':'#4b3b2759';
  for(const p of pins) {
    const {x,y}=p[key];
    c.beginPath();c.ellipse(x,y,d*.45,d*.34,0,0,PI*2);c.fill();
  }
  return off;
}

export function sculpture(figure,signal,initial=false) {
  const phone=figure.matches('.voice');
  const bed=figure.querySelector('.bank,.requests');
  const canvas=bed.querySelector('canvas'), c=canvas.getContext('2d');
  const button=figure.querySelector('.formation');
  const caption=button.querySelector('[data-mode]');
  const pins=arrange(phone);
  if(!c)return {play(){},dispose(){return false}};
  const {copper,iron,white}=finishes();
  let grid=initial,position=Number(grid),turning,raf=0,visible=false;
  let scale,projection,plan,pressed=0,tip=-1000,weight=0,start=-1000;
  function resize(){
    if(!visible)return;
    const width=min(1500,round(canvas.clientWidth*min(2,max(1.5,devicePixelRatio))));
    if(!width||canvas.width===width&&projection)return;
    canvas.width=width; canvas.height=round(width*H/W);
    scale=width/W;
    projection=shadows(pins,'a',scale,phone);
    plan=shadows(pins,'b',scale,phone);
    request();
  }
  function paint(t) {
    raf=0;
    if(!projection||signal.aborted||document.hidden||!visible)return;
    const calm=reduced();
    if(turning){
      const step=calm?1:clamp((t-turning.t)/800);
      position=lerp(turning.from,Number(grid),ease(step));
      if(step===1) turning=null;
    }
    const pulse=calm?1:clamp((t-start)/800);
    if(calm)pressed=weight=0;
    weight+=(pressed-weight)*.28;
    if(Math.abs(weight-pressed)<.005)weight=pressed;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    if(position<1){c.globalAlpha=(1-position)**2;c.drawImage(projection,0,0)}
    if(position>0){c.globalAlpha=position**2;c.drawImage(plan,0,0)}
    c.globalAlpha=1;
    c.scale(scale,scale);
    for(const p of pins){
      const {a,b,lit}=p;
      const k=ease(clamp(position*1.19-.19*(a.x/W)));
      p.x=lerp(a.x,b.x,k);
      p.y=lerp(a.y,b.y,k);
      p.d=lerp(a.d,b.d,k);
      const phase=clamp(pulse*1.97-.97*p.x/W);
      const hit=sin(PI*phase);
      const wave=weight*Math.exp(-((p.x-tip)**2)/11500);
      p.h=lerp(a.h,b.h,k)+p.d*((phone?.68:1.46)*hit+wave*.59+.49*sin(k*PI));
      // During the first stroke all caps start as unplated steel.
      p.face=lit&&phase>.18?copper:lit?iron[1]:white[1];
    }
    pins.sort((a,b)=>a.y-b.y||a.order-b.order);
    for(const p of pins)cast(c,p.face,p.x,p.y,p.d,p.h);
    if(turning||pulse<1||weight!==pressed) request();
  }
  function request(){
    if(!raf&&visible&&!document.hidden&&!signal.aborted)raf=requestAnimationFrame(paint);
  }
  function label(){
    const action=grid?(phone?'Phone':'Check'):'Grid';
    button.setAttribute('aria-pressed',String(grid));
    button.setAttribute('aria-label',action+' view of '+(phone?'60 test calls':'217 pull requests'));
    caption.textContent=action;
  }
  function toggle(){
    grid=!grid;
    label();start=-1000;
    turning={t:performance.now(),from:position};request();
  }
  button.disabled=false;
  button.addEventListener('click',toggle,{signal});
  let down;
  bed.addEventListener('pointerdown',e=>{
    if(e.button===0&&e.isPrimary)down={x:e.clientX,y:e.clientY};
  },{signal});
  bed.addEventListener('pointerup',e=>{
    if(down&&hypot(e.clientX-down.x,e.clientY-down.y)<7)toggle();
    down=null;pressed=0;request();
  },{signal});
  bed.addEventListener('pointermove',e=>{
    if(reduced()||!e.isPrimary)return;
    const box=canvas.getBoundingClientRect();
    tip=(e.clientX-box.x)/box.width*W;pressed=1;request();
  },{signal,passive:true});
  for(const name of ['pointerleave','pointercancel']) bed.addEventListener(name,()=>{down=null;pressed=0;request()},{signal});
  const resizeWatch=new ResizeObserver(resize);
  const view=new IntersectionObserver(([e])=>{
    // Finish the lift when a visitor scrolls quickly past a sculpture.
    if(!e.isIntersecting&&visible) {
      start=-1000;pressed=weight=0;
      turning=null;position=Number(grid);
      cancelAnimationFrame(raf);paint(performance.now());
    }
    if(e.isIntersecting){
      visible=true;
      resize();
      if(projection) {
        cancelAnimationFrame(raf);
        paint(performance.now());
        bed.classList.add('built');
      }
    } else visible=false;
  },{rootMargin:'250px 0px'});
  document.addEventListener('visibilitychange',request,{signal});
  resizeWatch.observe(canvas);view.observe(figure);
  label();
  return {
    play(){if(!reduced()&&!turning&&!grid){start=performance.now();request()}},
    dispose(){cancelAnimationFrame(raf);view.disconnect();resizeWatch.disconnect();return grid},
  };
}
