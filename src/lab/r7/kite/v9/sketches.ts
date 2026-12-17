import { call, plan } from '../v7/sketch-data';
import { requestImage } from '../v7/defer';

const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const one=<T extends HTMLElement=HTMLElement>(root:ParentNode,selector:string)=>root.querySelector<T>(selector)!;
const all=<T extends HTMLElement=HTMLElement>(root:ParentNode,selector:string)=>[...root.querySelectorAll<T>(selector)];
function reflect(root:HTMLElement){root.dispatchEvent(new Event('kite:photo',{bubbles:true}));}
type Sketch={open:()=>void;stop:()=>void};

// Adapted from Wren. Week 12 and the amounts are an illustration only.
// Never infer a distance, pace or race from these bars.
function training(root:HTMLElement):Sketch {
  const bars=all(root,'.weeks i');
  const status=one(root,'[data-status]');
  const actions=all<HTMLButtonElement>(root,'[data-run]');
  const now=11;
  function adapt(mode:string){
    const work=[...plan];
    bars.forEach(b=>b.classList.remove('changed','miss'));
    actions.forEach(b=>{
      if(b.dataset.run!=='reset')b.setAttribute('aria-pressed',String(b.dataset.run===mode));
    });
    if(mode==='miss'){
      work[now]=9;
      bars[now].classList.add('miss');
      [.62,.78,.9].forEach((factor,i)=>{
        work[now+1+i]=Math.round(plan[now+1+i]*factor);
        bars[now+1+i].classList.add('changed');
      });
      status.textContent='Week 12 missed. The next three weeks ease back in.';
    }else if(mode==='more'){
      work[now]=Math.round(plan[now]*1.36);
      work[now+1]=Math.round(plan[now+1]*.76);
      work[now+2]=Math.round(plan[now+2]*1.08);
      bars[now+1].classList.add('changed');bars[now+2].classList.add('changed');
      status.textContent='A longer run this week. Next week gets lighter.';
    }else status.textContent='It’s week 12. Try changing this week’s run.';
    bars.forEach((bar,i)=>bar.style.setProperty('--v',String(work[i])));
    actions[2].disabled=mode==='reset';
    reflect(root);
  }
  actions.forEach(button=>button.addEventListener('click',()=>{
    const action=button.getAttribute('aria-pressed')==='true'?'reset':button.dataset.run!;
    if(action==='reset'&&button===actions[2])actions[0].focus({preventScroll:true});
    adapt(action);
  }));
  return {open:()=>adapt('reset'),stop:()=>{}};
}

// A local, prerecorded illustration of the reported rate. Count punctuation
// and words as approximate tokens. No request to a language model is made.
function server(root:HTMLElement):Sketch {
  const paper=one(root,'[data-stream]');
  const meter=one(root,'[data-meter]');
  const replay=one<HTMLButtonElement>(root,'[data-replay-text]');
  const passage='I work on one server. Two other machines pull their backups from it. Even if the server changes, it can’t rewrite those copies.';
  const pieces=passage.match(/\s*[\w]{1,4}|[^\s\w]/g)!;
  let frame=0;
  function stop(){
    cancelAnimationFrame(frame);frame=0;
    paper.removeAttribute('aria-busy');
    replay.disabled=false;
  }
  function write(){
    stop();
    const start=performance.now();
    paper.setAttribute('aria-busy','true');
    replay.disabled=true;
    meter.textContent='About 53 tokens per second';
    const tick=(time:number)=>{
      const count=reduce.matches?pieces.length:Math.min(pieces.length,1+Math.floor((time-start)*.053));
      paper.textContent=pieces.slice(0,count).join('');
      if(count<pieces.length)frame=requestAnimationFrame(tick);
      else {stop();meter.textContent='53 tokens/s · simulation'}
    };
    tick(start);
  }
  replay.addEventListener('click',write);
  return {open:write,stop};
}

function booking(root:HTMLElement):Sketch {
  const status=one(root,'[data-confirmation]');
  const sizes=all<HTMLButtonElement>(root,'[data-party]');
  const settings=all<HTMLImageElement>(root,'[data-table]');
  function set(size:string) {
    const party=size==='4'?'four':'two';
    sizes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.party===size)));
    settings.forEach(img=>{
      img.hidden=img.dataset.table!==size;
      requestImage(img);
    });
    status.textContent='“I can seat '+party+' at seven.”';
    reflect(root);
  }
  sizes.forEach(b=>b.addEventListener('click',()=>set(b.dataset.party!)));
  return {open:()=>set('2'),stop:()=>{}};
}

function phone(root:HTMLElement):Sketch {
  let n=0;
  const lines=all(root,'[data-transcript-line]');
  const last=one<HTMLButtonElement>(root,'[data-last]');
  const next=one<HTMLButtonElement>(root,'[data-line-next]');
  function line(index:number){
    n=(index+call.length)%call.length;
    one(root,'[data-number]').textContent=(n+1)+' of '+call.length;
    lines.forEach((el,i)=>el.hidden=i!==n);
    if(!n&&document.activeElement===last)next.focus({preventScroll:true});
    last.disabled=n===0;
    next.textContent=n===call.length-1?'Start again':'Next line';
  }
  last.addEventListener('click',()=>line(n-1));
  next.addEventListener('click',()=>line(n+1));
  return {open:()=>line(0),stop:()=>{}};
}

