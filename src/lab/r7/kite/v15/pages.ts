import examples from './examples.json';
type Group=keyof typeof examples;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
type Link=HTMLAnchorElement;

// One preview lives just after its selected group in the reading order.
// It stays in the document while the surrounding wall remains usable.
export function mount(wall:HTMLElement){
  const panel=wall.querySelector<HTMLElement>('[data-gallery]')!;
  const position=panel.querySelector('output')!;
  const visit=panel.querySelector<Link>('.visit')!;
  const paper=panel.querySelector<HTMLElement>('.paper')!;
  const image=paper.querySelector('img')!;
  const close=panel.querySelector<HTMLButtonElement>('[data-close]')!;
  let active:Link|undefined;
  let index=0,revision=0;
  let entries=examples.blog;
  function dismiss(focus=true){
    if(!active)return;
    revision++;
    panel.hidden=true;
    active.setAttribute('aria-expanded','false');
    const group=active;
    active=undefined;
    if(focus) {
      group.focus({preventScroll:true});
      group.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function show(n:number,lift=false){
    if(!active)return;
    const group=active;
    const seq=++revision;
    const columns=Number(group.dataset.cols);
    const rows=entries.length/columns;
    const prev=index;
    index=(n+entries.length)%entries.length;
    const page=entries[index];
    const c=index%columns,r=Math.floor(index/columns);
    const tile=group.querySelector<HTMLElement>('.pages')!;
    tile.style.setProperty('--x',100*c/columns+'%');
    tile.style.setProperty('--y',100*r/rows+'%');
    tile.style.setProperty('--w',100/columns+'%');
    tile.style.setProperty('--h',100/rows+'%');
    const label=group.dataset.name+' · '+(index+1)+' of '+entries.length;
    position.value=label;
    visit.href='https://squirro.com'+page.path;
    visit.setAttribute('aria-label','Open page on squirro.com, '+page.title);
    const height=Number(group.dataset.page)||732;
    paper.style.aspectRatio='1280/'+height;
    image.height=height;
    image.alt=page.title;
    paper.setAttribute('aria-busy','true');
    // The existing contact sheet fills the space until the full preview
    // decodes. Slow networks still lift the selected page immediately.
    const sheet=tile.querySelector('img')!;
    paper.style.backgroundImage=sheet.currentSrc?'url("'+sheet.currentSrc+'")':'none';
    paper.style.backgroundSize=(sheet.naturalWidth/116||columns)*100+'% '+(sheet.naturalHeight/62||rows)*100+'%';
    paper.style.backgroundPosition=(100*c/(columns-1))+'% '+(100*r/(rows-1))+'%';
    image.src='/lab/r7/kite/'+(page.i>1000?'v15':'v8')+'/scale/pages/'+page.i+'.webp';
    image.decode().then(()=>{
      if(seq!==revision)return;
      paper.removeAttribute('aria-busy');
      paper.style.backgroundImage='none';
    }).catch(()=>{
      if(seq!==revision)return;
      position.value='Preview unavailable';
      paper.removeAttribute('aria-busy');
      paper.style.backgroundImage='none';
    });
    paper.getAnimations().forEach(a=>a.cancel());
    if(!reduced.matches){
      const from=tile.getBoundingClientRect(),to=paper.getBoundingClientRect();
      const x=from.x+(c+.5)*from.width/columns-(to.x+to.width/2);
      const y=from.y+(r+.5)*from.height/rows-(to.y+to.height/2);
      const transform=lift?'translate('+x+'px,'+y+'px) scale('+from.width/columns/to.width+') rotate(-3deg)':'translateX('+(n>prev?13:-13)+'px)';
      paper.animate([{opacity:lift ? .75 : .4,transform},{opacity:1,transform:'none'}],
        {duration:lift?380:190,easing:'cubic-bezier(.19,.77,.23,1)'});
    }
  }
  panel.querySelector('[data-prev]')!.addEventListener('click',()=>show(index-1));
  panel.querySelector('[data-more]')!.addEventListener('click',()=>show(index+1));
  close.addEventListener('click',()=>dismiss());
  wall.addEventListener('keydown',e=>{
    if(!active)return;
    if(e.key==='Escape'){e.preventDefault();dismiss();return}
    if(e.altKey||e.ctrlKey||e.metaKey||!(panel.contains(e.target as Node)||e.target===active))return;
    const indices:Record<string,number>={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:entries.length-1,PageUp:index-Number(active.dataset.cols),PageDown:index+Number(active.dataset.cols)};
    if(!Object.hasOwn(indices,e.key))return;
    e.preventDefault();show(indices[e.key]);
  });
  return (group:Link,event:MouseEvent)=>{
    const was=active;
    const key=group.dataset.section as Group;
    const tile=group.querySelector<HTMLElement>('.pages')!;
    const rect=tile.getBoundingClientRect();
    const oldTop=group.getBoundingClientRect().top;
    const cols=Number(group.dataset.cols),rows=examples[key].length/cols;
    const pointing=!!event.detail&&tile.contains(event.target as Node);
    const col=Math.max(0,Math.min(cols-1,Math.floor(cols*(event.clientX-rect.left)/rect.width)));
    const row=Math.max(0,Math.min(rows-1,Math.floor(rows*(event.clientY-rect.top)/rect.height)));
    const next=pointing?row*cols+col:0;
    if(was===group&&(!pointing||next===index)){dismiss();return}
    if(was!==group){
      dismiss(false);
      active=group;
      entries=examples[key];
      group.setAttribute('aria-expanded','true');
      group.after(panel);
      panel.hidden=false;
    }
    show(next,true);
    const bounds=group.getBoundingClientRect();
    const bottom=panel.getBoundingClientRect().bottom;
    // Opening a later group removes the previous sheet above it. Keep the
    // pressed label in place and the new controls clear of the bottom edge.
    const free=innerHeight-18-(bottom-bounds.top);
    const target=Math.max(12,Math.min(oldTop,free));
    if(Math.abs(bounds.top-target)>1) {
      const snap=(was&&was!==group)||reduced.matches;
      window.scrollBy({top:bounds.top-target,behavior:snap?'instant':'smooth'});
    }
    if(!event.detail)close.focus({preventScroll:true});
  };
}
