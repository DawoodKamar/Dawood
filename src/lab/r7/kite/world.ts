const html = document.documentElement;
export function setWorld(night: boolean, save = true) {
  html.dataset.world = night ? 'night' : 'day';
  if (save) {
    const url = new URL(location.href);
    if (night) url.searchParams.set('view', 'night');
    else {
      url.searchParams.delete('view');
      url.searchParams.delete('project');
    }
    url.hash = '';
    history.replaceState(history.state, '', url);
  }
  document.dispatchEvent(new CustomEvent('kite:world', { detail: { night } }));
}

export function connectWorlds() {
  const lifecycle = new AbortController();
  document.addEventListener('astro:before-swap', () => lifecycle.abort(), { once:true });
  if (!html.dataset.world) html.dataset.world = new URLSearchParams(location.search).get('view') === 'night' ? 'night' : 'day';
  let opener: HTMLElement | undefined;
  function enter(night: boolean, source?: HTMLElement) {
    if (night) opener = source;
    setWorld(night);
    const back = !night && opener?.isConnected && opener.getClientRects().length ? opener : null;
    const target = document.querySelector<HTMLElement>(night ? '#projects' : '#day');
    if (!target) return;
    (back || target).focus({ preventScroll: true });
    const y = back && back.closest('[data-return-here]')
      ? back.getBoundingClientRect().top + scrollY - innerHeight * .45
      : 0;
    window.scrollTo({ top: Math.max(y, 0), behavior: 'instant' });
  }
  document.querySelectorAll<HTMLElement>('[data-go]').forEach((el) => {
    el.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      enter(el.dataset.go === 'night', el);
    });
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape' && !event.defaultPrevented && html.dataset.world === 'night' &&
        !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) {
      enter(false);
    }
  }, { signal:lifecycle.signal });
  window.addEventListener('popstate', () => {
    const night = new URLSearchParams(location.search).get('view') === 'night';
    if (night !== (html.dataset.world === 'night')) setWorld(night, false);
  }, { signal:lifecycle.signal });
}
