import { exhibits, type Exhibit } from './gallery';
import { createSurface } from './surface';

const duration = 1080;
const clamp = (n:number) => Math.min(1, Math.max(0,n));

/**
 * The night plate is laid out once above the daylight plate. Move the boundary
 * between them, leaving the portrait and project captures at their own scale.
 * A common timeline lets a drag, a tap and Back all use the same geometry.
 */
function sunsetTimeline(root: HTMLElement, water: HTMLElement, sun: HTMLElement) {
  const night = root.querySelector<HTMLElement>('[data-side=night]')!;
  const bounds = root.getBoundingClientRect();
  const horizon = water.getBoundingClientRect().top - bounds.top;
  const x = bounds.width * .27;
  const radius = Math.ceil(Math.hypot(Math.max(x,bounds.width-x),Math.max(horizon,bounds.height-horizon)));
  const circle = (fraction: number) => `circle(${fraction*radius}px at ${x}px ${horizon}px)`;
  const height = root.querySelector<HTMLElement>('[data-panorama]')!.clientHeight;
  const descent = horizon - (bounds.height - height) - height*.21;
  const options: KeyframeAnimationOptions = { duration, fill:'both' };
  const effects = [
    night.animate([
      {clipPath:circle(0),offset:0},
      {clipPath:circle(0),offset:.20, easing:'cubic-bezier(.36,.02,.26,1)'},
      {clipPath:circle(1.005),offset:1},
    ], options),
    sun.animate([
      {opacity:1, transform:'translate(-50%, -50%)',offset:0},
      {opacity:1, transform:`translate(-50%, calc(-50% + ${descent*.69}px))`,offset:.30},
      {opacity:0, transform:`translate(-50%, calc(-50% + ${descent}px))`,offset:.445},
      {opacity:0, transform:`translate(-50%, calc(-50% + ${descent}px))`,offset:1},
    ], options),
    root.querySelector('.lights')!.animate([
      {opacity:0,offset:0},{opacity:0,offset:.52},{opacity:1,offset:.79},{opacity:1,offset:1},
    ],options),
    root.querySelector('.dusk')!.animate([
      {opacity:0,offset:0},{opacity:1,offset:.39},{opacity:.52,offset:.57},{opacity:0,offset:.85},{opacity:0,offset:1},
    ],options),
    root.querySelector('[data-grade]')!.animate([
      {opacity:0,offset:0},{opacity:.15,offset:.32},{opacity:.89,offset:.68},{opacity:1,offset:1},
    ],options),
  ];
  function seek(t:number) {
    for (const effect of effects) {
      effect.pause();
      effect.currentTime = duration*t;
    }
  }
  function play(night:boolean) {
    const now = Number(effects[0].currentTime);
    if (night ? now >= duration : now <= 0) return seek(night ? 1 : 0);
    for (const effect of effects) {
      effect.playbackRate = night ? 1 : -1;
      effect.play();
    }
  }
  return {
    seek, play,
    fraction: () => clamp(Number(effects[0].currentTime)/duration),
    running: () => effects[0].playState === 'running',
    cancel: () => effects.forEach(effect => effect.cancel()),
  };
}

