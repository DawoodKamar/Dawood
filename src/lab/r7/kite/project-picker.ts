import type { Key } from './projects';

export function connectProjects(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-project]')];
  const articles = root.querySelectorAll<HTMLElement>('[data-story]');
  let current = 0;
  function select(index: number, save = true) {
    current = (index + buttons.length) % buttons.length;
    const button = buttons[current];
    const key = button.dataset.project as Key;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    articles.forEach(a => a.hidden = a.dataset.story !== key);
    root.dataset.selected = key;
    if (save) {
      const url = new URL(location.href);
      url.searchParams.set('view', 'night');
      url.searchParams.set('project', key);
      history.replaceState(history.state, '', url);
    }
  }
  function restore() {
    const value = new URLSearchParams(location.search).get('project');
    select(Math.max(0, buttons.findIndex(b => b.dataset.project === value)), false);
  }
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const sign = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
      const direction = event.key === 'ArrowRight' ? sign : event.key === 'ArrowLeft' ? -sign : event.key === 'ArrowDown' ? 1 : -1;
      select(i + direction);
      buttons[current].focus({ preventScroll: true });
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-next-project]').forEach(b => b.addEventListener('click', () => {
    select(current + 1);
    const start = root.querySelector<HTMLElement>('[data-projects-start]')!;
    start.scrollIntoView({ block: 'start' });
    start.focus({ preventScroll: true });
  }));
  const lifecycle = new AbortController();
  document.addEventListener('astro:before-swap', () => lifecycle.abort(), { once:true });
  document.addEventListener('kite:world', () => {
    if (document.documentElement.dataset.world === 'night') restore();
  }, { signal:lifecycle.signal });
  restore();
}
