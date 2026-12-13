import { inspect } from './turntable.js';
import { onPage, reduced } from './shared/chrome.js';

onPage('relic', () => {
  const controller = new AbortController();
  inspect(controller.signal);
  const records = document.querySelectorAll('.record');
  const captures = document.querySelectorAll('.capture');
  const date = document.querySelector('[data-date]');
  const fullSize = document.querySelector('[data-photo]');
  // Hidden captures are only requested when a reader approaches the archive.
  const warm = new IntersectionObserver(entries => {
    if (!entries.some(entry=>entry.isIntersecting)) return;
    captures.forEach(image=>{image.loading='eager'});
    warm.disconnect();
  },{rootMargin:'240px'});
  warm.observe(document.querySelector('.archive'));
  let selected=1;
  const show = async index => {
    selected=index;
    const capture=captures[index];
    capture.loading='eager';
    try { await capture.decode(); } catch { return; }
    if (selected!==index || controller.signal.aborted) return;
    records.forEach((node, idx) => {
      node.setAttribute('aria-pressed', String(idx === index));
      captures[idx].hidden = idx !== index;
    });
    date.textContent = records[index].firstElementChild.textContent;
    fullSize.href = captures[index].src;
    fullSize.setAttribute('aria-label', date.textContent + ', open the full screenshot of squirro.com');
    if (!reduced()) captures[index].animate([{opacity:.68,transform:'scale(1.036)'}, {opacity:1,transform:'scale(1)'}], {duration:340,easing:'ease-out'});
  };
  records.forEach((button,index) => {
    button.addEventListener('click', () => show(index));
    button.addEventListener('keydown', event => {
      const n=records.length;
      const selection = {ArrowUp:(index+n-1)%n,ArrowDown:(index+1)%n,Home:0,End:n-1}[event.key];
      if (typeof selection !== 'number') return;
      event.preventDefault();
      records[selection].focus();
      show(selection);
    });
  });

  // Keep native form submission and validation. Mark whitespace-only fields
  // before the browser checks required fields.
  for (const field of document.querySelectorAll('form [required]')) {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Please fill in this field.' : '');
    });
  }
  return () => {warm.disconnect();controller.abort()};
});
