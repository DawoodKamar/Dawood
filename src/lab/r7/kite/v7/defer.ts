// Let a phone download just the lake and portrait on entry. Native image
// prefetch distance can be several screens, especially on slow connections.
export function requestImage(image: HTMLImageElement | null | undefined) {
  if (!image?.dataset.deferred || image.hasAttribute('src')) return;
  // We are already inside the proximity threshold. Don't make a hidden
  // reverse sheet wait a second time for the browser's lazy-load distance.
  image.loading='eager';
  image.src=image.dataset.deferred;
}

export function observeImages() {
  const seen=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const image=entry.target as HTMLImageElement;
      requestImage(image);
      // Bring in the second sheet only when the first one is in reach.
      image.closest('[data-proof]')?.querySelectorAll<HTMLImageElement>('img[data-deferred]').forEach(requestImage);
      seen.unobserve(image);
    }
  },{rootMargin:'250px 0px'});
  for(const img of document.querySelectorAll<HTMLImageElement>('img[data-deferred]'))seen.observe(img);
}
