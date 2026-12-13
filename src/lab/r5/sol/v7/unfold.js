import { perforate, turn, phase } from './motion.js';

// The two dated originals remain ordinary links. Only bind the prints if the
// browser can show the tear. No script, reduced motion and print get both.
export function stationery(bind,signal,motion) {
  const proof=document.querySelector('.proof');
  const book=proof.querySelector('.book');
  const before=book.querySelector('.c0'),after=book.querySelector('.c1');
  const curl=before.querySelector('.curl'),button=book.querySelector('.tear');
  const header=book.querySelector('.binding');
  const ring=document.querySelector('.ring path');
  const heading=document.querySelector('.ring');
  const possible=!!Element.prototype.animate;
  let fold=[],later=false,manual=false,first=true,seen=0;
  let top,height,width,leaf,anchor,pin,trigger,margin,head;
  function stop(){
    for(const a of fold)a.cancel();
    fold=[];
  }
  function change(next,animate=true){
    if(!first&&later===next)return;
    const was=first;
    first=false;
    later=next;
    const active=document.activeElement;
    // A keyboard reader can always return to the toggle. Don't steal focus
    // from a link on the old leaf when the sticky sheet moves under it.
    if((later?before:after).contains(active))button.focus({preventScroll:true});
    before.inert=later;
    after.inert=!later;
    proof.toggleAttribute('data-new',later);
    button.querySelector('span').textContent=later?'Put back':'Tear off';
    button.setAttribute('aria-label',later?'Put back the December 2024 form':'Tear off the December 2024 form to see December 2026');
    if(!was&&animate&&fold.length) {
      for(const a of fold)a.reverse();
      return;
    }
    stop();
    if(was||!animate){
      proof.removeAttribute('data-moving');
      return;
    }
    const movement=fold=perforate(before,curl,width,Math.max(leaf,innerHeight),turn,!later);
    proof.toggleAttribute('data-moving',true);
    Promise.all(movement.map(a=>a.finished)).then(()=>{
      if(movement!==fold)return;
      proof.removeAttribute('data-moving');
      stop();
    },()=>{});
  }
  function setMode(){
    const enable=possible&&!motion.matches;
    first=true;manual=false;
    stop();
    proof.removeAttribute('data-moving');
    proof.toggleAttribute('data-bound',enable);
    header.hidden=!enable;
    if(!enable){
      before.inert=after.inert=false;
      proof.removeAttribute('data-new');
    }
  }
  function measure(){
    const y=scrollY,h=innerHeight;
    head=heading.getBoundingClientRect().top+y;
    const r=proof.getBoundingClientRect();
    top=r.top+y;height=r.height;width=r.width;
    leaf=before.offsetHeight;
    // On a short screen the full stack must have passed the reader before
    // the old paper is pulled away. Keep the binding reachable on taller ones.
    anchor=book.offsetHeight;
    pin=Math.min(h*.102,Math.max(12,(h-anchor-41)*.5));
    if(anchor>h-24)pin=h-anchor-24;
    pin=Math.round(pin);
    book.style.setProperty('--pin',pin+'px');
    margin=Math.max(64,(height-anchor)*.47);
    trigger=top-pin+margin;
  }
  function update(y,h){
    const quiet=motion.matches;
    const progress=quiet?1:Math.max(seen,phase((y+h*.95-head)/(h*.28)));
    if(progress!==seen||!seen)ring.style.strokeDashoffset=String(1-progress);
    seen=progress;
    if(quiet||!possible)return;
    const far=y+h<top||y>top+height;
    if(far)manual=false;
    if(manual||(!first&&book.matches(':has(:focus-visible)')))return;
    const threshold=later?trigger-margin:trigger;
    change(y>=threshold,!far);
  }
  bind(button,'click',()=>{
    manual=true;
    change(!later);
  });
  bind(motion,'change',()=>{setMode();measure();update(scrollY,innerHeight)});
  signal.addEventListener('abort',stop,{once:true});
  setMode();
  return {measure,update};
}