export function initShore(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector:string) => root.querySelector<T>(selector)!;
  const day = get('[data-side=day]');
  const night = get('[data-side=night]');
  const sun = get<HTMLButtonElement>('[data-sun]');
  const pause = get<HTMLButtonElement>('[data-pause]');
  const water = get('[data-water]');
  const panorama = get('[data-panorama]');
  const ripples = get<HTMLButtonElement>('[data-water] button');
  const link = get<HTMLAnchorElement>('[data-switch]');
  const lights = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-light]'));
  const pictures = root.querySelectorAll<HTMLElement>('[data-exhibit]');
  const still = get<HTMLImageElement>('.picture');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const surface = createSurface(root);
  const read = () => {
    const query = new URLSearchParams(location.search);
    const project = query.get('project');
    const key = project === 'apps' ? 'mac' : project;
    return {
      night:query.get('view')==='night'||query.has('project'),
      key:exhibits.find(e => e.key === key)?.key ?? 'musubi' as Exhibit,
    };
  };
  let selected:Exhibit = read().key;
  let dark = read().night;
  let visible = true, paused = motion.matches;
  let animation = 0, clock = 0, previous = 0;
  let drag = false, moved = false, startY = 0;
  let timeline = sunsetTimeline(root, water, sun);
  timeline.seek(Number(dark));

  function draw() {
    const t = timeline.fraction();
    const a = clamp((t-.22)/.59);
    surface.paint(clock, a*a*(3-2*a));
  }
  function tick(now:number) {
    animation = 0;
    if (now-previous >= 12 || paused) {
      if (!paused) clock += Math.max(0,Math.min(64,now-previous))/1000;
      previous = now;
      draw();
    }
    if (visible && !document.hidden && (!paused || timeline.running())) animation=requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(animation);
    previous = performance.now();
    if (visible && !document.hidden && (!paused || timeline.running())) animation = requestAnimationFrame(tick);
    else draw();
  }
  function setPause(value:boolean) {
    paused = value;
    pause.querySelector('span')!.textContent = paused ? 'Play water' : 'Pause water';
    root.classList.toggle('paused', paused);
    ripples.disabled = paused;
    resume();
  }
  function choose(key:Exhibit, first = false) {
    if (key === selected && !first) return;
    selected = key;
    pictures.forEach(item => item.hidden = item.dataset.exhibit !== key);
    lights.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.light === key)));
    surface.light(key);
    if (paused) draw();
  }
  function controls() {
    day.inert = dark;
    night.inert = !dark;
    get('.lights').inert = !dark;
    sun.disabled = dark;
    link.href = dark ? '#day' : '#projects';
    link.setAttribute('aria-controls', dark ? 'day' : 'projects');
  }
  function move(next:boolean) {
    const changed = next !== dark;
    dark = next;
    if (changed) {
      document.documentElement.dataset.world = next ? 'night' : 'day';
      controls();
      document.dispatchEvent(new CustomEvent('kite:world',{detail:{night:dark}}));
      if (window.scrollY > 0) window.scrollTo({top:0,behavior:'instant'});
      (next ? night : link).focus({preventScroll:true});
    }
    if (motion.matches) timeline.seek(Number(next));
    else timeline.play(next);
    resume();
  }

  // Depth only counts same-document entries created by these controls.
  // Direct links have no known day entry and can always leave via Day job.
  const route = (night:boolean,key?:Exhibit) => {
    const url = new URL(location.href);
    url.hash='';
    if (night) url.searchParams.set('view','night');
    else url.searchParams.delete('view');
    if (key) url.searchParams.set('project',key);
    else url.searchParams.delete('project');
    return url;
  };
  function openNight() {
    if (!dark) {
      history.pushState({kiteDepth:1},'',route(true));
      choose('musubi');
    }
    move(true);
  }
  function openDay() {
    if (dark && Number.isInteger(history.state?.kiteDepth) && history.state.kiteDepth>0) {
      history.go(-history.state.kiteDepth);
    } else {
      if (dark) history.pushState(null,'',route(false));
      move(false);
    }
  }
  function select(key:Exhibit) {
    if (!dark || (key === selected && new URLSearchParams(location.search).get('project')===key)) return;
    const depth = history.state?.kiteDepth;
    history.pushState(depth ? {kiteDepth:depth+1} : null,'',route(true,key));
    choose(key);
  }
  window.addEventListener('popstate', () => {
    const next = read();
    if (next.night) choose(next.key);
    if (dark !== next.night) move(next.night);
  });
  const go = (event:MouseEvent, next:boolean) => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    next ? openNight() : openDay();
  };
  let linkDown:PointerEvent|null = null;
  let released = -Infinity;
  link.addEventListener('pointerdown',event=>{
    if (event.isPrimary && event.pointerType==='touch') linkDown = event;
  });
  link.addEventListener('pointercancel',()=>{linkDown=null;});
  link.addEventListener('pointerup',event=>{
    if (linkDown?.pointerId !== event.pointerId) return;
    const distance=Math.hypot(event.clientX-linkDown.clientX,event.clientY-linkDown.clientY);
    linkDown=null;
    if (distance<=10) {
      released=performance.now();
      go(event,!dark);
    }
  });
  link.addEventListener('click',e=>{
    // One action per touch even if a delayed compatibility click follows.
    if (e.detail && performance.now()-released<650) return e.preventDefault();
    go(e,!dark);
  });
  document.querySelectorAll<HTMLElement>('[data-go]').forEach(el=>el.addEventListener('click',e=>go(e,el.dataset.go==='night')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented && dark && !document.querySelector('dialog[open]') &&
      !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) openDay();
  });

  for (const [i, light] of lights.entries()) {
    const key = exhibits[i].key;
    // Touch release survives the compatibility-click suppression just after
    // a sun drag. A cancelled pan never selects a new project.
    let down:PointerEvent|null = null;
    light.addEventListener('pointerdown',event=>{
      if (event.isPrimary && event.pointerType==='touch') down = event;
    });
    light.addEventListener('pointercancel',()=>{down=null;});
    light.addEventListener('pointerup',event=>{
      if (down?.pointerId !== event.pointerId) return;
      const distance = Math.hypot(event.clientX-down.clientX,event.clientY-down.clientY);
      down=null;
      if (distance<=10) select(key);
    });
    light.addEventListener('click',()=>select(key));
    light.addEventListener('keydown',event=>{
      const direction = event.key==='ArrowRight' ? 1 : event.key==='ArrowLeft' ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = lights[(i+direction+lights.length)%lights.length];
      next.focus({preventScroll:true});
      next.click();
    });
  }
  sun.addEventListener('pointerdown',event=>{
    if (event.button!==0 || dark) return;
    startY=event.clientY;
    moved=false;
    drag=true;
    sun.setPointerCapture(event.pointerId);
  });
  sun.addEventListener('pointermove',event=>{
    if (!drag) return;
    const distance = (event.clientY-startY)/(water.offsetTop - panorama.clientHeight*.21);
    if (distance > .035) moved=true;
    if (moved) {
      timeline.seek(.455*clamp(distance));
      if (paused) draw();
    }
  });
  function release(event:PointerEvent) {
    if (!drag) return;
    drag=false;
    if (sun.hasPointerCapture(event.pointerId)) sun.releasePointerCapture(event.pointerId);
    if (!moved) {
      if (event.pointerType==='touch' && event.type==='pointerup') openNight();
      return;
    }
    if (event.type==='pointerup' && timeline.fraction()>.115) openNight();
    else move(false);
  }
  sun.addEventListener('pointerup',release);
  sun.addEventListener('pointercancel',release);
  sun.addEventListener('click',event=>{
    if (!event.detail || !moved) openNight();
    moved=false;
  });
  sun.addEventListener('keydown',event=>{
    if (event.key==='ArrowDown') { event.preventDefault(); openNight(); }
  });

  let lastDrop=-1;
  function ripple(event:PointerEvent) {
    if (paused) return;
    const rect=water.getBoundingClientRect();
    surface.ripple(event.clientX-rect.left,event.clientY-rect.top);
    lastDrop=clock;
  }
  ripples.addEventListener('pointerdown',event=>{
    ripples.setPointerCapture(event.pointerId);
    ripple(event);
  });
  ripples.addEventListener('pointermove',event=>{
    if (event.buttons && clock-lastDrop>=.065) ripple(event);
  });
  ripples.addEventListener('click',event=>{
    if (!event.detail) surface.ripple(water.clientWidth*.5,water.clientHeight*.4);
  });
  pause.addEventListener('click',()=>setPause(!paused));
  motion.addEventListener('change',()=>{
    timeline.seek(Number(dark));
    setPause(motion.matches);
  });
  document.addEventListener('visibilitychange',resume);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (!visible) timeline.seek(Number(dark));
    resume();
  });
  observer.observe(panorama);
  let layoutSize='';
  const layout=()=>{
    if (!still.naturalWidth) return;
    const size=[still.currentSrc,root.clientWidth,root.clientHeight,panorama.clientHeight,devicePixelRatio].join('/');
    if (size===layoutSize) return;
    layoutSize=size;
    timeline.cancel();
    timeline=sunsetTimeline(root,water,sun);
    timeline.seek(Number(dark));
    surface.resize(selected);
    draw();
    water.classList.add('ready');
    resume();
  };
  day.querySelector('[data-signature]')!.addEventListener('kite:ink',()=>{surface.sign();draw();});
  for(const image of night.querySelectorAll('img')) {
    image.addEventListener('load',()=>{
      if (image.closest<HTMLElement>('[data-exhibit]')?.dataset.exhibit===selected) {
        surface.light(selected);
        if(paused) draw();
      }
    });
  }
  void Promise.all([
    document.fonts.load('400 44px Audiowide'),
    document.fonts.load('520 42px Alexandria','داوود قمر'),
    night.querySelector('img')!.decode().catch(()=>{}),
  ]).then(()=>{
    surface.sign();
    surface.light(selected);
    draw();
  });
  still.addEventListener('load',layout);
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  resize.observe(panorama);
  choose(selected,true);
  controls();
  setPause(paused);
}