// Each press consumes a complete joke. Holding the key adds its tag.
// Keep one shuffled bag across exhibits, input devices and page reloads.
function dictation(root:HTMLElement) {
  const key=one<HTMLButtonElement>(root,'[data-speak]');
  const label=one(root,'[data-key-text]');
  const feedback=one(root,'[data-feedback]');
  const out=one(root,'[data-transcript]');
  const storage='kite9-dictation';
  let bag:number[]=[], last=-1;
  try{
    const saved=JSON.parse(sessionStorage.getItem(storage)||'null');
    if(saved&&Array.isArray(saved.bag))({bag,last}=saved);
  }catch{/* Private browsing can disable storage. Keep the in-memory deck. */}
  function next(lines:string[][]){
    // Discard stale or malformed indices without losing the first press.
    if(!bag.length||bag.some(n=>!Number.isInteger(n)||!lines[n])||new Set(bag).size!==bag.length){
      bag=lines.map((_,i)=>i);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      const end=bag.length-1;
      if(bag[end]===last)[bag[0],bag[end]]=[bag[end],bag[0]];
    }
    last=bag.pop()!;
    try{sessionStorage.setItem(storage,JSON.stringify({bag,last}))}catch{}
    return lines[last];
  }
  let deck:Promise<string[][]>|undefined;
  const load=()=>deck??=import('./lines.json').then(m=>m.default);
  const warm=()=>{
    if(document.documentElement.dataset.world==='night')void load().catch(()=>{deck=undefined});
  };
  document.addEventListener('kite:world',warm);warm();
  let timer=0,downAt=0,holding=false,press=0,tap=false;
  let line:string[]|undefined;
  function rest(){
    clearInterval(timer);holding=false;
    root.classList.remove('playing');
    out.removeAttribute('aria-busy');
    label.textContent='Hold to dictate';
  }
  function show(){
    if(!line)return;
    out.textContent=tap?line[0]:line.join(' ');
    feedback.textContent=tap?'That was a tap. Hold for more.':'Try another line.';
  }
  function begin(){
    if(holding)return;
    const current=++press;
    holding=true;downAt=performance.now();line=undefined;
    out.setAttribute('aria-busy','true');root.classList.add('playing');
    label.textContent='Typing…';feedback.textContent='Keep holding for the full sample.';
    load().then(lines=>{
      if(press!==current)return;
      line=next(lines);
      if(!holding){show();return}
      const words=line.join(' ').split(' ');
      let count=1;
      out.textContent=reduce.matches?line[0]:words[0];
      if(!reduce.matches)timer=window.setInterval(()=>{
        out.textContent=words.slice(0,++count).join(' ');
        if(count===words.length)clearInterval(timer);
      },110);
    }).catch(()=>{
      deck=undefined;
      if(current===press){rest();feedback.textContent='Couldn’t load the lines. Try again.'}
    });
  }
  function finish(){
    if(!holding)return;
    tap=performance.now()-downAt<300;
    show();rest();
  }
  function cancel(){
    press++;
    if(holding){out.textContent='Tap the key or hold it down.';feedback.textContent=''}
    rest();
  }
  key.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary){key.setPointerCapture(e.pointerId);begin()}});
  key.addEventListener('pointerup',finish);
  key.addEventListener('pointercancel',cancel);
  key.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)begin()}});
  key.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();finish()}});
  key.addEventListener('click',e=>{if(!e.detail&&!holding){begin();finish()}});
  key.addEventListener('contextmenu',e=>e.preventDefault());
  key.addEventListener('blur',finish);
  return cancel;
}

function sites(root:HTMLElement){
  const buttons=all<HTMLButtonElement>(root,'[data-site]');
  const previews=all(root,'[data-site-image]');
  function show(id:string){
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.site)));
    previews.forEach(item=>{
      item.hidden=item.dataset.siteImage!==id;
      if(!item.hidden&&item.closest('article')?.hidden===false)requestImage(item.querySelector('img'));
    });
    reflect(root);
  }
  buttons.forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.site!)));
  const key=new URLSearchParams(location.search).get('project');
  if(key&&buttons.some(btn=>btn.dataset.site===key))show(key);
}

export function initSketches(){
  const sketches={run:training,server,platform:booking,phone};
  const closeAll: Array<()=>void>=[];
  for(const board of all(document,'[data-sketch]')){
    const name=board.dataset.sketch as keyof typeof sketches;
    const activity=sketches[name](board);
    const opener=one<HTMLButtonElement>(board,'[data-open]');
    const back=one<HTMLButtonElement>(board,'[data-return]');
    const rest=one(board,'[data-rest]'),pane=one(board,'[data-use]');
    const set=(on:boolean,focus=true)=>{
      if(on===!pane.hidden)return;
      rest.hidden=on;pane.hidden=!on;
      opener.setAttribute('aria-expanded',String(on));
      if(on)activity.open();else activity.stop();
      if(focus)(on?back:opener).focus({preventScroll:true});
      if(focus)reflect(board);
    };
    opener.addEventListener('click',()=>set(true));
    back.addEventListener('click',()=>set(false));
    board.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden){e.preventDefault();set(false)}});
    closeAll.push(()=>set(false,false));
  }
  closeAll.push(dictation(one(document,'[data-dictation]')));
  sites(one(document,'[data-websites]'));
  const clear=()=>closeAll.forEach(stop=>stop());
  document.addEventListener('kite:project',clear);
  document.addEventListener('kite:world',clear);
}


