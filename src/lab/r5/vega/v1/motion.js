// One clock for a full turn and a shorter one for a touch settling into a stop.
// While the finger is down, position always wins over a running animation.
export const swift = 300;
export const handoff = 800;
export const glide = 'cubic-bezier(.22,.85,.22,1)';
export const clamp = (n,min=0,max=1) => Math.max(min, Math.min(max,n));
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = p => 1 - Math.pow(1-p,4);

export function motion(draw, initial, max, signal) {
  let position = initial;
  let job = 0;
  const stop = () => {cancelAnimationFrame(job); job = 0};
  function drawAt(to) {
    position=clamp(to,0,max);
    draw(position);
  }
  function set(to) {stop();drawAt(to)}
  function to(target,ms=swift,speed=0,curve=ease) {
    stop();
    target=clamp(target,0,max);
    const start=position;
    if (reduce() || Math.abs(start-target)<.001) {drawAt(target);return}
    const startTime=performance.now();
    function tick(t) {
      const u=clamp((t-startTime)/ms);
      const carry=clamp(speed*ms,-.56,.56)*u*(1-u)**3;
      drawAt(start+(target-start)*curve(u)+carry);
      if(u<1) job=requestAnimationFrame(tick); else job=0;
    }
    job=requestAnimationFrame(tick);
  }
  signal.addEventListener('abort',stop,{once:true});
  return {set,to,stop,get value(){return position}};
}

// A native vertical scroll cancels a touch. Movement across the axis is
// projected a short way ahead on release, with a maximum of one extra detent.
export function drag(node, motor, signal, {max=2,scale=3,tap,start,end,absolute,step=1}={}) {
  let active;
  const listen=(name,fn,capture=false)=>node.addEventListener(name,fn,{capture,signal});
  listen('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || active) return;
    const bounds=node.getBoundingClientRect();
    active={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,at:motor.value,
      speed:0,left:bounds.left,width:bounds.width,dragging:false};
    motor.stop();start?.();
  });
  listen('pointermove',e=>{
    const p=active;
    if(!p || e.pointerId!==p.id)return;
    if(!p.dragging){
      if(Math.abs(e.clientX-p.x)<4)return;
      if(Math.abs(e.clientX-p.x)<Math.abs(e.clientY-p.y)*.8)return;
      p.dragging=true;
      node.setPointerCapture(p.id);
    }
    const dx = e.clientX-p.last;
    const vel=dx*scale/p.width/Math.max(8,e.timeStamp-p.t);
    p.speed=.32*p.speed+.68*vel;
    p.last=e.clientX;p.t=e.timeStamp;
    const val=absolute?absolute((e.clientX-p.left)/p.width):p.at+(e.clientX-p.x)*scale/p.width;
    motor.set(reduce()?Math.round(val/step)*step:val);
  });
  function finish(e,cancelled){
    const p=active;
    if(!p || p.id!==e.pointerId) return;
    active=undefined;
    if(node.hasPointerCapture(p.id))node.releasePointerCapture(p.id);
    if(!p.dragging && !cancelled && tap && Math.abs(e.clientY-p.y)<9) {
      tap((p.x-p.left)/p.width);
    } else {
      const v=!cancelled&&e.timeStamp-p.t<110?p.speed:0;
      const target=clamp(Math.round((motor.value+clamp(v*95,-.62,.62))/step)*step,0,max);
      motor.to(target,swift,v);
    }
    end?.(p.dragging);
  }
  listen('pointerup',e=>finish(e,false));
  listen('pointercancel',e=>finish(e,true));
  listen('lostpointercapture',e=>{if(e.target===node)finish(e,true)});
  listen('pointerleave',e=>{if(active&&!active.dragging)finish(e,true)});
}

export function keys(el,signal,current,select,max,step=1) {
  el.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const v=current();
    const changes={ArrowRight:v+step,ArrowUp:v+step,ArrowLeft:v-step,ArrowDown:v-step,End:max,Home:0};
    if(!(e.key in changes))return;
    e.preventDefault();
    select(clamp(changes[e.key],0,max));
  },{signal});
}
