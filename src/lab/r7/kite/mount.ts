// The multilingual cover uses Astro's router. The other two are static pages.
export function mount(setup: () => void) {
  if (document.querySelector('meta[name="astro-view-transitions-enabled"]')) {
    document.addEventListener('astro:page-load', setup);
  } else setup();
}
