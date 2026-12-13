import { arrival, navigationType, onPage, reduced } from '../../r3/shared/chrome.js';

const settle = 'cubic-bezier(.2,.77,.13,1)';
const motion = () => !reduced() && !document.hidden;

function draw(path, duration, delay = 0) {
  if (!path || !motion()) return;
  path.animate([
    { strokeDasharray:'1', strokeDashoffset:'1' },
    { strokeDasharray:'1', strokeDashoffset:'0' }
  ], { duration, delay, easing:'ease-in-out', fill:'backwards' });
}

function sign(mark, delay, duration) {
  const time = [0, .12, .43, .58, .83, 1];
  mark?.querySelectorAll('path').forEach((part, i) => {
    draw(part, duration * (time[i+1] - time[i]), delay + time[i] * duration);
  });
}

function pageMarks() {
  const started = arrival() === 'back' || navigationType() === 'traverse';
  if (started || !motion()) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (!motion()) continue;
      draw(el.querySelector('.plot-line'), 750);
      el.querySelectorAll('.reading').forEach((point,i) => {
        point.animate([{transform:'translateY(9px)'},{transform:'translateY(0)'}],
          {duration:420,delay:[0,380,615][i],easing:settle,fill:'backwards'});
      });
      el.querySelectorAll('.gate span path').forEach((path, i) => draw(path,155,i*150));
      sign(el.querySelector('.z-sign'), 535, 550);
      el.querySelectorAll('.diff b').forEach((number,i) => {
        number.animate([{transform:'translateY(.16em)', color:'#101217'}, {transform:'translateY(0)',color:'#1645f5'}],
          {duration:440, delay:i*75, fill:'backwards', easing:settle});
      });
    }
  }, { threshold: .2 });
  document.querySelectorAll('[data-draw], .fig-group').forEach(el => observer.observe(el));
  return () => observer.disconnect();
}

// Turn one print over the others. Order, caption and accessible name change together.
function setupDeck() {
  const deck = document.querySelector('[data-deck]');
  const sheets = [...deck.querySelectorAll('.sheet')];
  const captions = [...document.querySelector('[data-captions]').content.children];
  let index = 0;
  let turning;
  function turn() {
    turning?.finish();
    const current = sheets[index];
    const locale = deck.querySelector('[data-locale]');
    const date = deck.querySelector('[data-date]');
    index = (index+1) % sheets.length;
    const {chapter,years} = captions[index].dataset;
    const description = index ? chapter + ', ' + years : 'Dawood Kamar in Switzerland today';
    deck.setAttribute('aria-label','Flip record. '+description+'.');
    locale.textContent = chapter;
    date.textContent = years;
    sheets.forEach((el,i) => el.dataset.depth = String((i + sheets.length - index) % sheets.length));
    if (!motion()) return;
    current.getAnimations().forEach(a => a.cancel());
    turning = current.animate([
      { transform:'rotateY(0deg)', zIndex:6, opacity:1 },
      { transform:'translate(-15%,-3%) rotate(-9deg) rotateY(-52deg)', offset:.34, zIndex:6, opacity:1 },
      { transform:'translate(-35%,-2%) rotate(-14deg) rotateY(-89deg)', offset:.5, zIndex:6, opacity:1 },
      { transform:'translate(13%,0) rotate(8deg) rotateY(74deg)', offset:.51, zIndex:0, opacity:0 },
      { transform:'translate(3%,.5%) rotate(3deg) rotateY(0deg)', zIndex:0, opacity:1 }
    ], {duration:578, easing:'cubic-bezier(.46,0,.25,1)'});
    deck.querySelector('.where').animate([{opacity:0,transform:'translateX(-10px)'},{opacity:1,transform:'translateX(0)'}],
      {duration:320, delay:190, fill:'backwards', easing:settle});
    if (index === 0) sign(sheets[0].querySelector('.z-sign'), 220, 540);
  }
  deck.addEventListener('click',turn);
}

