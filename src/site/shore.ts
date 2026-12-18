import { exhibits, type Exhibit } from './gallery';
import { createSurface } from './surface';
import { placeStars } from './stars';
import { requestImage } from './defer';

const duration = 1080;
const clamp = (n:number) => Math.min(1, Math.max(0,n));
// The photo and the moving water use exactly this curve in both directions.
const twilight = [[0,0],[.32,.15],[.68,.89],[1,1]];
function shadeAt(progress:number) {
  if (progress <= 0 || progress >= 1) return clamp(progress);
  for (let i=1;i<twilight.length;i++) {
    const [end,b]=twilight[i];
    if (progress > end) continue;
    const [start,a]=twilight[i-1];
    return a+(b-a)*(progress-start)/(end-start);
  }
  return 1;
}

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
  const descent = Math.max(1,horizon - (bounds.height - height) - sun.offsetTop);
  const menu = root.querySelector('.paper .kite-nav')!;
  const nightMenu = night.querySelector('.kite-nav')!;
  const dawn = [
    {opacity:0,offset:0},{opacity:1,offset:.39},{opacity:.52,offset:.57},{opacity:0,offset:.85},{opacity:0,offset:1},
  ];
  const delay = descent<58 ? .26 : .20;
  // The leading edge reaches the navigation sooner on a wide screen.
  const crossing = .20 + .47 * clamp((horizon-menu.clientHeight)/radius);
  const options: KeyframeAnimationOptions = { duration, fill:'both' };
  const effects = [
    night.animate([
      {clipPath:circle(0),offset:0},
      {clipPath:circle(0),offset:delay, easing:'cubic-bezier(.36,.02,.26,1)'},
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
    root.querySelector('.dusk')!.animate(dawn,options),
    root.querySelector('.afterglow')!.animate(dawn,options),
    root.querySelector('[data-grade]')!.animate(twilight.map(([offset,opacity])=>({offset,opacity})),options),
    menu.animate([
      {opacity:1,offset:0},{opacity:1,offset:crossing-.08},{opacity:0,offset:crossing},{opacity:0,offset:1},
    ],options),
    nightMenu.animate([
      {opacity:0,offset:0},{opacity:0,offset:.85},{opacity:1,offset:.98},{opacity:1,offset:1},
    ],options),
  ];
  function seek(t:number) {
    for (const effect of effects) {
      if(effect.playState!=='paused') effect.pause();
      effect.currentTime = duration*t;
    }
  }
  function play(night:boolean) {
    // Take one timestamp before changing direction. Calling play() at a
    // boundary can otherwise rewind just one of the composited layers.
    const now = clamp(Number(effects[0].currentTime)/duration)*duration;
    if (night ? now >= duration : now <= 0) return seek(Number(night));
    for (const effect of effects) {
      effect.playbackRate = night ? 1 : -1;
      effect.currentTime = now;
      effect.play();
    }
  }
  return {
    seek, play, descent,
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
  const pause = document.querySelector<HTMLButtonElement>('footer [data-pause]')!;
  const water = get('[data-water]');
  const panorama = get('[data-panorama]');
  const ripples = get<HTMLButtonElement>('[data-water] button');
  const link = get<HTMLAnchorElement>('[data-switch]');
  const lights = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-light]'));
  const pictures = root.querySelectorAll<HTMLElement>('[data-exhibit]');
  const still = get<HTMLImageElement>('.picture');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const surface = createSurface(root);
  const fitStars = placeStars(night);
  const read = () => {
    const query = new URLSearchParams(location.search);
    const project = query.get('project');
    const key = project === 'apps' ? 'mac' : ['sky','scg','musubi'].includes(project??'') ? 'sites' : project;
    return {
      night:query.get('view')==='night'||query.has('project')||location.hash==='#projects',
      key:exhibits.find(e => e.key === key)?.key ?? 'run' as Exhibit,
    };
  };
  let selected:Exhibit = read().key;
  // dark is the requested destination. shown tracks the label and body paint.
  // A second tap can reverse the trip before we reach the midpoint.
  let dark = read().night;
  let shown = dark;
  let visible = true, paused = motion.matches;
  let animation = 0, clock = 0, previous = 0;
  let drag = false, moved = false, startY = 0;
  let timeline = sunsetTimeline(root, water, sun);
  timeline.seek(Number(dark));

  function draw() {
    const t = timeline.fraction();
    if (shown !== (t>=.5)) {
      shown = t>=.5;
      document.documentElement.dataset.world = shown ? 'night' : 'day';
      controls();
      document.dispatchEvent(new CustomEvent('kite:world',{detail:{night:shown}}));
      if (!root.contains(document.activeElement) || document.activeElement===link || document.activeElement===sun) {
        (shown ? night : root.dataset.input==='pointer' ? day : link).focus({preventScroll:true});
      }
    }
    // A transition may still settle while the visitor reads another section.
    // Keep navigation in sync without painting the lake off screen.
    if(visible&&!document.hidden)surface.paint(clock,shadeAt(t));
  }
  function tick(now:number) {
    animation = 0;
    if (now-previous >= 12 || paused || timeline.running() || shown!==dark) {
      if (visible&&!paused) clock += Math.max(0,Math.min(64,now-previous))/1000;
      previous = now;
      draw();
    }
    if (!document.hidden && (timeline.running() || visible && !paused)) animation=requestAnimationFrame(tick);
  }
  function resume() {
    if (!document.hidden && (timeline.running() || visible && !paused)) {
      if (!animation) {
        previous = performance.now();
        animation = requestAnimationFrame(tick);
      }
    } else {
      cancelAnimationFrame(animation);
      animation = 0;
      draw();
    }
  }
  function setPause(value:boolean) {
    paused = value;
    pause.textContent = paused ? 'Start the water' : 'Stop the water';
    root.classList.toggle('paused', paused);
    ripples.disabled = paused;
    resume();
  }
  function choose(key:Exhibit, first = false) {
    if (key === selected && !first) return;
    if (!first) document.dispatchEvent(new CustomEvent("kite:project",{detail:{key}}));
    selected = key;
    if (key==='sites') requestImage(night.querySelector<HTMLImageElement>('[data-site-image]:not([hidden]) img'));
    if (key==='platform') requestImage(night.querySelector<HTMLImageElement>('[data-beacons] img'));
    const fade = !first && !motion.matches && shown;
    pictures.forEach(item => {
      const active=item.dataset.exhibit === key;
      if (item.hidden && !active) return;
      const from = item.hidden ? 0 : Number(getComputedStyle(item).opacity);
      item.getAnimations().forEach(effect=>effect.cancel());
      item.inert=!active;
      if (!fade) {
        item.hidden=!active;
        return;
      }
      item.hidden=false;
      const opacity=item.animate([{opacity:from},{opacity:Number(active)}],{duration:180,easing:'ease-in-out'});
      opacity.onfinish=()=>{
        if (item.inert) {
          item.hidden=true;
          fitStars();
        }
      };
    });
    lights.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.light === key)));
    fitStars();
    surface.light(key);
    if (paused) draw();
  }
  function controls() {
    day.inert = shown;
    night.inert = !shown;
    get('.lights').inert = !shown;
    sun.disabled = shown;
    link.href = shown ? '#day' : '#projects';
    link.setAttribute('aria-controls', shown ? 'day' : 'projects');
  }
  function move(next:boolean) {
    if (dark!==next && window.scrollY>0) window.scrollTo({top:0,behavior:'instant'});
    dark = next;
    if (motion.matches) {
      timeline.seek(Number(next));
      draw();
    }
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
    // A touch release may be followed by a compatibility click on the sun.
    // Its original playhead and history entry are already in flight.
    if (dark) return;
    if (window.scrollY || history.state?.kiteReturnY) {
      history.replaceState({...history.state,kiteReturnY:window.scrollY},'');
    }
    history.pushState({kiteDepth:1},'',route(true));
    choose('run');
    move(true);
  }
  function openDay() {
    if (dark && Number.isInteger(history.state?.kiteDepth) && history.state.kiteDepth>0) {
      move(false);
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
  window.addEventListener('popstate', event => {
    const next = read();
    if (!next.night && event.state?.kiteReturnY>0) {
      // The horizon is off screen at this entry. Lay out the day chapter
      // before native scroll restoration clamps its destination to night.
      dark=false;
      timeline.seek(0);
      draw();
      window.scrollTo({top:event.state.kiteReturnY,behavior:'instant'});
      document.querySelector<HTMLElement>('[data-return-here] a')?.focus({preventScroll:true});
      return;
    }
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
      // act on what the label says: mid-sunset it still reads "Side projects" until the flip
      go(event,!shown);
    }
  });
  link.addEventListener('click',e=>{
    // One action per touch even if a delayed compatibility click follows.
    if (e.detail && performance.now()-released<650) return e.preventDefault();
    go(e,!shown);
  });
  document.querySelectorAll<HTMLElement>('[data-go]').forEach(el=>el.addEventListener('click',e=>go(e,el.dataset.go==='night')));
  let touchedSun=false;
  document.addEventListener('pointerdown',event=>{
    root.dataset.input='pointer';
    touchedSun=event.pointerType==='touch'&&sun.contains(event.target as Node);
  },true);
  document.addEventListener('keydown', e => {
    root.dataset.input='keyboard';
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
    light.addEventListener('click',event=>{
      // On short screens the server light can replace the sun under a
      // fingertip. An instant sunset must not turn its compatibility click
      // into a second selection. A fresh pointerdown clears the guard.
      if(event.detail&&touchedSun){event.preventDefault();return;}
      select(key);
    });
    light.addEventListener('keydown',event=>{
      // The exhibit sits before the lights in the document. Tab from the
      // chosen light goes into its exhibit first, then on through the lights.
      if (event.key==='Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
        const exhibit = night.querySelector<HTMLElement>(`[data-exhibit="${selected}"]`);
        const target = exhibit && [...exhibit.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])')]
          .find(el => !el.closest('[hidden],[inert]') && el.getClientRects().length);
        if (target) { event.preventDefault(); target.focus(); }
        return;
      }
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
    // On a touch screen the sun sits where a thumb lands to scroll. A swipe that starts
    // on it scrolls the page (touch-action:pan-y); only a tap sets the sun.
    if (!drag || event.pointerType==='touch') return;
    const distance = (event.clientY-startY)/timeline.descent;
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
    resume();
  });
  observer.observe(water);
  let layoutSize='';
  // The size of the photo is known before its pixels arrive. Painting the water
  // then copies a half-loaded picture, and the lake stays black until a reload.
  const layout=()=>{
    if (!still.complete || !still.naturalWidth) return;
    const size=[still.currentSrc,root.clientWidth,root.clientHeight,panorama.clientHeight,devicePixelRatio].join('/');
    if (size===layoutSize) return;
    layoutSize=size;
    const phase=timeline.fraction(), playing=timeline.running();
    timeline.cancel();
    timeline=sunsetTimeline(root,water,sun);
    timeline.seek(phase);
    if (playing) timeline.play(dark);
    surface.resize(selected);
    draw();
    water.classList.add('ready');
    resume();
  };
  night.addEventListener('kite:photo',()=>{surface.light(selected); draw(); fitStars();});
  // Use the drawing already in the exhibit for its reflection. Only rasterize
  // once, outside the water animation and before the first project change.
  for (const drawing of night.querySelectorAll<SVGSVGElement>('.run svg,.backup svg')) {
    const copy=drawing.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
    copy.setAttribute('color','#ffdf9f');
    copy.setAttribute('width','850');
    copy.setAttribute('height','400');
    const preview=new Image();
    preview.alt='';
    preview.hidden=true;
    preview.dataset.reflect='';
    drawing.after(preview);
    preview.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
  }
  for(const image of night.querySelectorAll('img')) {
    image.addEventListener('load',()=>{
      if (image.closest<HTMLElement>('[data-exhibit]')?.dataset.exhibit===selected) {
        surface.light(selected);
        if(paused) draw();
      }
    });
  }
  void Promise.all([
    document.fonts.load('570 44px Bricolage'),
    night.querySelector('img')!.decode().catch(()=>{}),
  ]).then(()=>{
    surface.sign();
    surface.light(selected);
    draw();
  });
  still.addEventListener('load',()=>{layoutSize='';layout();});
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  resize.observe(panorama);
  choose(selected,true);
  controls();
  setPause(paused);
}


