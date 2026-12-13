import { onPage, reduced, arrival } from '../../r3/shared/chrome.js';

const ease = 'cubic-bezier(.18,.79,.15,1)';

// A room is reachable from both the portrait and the permanent row. For a trip
// from the portrait, let the shared chrome close on the thumb for Today.
let portraitTrip = '';
// Make the hero the origin only if its own link is activated. Direct links to
// #row-* and trips from the permanent doors retain their usual destination.
document.addEventListener('click', event => {
  if (document.body?.dataset.page !== 'atlas' || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const door = event.target.closest?.('.versions a.enter');
  if (!door) return;
  const row = document.getElementById('row-' + door.dataset.door);
  const panel = door.closest('[data-page-version]');
  if (!row || !panel) return;
  panel.setAttribute('data-door-row', '');
  panel.id = row.id;
  row.removeAttribute('id');
  // The shared trip reads its origin synchronously during preparation.
  requestAnimationFrame(() => {
    row.id = panel.id;
    panel.removeAttribute('id');
    panel.removeAttribute('data-door-row');
  });
}, true);
document.addEventListener('astro:before-preparation', event => {
  if (document.body.dataset.page === 'atlas') {
    portraitTrip = event.sourceElement?.closest?.('.enter')?.dataset.door || '';
  }
});
document.addEventListener('astro:before-swap', event => {
  const page = event.newDocument;
  if (!portraitTrip || page.body.dataset.page !== 'atlas' || arrival() !== 'back') return;
  const room = page.getElementById('row-' + portraitTrip);
  const machine = page.querySelector('.machine');
  const returning = document.querySelector('[data-back]')?.dataset.back;
  if (!room || !machine || returning !== portraitTrip) return;
  machine.id = room.id;
  room.removeAttribute('id');
  machine.setAttribute('data-door-row', '');
  machine.querySelector('.cursor').setAttribute('data-door-glimpse', '');
});

onPage('atlas', () => {
  const abort = new AbortController();
  const { signal } = abort;
  const listen = (node, type, handler) => node.addEventListener(type, handler, { signal });
  const machine = document.querySelector('.machine');
  const track = machine.querySelector('.track');
  const range = machine.querySelector('#version');
  const deck = machine.querySelector('.deck');
  const stops = [...machine.querySelectorAll('[data-stop]')];
  const plates = [...deck.querySelectorAll('.plate')];
  const versions = [...document.querySelectorAll('[data-page-version]')];
  const today = Number(range.max);
  let version = today;
  const place = position => track.style.setProperty('--position', position / today * 100 + '%');

  function move(index) {
    const previous = version;
    version = Math.max(0, Math.min(index, today));
    range.value = String(version);
    place(version);
    range.setAttribute('aria-valuetext', stops[version].getAttribute('aria-label'));
    stops.forEach((stop,i) => stop.setAttribute('aria-pressed', String(i === version)));
    document.body.dataset.version = plates[version].dataset.key;
    deck.setAttribute('aria-label', 'Show ' + stops[version ? version-1 : today].getAttribute('aria-label'));
    plates.forEach((plate,i) => {
      const distance = Math.abs(i-version);
      plate.style.setProperty('--gap', i-version);
      plate.style.setProperty('--gap-abs', distance);
      plate.style.zIndex = String(today-distance+1);
      plate.toggleAttribute('data-active', i === version);
    });
    versions.forEach((panel) => {
      const active = Number(panel.dataset.pageVersion) === version;
      panel.inert = !active;
      panel.setAttribute('aria-hidden',String(!active));
      if (active && previous !== version && !reduced()) {
        panel.getAnimations().forEach(a => a.cancel());
        panel.animate([{opacity:.6, transform:'translateY(8px)'},{opacity:1,transform:'none'}], {duration:310,easing:ease});
      }
    });
    if (previous === version || reduced()) return;
    const sign = Math.sign(version - previous);
    const face = plates[version].querySelector('.print');
    // Lift the selected print out of the stack as it comes to the front.
    face.getAnimations().forEach(a => a.cancel());
    face.animate([
      { transform:'translateX('+sign*8+'%) rotate('+sign*5+'deg) scale(.97)' },
      { transform:'translateY(-2.4%) rotate('+sign*.8+'deg) scale(1.022)',offset:.55 },
      { transform:'none' }
    ],{duration:485,easing:ease});
  }
  if (!reduced() && !arrival() && !window.scrollY && !location.hash) {
    let first = false;
    try {
      first = sessionStorage.getItem('atlas-deck') !== 'open';
      sessionStorage.setItem('atlas-deck','open');
    } catch { /* a static deck also works */ }
    if (first) {
      const fan = plates.slice(0,today).map((plate,i) => plate.animate([
        {transform:'translateX(15%) scale(.97)'}, {}
      ],{duration:690,delay:50+i*30,easing:ease,fill:'backwards'}));
      const finish = () => fan.forEach(animation => animation.cancel());
      listen(machine,'pointerdown',finish);
      listen(machine,'keydown',finish);
    }
  }
  const refocus = () => range.focus({preventScroll:true});
  if (machine.hasAttribute('data-door-row')) {
    listen(machine, 'r3:door-closed', () => {
      document.querySelector('.rooms [data-door="'+portraitTrip+'"]').parentElement.id = machine.id;
      machine.removeAttribute('id');
      machine.removeAttribute('data-door-row');
      machine.querySelector('[data-door-glimpse]')?.removeAttribute('data-door-glimpse');
      portraitTrip = '';
      refocus();
    });
  }
  move(today);

  stops.forEach((stop,i) => listen(stop,'click', () => move(i)));
  listen(range, 'input', () => move(range.valueAsNumber));
  listen(range, 'keydown', event => {
    if (event.key !== 'Enter') return;
    const link = document.querySelector('.versions > :not([inert]) .primary');
    if (link) {
      event.preventDefault();
      link.click();
    }
  });
  const restore = () => { move(today); refocus(); };
  document.querySelectorAll('[data-today]').forEach(button => listen(button,'click',restore));
  listen(document.querySelector('.identity'),'click', () => move(today));
  listen(window,'keydown',event => {
    if(event.key === 'Escape' && version !== today && !event.defaultPrevented && !document.querySelector('dialog[open]') && !event.target.closest('form')) {
      event.preventDefault();
      restore();
    }
  });

  // Keep native range semantics for keyboard and assistive software. During
  // pointer scrubbing the handle follows the fingertip between detents.
  let drag;
  let swiped = false;
  let touchedPlate;
  function scrub(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const { start, initial, unit } = drag;
    const raw = initial + (event.clientX - start) / unit;
    const value = Math.max(0, Math.min(today, raw));
    if (Math.abs(event.clientX - start) > 5) swiped = true;
    if (Math.round(value) !== version) move(Math.round(value));
    place(value);
    if (!reduced()) deck.style.setProperty('--tilt', (value-version)*-7+'deg');
  }
  function begin(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    const scale = machine.querySelector('.scale').getBoundingClientRect();
    const slider = event.currentTarget === range;
    const unit = slider ? scale.width / today : deck.getBoundingClientRect().width / (today + 1);
    touchedPlate = event.target.closest('.plate')?.dataset.index;
    swiped = false;
    drag = { id:event.pointerId, start:event.clientX, unit, initial:slider ? (event.clientX-scale.left)/unit : version };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (slider) {
      event.preventDefault();
      refocus();
    }
    machine.dataset.drag = '';
    scrub(event);
  }
  for (const target of [range,deck]) {
    listen(target,'pointerdown',begin);
    listen(target,'pointermove',scrub);
    listen(target,'lostpointercapture', () => {
      drag = null;
      deck.style.removeProperty('--tilt');
      delete machine.dataset.drag;
      place(version);
    });
  }
  listen(deck,'click', event => {
    const selected = Number(touchedPlate);
    if (!swiped || !event.detail) {
      const other = event.detail && Number.isInteger(selected) && selected !== version;
      move(other ? selected : version ? version - 1 : today);
    }
    touchedPlate = undefined;
    swiped = false;
  });

  const diffs = [...document.querySelectorAll('[data-diff]')];
  const switches = [...document.querySelectorAll('[data-side]')];
  const captures = [...document.querySelectorAll('.capture')];
  const dialog = document.querySelector('.expand');
  // Warm the alternate captures as the reader approaches the comparison.
  const warm = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    warm.disconnect();
    captures.forEach(shot => { shot.querySelector('img').loading = 'eager'; });
  }, {rootMargin:'280px'});
  warm.observe(document.querySelector('.changes'));
  signal.addEventListener('abort',() => warm.disconnect());
  function show(index,side) {
    diffs.forEach((button,i) => button.setAttribute('aria-pressed',String(index===i)));
    switches.forEach((button,i) => button.setAttribute('aria-pressed',String(side===i)));
    for (const shot of captures) {
      const active = shot.dataset.file === index+'-'+side;
      shot.hidden = !active;
      if (!active) continue;
      document.querySelector('[data-date-label]').textContent = shot.dataset.date;
      if (!reduced()) shot.animate([{opacity:.65,transform:'scale(.98)'},{opacity:1,transform:'none'}], {duration:330,easing:ease});
    }
  }
  diffs.forEach((button,i) => listen(button,'click',() => show(i,1)));
  switches.forEach((button,i) => listen(button,'click', () => show(diffs.findIndex(item => item.getAttribute('aria-pressed') === 'true'),i)));
  captures.forEach(link => listen(link,'click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    const img = dialog.querySelector('img');
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    dialog.showModal();
  }));
  listen(dialog,'click',event => { if (event.target === dialog) dialog.close(); });
  const form = document.forms.namedItem('contact');
  form.noValidate = true;
  listen(form,'submit', event => {
    let invalid;
    for(const name of ['name','email','message']) {
      const field = form.elements.namedItem(name);
      const clean = () => {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
        field.parentElement.querySelector('.error')?.remove();
      };
      clean();
      if (field.checkValidity() && field.value.trim()) continue;
      event.preventDefault();
      invalid ??= field;
      const error = document.createElement('span');
      error.className = 'error';
      error.id = name+'-error';
      error.textContent = name==='email' ? 'Enter a valid email address.' : name==='name' ? 'Enter your name.' : 'Write a message.';
      field.setAttribute('aria-invalid','true');
      field.setAttribute('aria-describedby',error.id);
      field.after(error);
      field.addEventListener('input',clean,{once:true,signal});
    }
    invalid?.focus();
  });

  return () => abort.abort();
});