function setupChanges() {
  const captures = [...document.querySelectorAll('.capture')];
  const choices = [...document.querySelectorAll('.change-list button')];
  let selected = 1;
  function change(index) {
    if (selected === index) return;
    const previous = selected;
    selected = index;
    const from = captures[previous], to = captures[index];
    choices.forEach((btn,i) => btn.setAttribute('aria-pressed',String(i===index)));
    captures.forEach((el,i) => {
      el.getAnimations().forEach(a=>a.cancel());
      el.inert = i!==index;
      el.toggleAttribute('data-current', i===index);
    });
    if (!motion()) return;
    from.animate([{visibility:'visible',opacity:1},{visibility:'visible',opacity:1}],{duration:410});
    const start = previous < index ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    to.animate([{clipPath:start,zIndex:1},{clipPath:'inset(0 0 0 0)',zIndex:1}],
      {duration:400,easing:'cubic-bezier(.65,0,.25,1)'});
  }
  choices.forEach((btn,i)=>{
    btn.addEventListener('click', () => change(i));
    btn.addEventListener('keydown', e => {
      const dest = {
        ArrowUp:(i+choices.length-1)%choices.length, ArrowDown:(i+1)%choices.length,
        Home:0, End:choices.length-1
      }[e.key];
      if (dest===undefined) return;
      e.preventDefault();
      choices[dest].focus();
      change(dest);
    });
  });
}

function setupForm() {
  const form = document.querySelector('form[name="contact"]');
  const fields = [...form.querySelectorAll('[required]')];
  const errors = {
    name:'Enter your name.', email:'Enter a valid email address.', message:'Enter a message.'
  };
  form.noValidate = true;
  function validate(field) {
    const good = field.validity.valid && field.value.trim().length > 0;
    const id = 'error-'+field.name;
    document.getElementById(id)?.remove();
    if (good) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    } else {
      const message = document.createElement('span');
      message.id=id;
      message.className='error';
      message.textContent=errors[field.name];
      field.after(message);
      field.setAttribute('aria-invalid','true');
      field.setAttribute('aria-describedby',id);
    }
    return good;
  }
  fields.forEach(field=>field.addEventListener('input',()=>{
    if(field.hasAttribute('aria-invalid')) validate(field);
  }));
  form.addEventListener('submit',e=>{
    const bad = fields.filter(field => !validate(field));
    if (bad.length) {
      e.preventDefault();
      bad[0].focus();
    }
  });
}

// The record has two faces. Let the shared trip take a picture of its signed back,
// then split that picture into the live room. Loading overlaps the turn.
function openRecord(event) {
  const link = event.sourceElement?.closest?.('.z-record a[data-door]');
  if (!link || !motion() || !document.startViewTransition) return;
  const original = event.loader;
  event.loader = async () => {
    const bounds = link.getBoundingClientRect();
    const scale = Math.min(1.75, innerWidth*.89/bounds.width, innerHeight*.78/bounds.height);
    const x = innerWidth/2 - bounds.x - bounds.width/2;
    const y = innerHeight/2 - bounds.y - bounds.height/2;
    const shade = document.createElement('div');
    shade.inert=true;
    shade.className='z-portal';
    const sheet = document.createElement('div');
    sheet.className='portal-sheet';
    Object.assign(sheet.style, {
      width:bounds.width+'px',height:bounds.height+'px',left:bounds.x+'px',top:bounds.y+'px'
    });
    const front = document.createElement('div');
    front.className='portal-front z-record';
    front.append(link.cloneNode(true));
    sheet.append(front,link.nextElementSibling.content.cloneNode(true));
    shade.append(sheet);
    document.body.append(shade);
    event.signal?.addEventListener('abort',()=>shade.remove(), {once:true});
    shade.animate([{background:'transparent'},{background:'#101830dd'}],{duration:290,fill:'both'});
    const spin = sheet.animate([
      {transform:'translate(0,0) scale(1) rotateY(0deg) rotateZ(0deg)'},
      {transform:'translate('+x+'px,'+y+'px) scale('+scale+') rotateY(-180deg) rotateZ(2deg)'}
    ], {duration:434,fill:'both',easing:'cubic-bezier(.44,.06,.15,1)'});
    const seal = sheet.querySelector('.seal').animate([
      {transform:'rotate(-12deg) scale(1.5)',opacity:0},
      {transform:'rotate(-9deg) scale(.95)',opacity:1,offset:.7},
      {transform:'rotate(-9deg) scale(1)',opacity:1}
    ],{duration:145,delay:394,fill:'both'});
    sign(sheet.querySelector('.z-sign'), 193, 262);
    await Promise.all([original(),spin.finished.catch(()=>{}),seal.finished.catch(()=>{})]);
  };
}

onPage('zulu', () => {
  const clearMarks = pageMarks();
  setupDeck();
  setupChanges();
  setupForm();
  document.addEventListener('astro:before-preparation',openRecord);
  return () => {
    clearMarks?.();
    document.removeEventListener('astro:before-preparation',openRecord);
  };
});
