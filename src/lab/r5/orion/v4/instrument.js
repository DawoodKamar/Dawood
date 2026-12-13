import { reduced } from '../../../r3/shared/chrome.js';
import { field } from './pins.js';

const clamp = (v, max = 1) => Math.min(max, Math.max(0, v));

export function instrument(container, signal, { enter, reading = 2, overhead = false }) {
  const canvas = container.querySelector('canvas');
  const board = field(canvas);
  const selector = container.querySelector('fieldset');
  const radio = [...selector.querySelectorAll('input')];
  const number = container.querySelector('[data-count]');
  const toggle = container.querySelector('.plan');
  const camera = toggle.querySelector('[data-camera]');
  let selected = reading, grid = Number(overhead), tilt = grid;
  let frame = 0, inView = true, gesture = null, animation, cameraMove, last = 0;
  let pos = selected, hover = 0, force = 0, x = -100, y = -100;
  let start = enter && !reduced() ? performance.now() : -2000;
  let suppressUntil = 0, punch=0, strike, returnTimer;
  if (!board) {
    container.classList.add('no-canvas');
    return () => ({});
  }
  function display(index) {
    if (!radio[index].checked) radio[index].checked = true;
    if (number.textContent !== radio[index].dataset.n) number.textContent = radio[index].dataset.n;
    selected = index;
  }
  function orientation() {
    toggle.setAttribute('aria-pressed', String(!!grid));
    camera.textContent = grid ? 'Relief' : 'Grid';
    toggle.setAttribute('aria-label',camera.textContent+' view of 1,000 page views');
    container.classList.toggle('grid', !!grid);
  }
  function request() {
    if (!frame && inView && !document.hidden && !signal.aborted) frame = requestAnimationFrame(paint);
  }
  function cast(value) {
    if(strike?.to===value)return;
    if (reduced()) {punch=value;strike=undefined}
    else strike={from:punch,to:value,t:performance.now(),ms:value?300:800};
    request();
  }
  function showReading(hold=false) {
    clearTimeout(returnTimer);
    if(grid)return;
    start=-2000;
    cast(1);
    // There is no idle loop. Return the type once after an interaction.
    if(!hold&&!reduced())returnTimer=setTimeout(()=>cast(0),1850);
  }
  function paint(t) {
    frame = 0;
    if (!inView || document.hidden || signal.aborted) return;
    const calm = reduced();
    const dt = clamp(t-last, 50);
    last = t;
    const assembly = calm ? 1 : clamp((t-start)/800);
    if (animation) {
      const k = calm ? 1 : clamp((t-animation.t)/animation.ms);
      const {a,b,v} = animation;
      // Hermite glide with a small velocity carry. Both the position
      // and the velocity settle exactly at the selected detent.
      pos = b + (a-b) * (1-k)**3 + v * k * (1-k)**2;
      if (k===1) { pos=b; animation=null; }
    }
    if(strike) {
      const k=calm?1:clamp((t-strike.t)/strike.ms);
      punch=strike.from+(strike.to-strike.from)*k;
      if(k===1)strike=undefined;
    }
    if (cameraMove) {
      const k = calm ? 1 : clamp((t-cameraMove.t)/800);
      tilt = cameraMove.a + (grid-cameraMove.a) * (k*k*(3-2*k));
      if (k===1) { tilt=grid; cameraMove=null; }
    }
    if (calm || grid) hover=force=0;
    force += (hover-force) * (1 - Math.exp(-dt/68));
    if (Math.abs(force-hover)<.005) force = hover;
    const sample = Math.round(clamp(pos,2));
    if (animation?.direct) {
      if (number.textContent!==radio[sample].dataset.n) number.textContent = radio[sample].dataset.n;
    } else display(sample);
    selector.style.setProperty('--progress', (100*pos).toFixed(2) + '%');
    board.draw(pos,x,y,force,tilt,assembly,punch);
    if (assembly<1 || animation || cameraMove || strike || force!==hover) request();
  }
  function move(next, velocity = 0, dragged = false) {
    container.classList.add("handled");
    showReading();
    if (reduced()) {
      pos=next;
      animation=null;
    } else {
      const ms=dragged?300:Math.abs(next-pos)>1.1?800:300;
      animation={a:pos,b:next,t:performance.now(),ms,v:Math.max(-.5,Math.min(.5,velocity*ms))};
    }
    if (!dragged) {
      // Let a keyboard user move twice in quick succession without
      // the moving surface taking focus away from the new radio.
      animation && (animation.direct=true);
    }
    request();
  }
  function feel(e) {
    if (reduced() || grid || !e.isPrimary) return;
    const box = canvas.getBoundingClientRect();
    x=(e.clientX-box.left)/box.width*board.w;
    y=(e.clientY-box.top)/box.height*board.h;
    hover=e.buttons?1.18:.82;
    request();
  }
  function rest(){ hover=0;request(); }
  function begin(e) {
    if (gesture || !e.isPrimary || e.button!==0) return;
    const onBed=e.currentTarget===canvas;
    suppressUntil=0;
    const b=e.currentTarget.getBoundingClientRect();
    gesture={node:e.currentTarget,id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,last:e.clientX,v:0,base:pos,unit:onBed?b.width*.34:b.width/3,active:false};
    if (onBed) feel(e);
  }
  function scrub(e) {
    const g=gesture;
    if (!g || g.id!==e.pointerId) return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if (!g.active) {
      if (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(dy)) return;
      g.active=true;
      showReading(true);
      g.node.setPointerCapture(e.pointerId);
      start=-2000;
      animation=null;
      container.classList.add('dragging','handled');
    }
    const dt=Math.max(4,e.timeStamp-g.t);
    const instant=(e.clientX-g.last)/g.unit/dt;
    g.v=instant*.52+g.v*.48;
    g.last=e.clientX;
    g.t=e.timeStamp;
    const raw=g.base+dx/g.unit;
    const valid=clamp(raw,2);
    pos=reduced()?Math.round(valid):valid+.08*Math.tanh((raw-valid)*3);
    request();
  }
  function end(e) {
    const g=gesture;
    if(e.type==='lostpointercapture'&&e.target!==g?.node)return;
    if (!g || g.id!==e.pointerId) return;
    gesture=null;
    container.classList.remove('dragging');
    rest();
    if (!g.active) {
      if(g.node===canvas&&e.type==='pointerup'){
        if(reduced()&&punch===1) cast(0);else showReading();
      }
      return;
    }
    suppressUntil=performance.now()+380;
    const v = e.type==='pointercancel' || e.timeStamp-g.t>95 || reduced() ? 0 : g.v;
    const next = Math.round(clamp(pos+Math.max(-.84,Math.min(.84,v*145)),2));
    move(next,v,true);
  }
  for (const el of [canvas, selector]) {
    el.addEventListener('pointerdown',begin,{signal});
    el.addEventListener('pointermove',scrub,{signal,passive:true});
    for (const type of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(type,end,{signal});
    el.addEventListener('pointerleave',e=>{if(gesture && !gesture.active && e.pointerType==='mouse') end(e);rest()},{signal});
  }
  canvas.addEventListener('pointermove',feel,{signal,passive:true});
  selector.addEventListener('click',e=>{
    if(e.detail && performance.now()<suppressUntil){e.preventDefault();request()}
  },{signal,capture:true});
  radio.forEach((el,i)=>{
    el.addEventListener('change',()=>move(i),{signal});
    // A native radio emits no change when selected again. Let a tap
    // or Space bring the current number back up from the nameplate.
    el.addEventListener('click',e=>{
      if(e.defaultPrevented || grid || selected!==i)return;
      if(reduced() && punch===1) cast(0);
      else showReading();
    },{signal});
    el.addEventListener('keydown',e=>{
      if(!el.checked || e.repeat || (e.key!==' ' && e.key!=='Enter'))return;
      e.preventDefault();
      el.click();
    },{signal});
  });
  toggle.addEventListener('click',()=>{
    start=-2000; grid=1-grid;clearTimeout(returnTimer);cast(0);
    cameraMove={a:tilt,t:performance.now()};
    orientation();request();
  },{signal});
  display(reading);orientation();
  toggle.disabled=false;selector.disabled=false;
  const resize=new ResizeObserver(()=>{ board.resize();request() });
  resize.observe(canvas);
  const view=new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)request()});
  view.observe(canvas);
  document.addEventListener('visibilitychange',request,{signal});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',request,{signal});
  container.classList.add('ready');
  paint(performance.now());
  return () => {
    clearTimeout(returnTimer);cancelAnimationFrame(frame);resize.disconnect();view.disconnect();
    return {reading:animation?.b??selected,overhead:!!grid};
  };
}
