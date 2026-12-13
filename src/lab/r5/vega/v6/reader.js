// The same archived pixels, at reading size. Keep the original file URL on
// the link for new tabs and for browsers without a native modal dialog.
export function bindReader(section,link,signal,replay) {
  const dialog=section.querySelector('[data-reader]');
  if(!dialog?.showModal)return;
  const originals=[...section.querySelectorAll('[data-paper] img')];
  const view=dialog.querySelector('.reader-view');
  const plane=dialog.querySelector('.reader-plane');
  const demo=dialog.querySelector('[data-reader-demo]');
  const fit=dialog.querySelector('[data-fit]');
  const close=dialog.querySelector('[data-close]');
  const label=dialog.querySelector('#reader-title');
  const sheet=new Image(1440,900);
  sheet.draggable=false;
  let index=0;
  let whole=false;

  function position(){
    if(!dialog.open)return;
    const w=view.clientWidth,h=view.clientHeight;
    const fitted=Math.min(w,h*1.6,1440);
    // The old homepage's pitch was on the left. The new pitch, then its
    // form, moved to the middle. Fit the relevant column across the phone.
    const detail=Math.min(w*[2.72,2.05,3.1][index],1440);
    plane.style.width=(whole?fitted:detail)+'px';
    fit.textContent=whole?'Detail':'Fit';
    fit.setAttribute('aria-label',whole?'Enlarge the detail':'Fit the whole screenshot');
    fit.hidden=detail<=fitted+1;
    const x=index===0 ? .242 : .5;
    view.scrollLeft=whole?0:Math.max(0,detail*x-w/2);
    view.scrollTop=whole||index===2?0:Math.max(0,detail*.625*(index===1 ? .67 : .5)-h/2);
  }
  function update(){
    index=link.dataset.files.split(' ').indexOf(link.getAttribute('href'));
    label.firstElementChild.textContent=index===0?'May 2024':'December 2024';
    label.lastElementChild.textContent=index===2?'Form screenshot':'Homepage screenshot';
    sheet.alt=originals[index].alt;
    sheet.src=link.href;
    demo.hidden=index===0;
    demo.setAttribute('aria-label',index===2?'Close the archived form':'Replay the archived demo button');
    demo.setAttribute('aria-pressed',String(index===2));
    whole=false;
  }
  const resize=new ResizeObserver(position);
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    if(!link.dataset.files.split(' ').includes(link.getAttribute('href')))return;
    event.preventDefault();
    update();
    plane.prepend(sheet);
    dialog.showModal();
    position();
    resize.observe(view);
  },{signal});
  demo.addEventListener('click',()=>{
    replay();
    update();
    position();
  },{signal});
  fit.addEventListener('click',()=>{whole=!whole;position()},{signal});
  close.addEventListener('click',()=>dialog.close(),{signal});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()},{signal});
  // Escape belongs to the enlarged image first. A second Escape dismisses
  // the form replay if that was the frame being inspected.
  dialog.addEventListener('keydown',e=>e.stopPropagation(),{signal});
  dialog.addEventListener('close',()=>{
    resize.disconnect();
    link.focus({preventScroll:true});
  },{signal});
  signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
}
