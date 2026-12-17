const night = document.querySelector<HTMLElement>('#projects')!;
const keys = Array.from(night.querySelectorAll<HTMLAnchorElement>('[data-project-key]'));
const stories = Array.from(night.querySelectorAll<HTMLElement>('[data-project]'));
const noMotion = matchMedia('(prefers-reduced-motion:reduce)');
const projectFor = (id: string) => keys.find(item => item.dataset.projectKey === id);

function choose(id:string) {
  night.dataset.active = id;
  stories.forEach(story => story.hidden = story.dataset.project !== id);
  keys.forEach(key => key.setAttribute('aria-pressed', String(key.dataset.projectKey === id)));
}

keys.forEach((key,index) => {
  key.setAttribute('role','button');
  key.setAttribute('aria-controls','project-' + key.dataset.projectKey);
  key.addEventListener('click', e => {
    e.preventDefault();
    choose(key.dataset.projectKey!);
  });
  key.addEventListener('keydown', e => {
    if(e.key === ' ') {
      e.preventDefault();
      key.click();
    } else if(e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const target = keys[(index + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length];
      choose(target.dataset.projectKey!);
      target.focus();
    }
  });
});
// Let a horizontal drag select phases while vertical strokes still scroll the document.
if(night.classList.contains('v1')) {
  const rail = night.querySelector<HTMLElement>('.project-list')!;
  let gesture: { id:number; startX:number; startY:number; moving:boolean } | null = null;
  let dragged = false;
  rail.addEventListener('pointerdown', e => {
    if(!e.isPrimary || e.button!==0) return;
    dragged = false;
    gesture = {id:e.pointerId,startX:e.clientX,startY:e.clientY,moving:false};
  });
  rail.addEventListener('pointermove', e => {
    if(!gesture || gesture.id!==e.pointerId) return;
    if(!gesture.moving) {
      const dx = Math.abs(e.clientX-gesture.startX), dy = Math.abs(e.clientY-gesture.startY);
      if(Math.max(dx,dy)<8) return;
      if(dy>dx){ gesture=null; return; }
      rail.setPointerCapture(e.pointerId);
      dragged = gesture.moving = true;
    }
    const box = rail.getBoundingClientRect();
    const col = Math.floor((e.clientX-box.left)/box.width*keys.length);
    const key = keys[Math.min(keys.length-1,Math.max(0,col))];
    if(key.dataset.projectKey!==night.dataset.active) choose(key.dataset.projectKey!);
  });
  const release = (e:PointerEvent) => {
    if(gesture?.id===e.pointerId) gesture = null;
  };
  rail.addEventListener('pointerup',e=>{
    // Some touch browsers suppress the synthetic click directly after a flick.
    if(e.pointerType==='touch' && gesture?.id===e.pointerId && !gesture.moving && e.target instanceof Element) {
      const key = e.target.closest<HTMLElement>('[data-project-key]');
      if(key?.dataset.projectKey) choose(key.dataset.projectKey);
    }
    release(e);
  });
  rail.addEventListener('pointercancel',release);
  rail.addEventListener('pointerleave',e=>{if(!gesture?.moving) release(e);});
  rail.addEventListener('click',e=>{
    if(dragged && e.detail>0){ e.preventDefault();e.stopPropagation(); }
    dragged = false;
  },true);
}
const initial = location.hash.replace('#project-','');
choose(projectFor(initial) ? initial : night.dataset.start!);

night.querySelector<HTMLAnchorElement>('[data-show-sites]')?.addEventListener('click', e => {
  e.preventDefault();
  choose('sites');
  const btn = projectFor('sites')!;
  btn.focus({preventScroll:true});
  if(btn.getBoundingClientRect().top < 0) btn.scrollIntoView({block:'center'});
});

let source: HTMLAnchorElement | undefined;
function showTarget(link:HTMLAnchorElement) {
  const target = document.querySelector<HTMLElement>(link.hash);
  if(!target) return;
  if(target === night) source = link;
  const show = () => {
    if(location.hash!==link.hash) history.pushState(null,'',link.hash);
    target.scrollIntoView({behavior:'instant',block:'start'});
    if(target===night) {
      night.focus({preventScroll:true});
      night.classList.add('waking');
      window.setTimeout(()=>night.classList.remove('waking'),4200);
    } else {
      document.querySelector('.windows')?.dispatchEvent(new Event('reset-view'));
      const from = source?.getClientRects().length ? source : document.querySelector<HTMLElement>('.topbar a');
      from?.focus({preventScroll:true});
    }
  };
  if (noMotion.matches || !document.startViewTransition) { show(); return; }
  // Keep the two screens edge to edge, just like scrolling between chapters.
  const root = document.documentElement;
  const direction = target===night ? 'dusk' : 'dawn';
  root.classList.add(direction);
  document.startViewTransition(show).finished.finally(()=>root.classList.remove(direction));
}

document.querySelectorAll<HTMLAnchorElement>('[data-night],[data-day]').forEach(link => {
  link.addEventListener('click',event => {
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    showTarget(link);
  });
});
