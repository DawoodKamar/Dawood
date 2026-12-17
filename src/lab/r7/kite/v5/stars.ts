// A fixed star field needs to leave different parts of the sky clear as
// text wraps and the exhibit changes. Test the sky only at layout changes.
export function placeStars(night:HTMLElement) {
  const points = [...night.querySelectorAll<HTMLElement>('.stars i')].map(star=>({
    star, x:parseFloat(star.style.left)/100, y:parseFloat(star.style.top)/100,
  }));
  const items = night.querySelectorAll<HTMLElement>(
    '.kite-nav, .moon-line, .copy h2, .copy p, .artifact img, .domain, .sequence, .builds, .dictation, [data-rooms], .closing > *',
  );
  const text = new Range();
  function fit() {
    const frame = night.getBoundingClientRect();
    const boxes:DOMRect[]=[];
    for (const el of items) {
      if (!el.getClientRects().length) continue;
      if (el.matches('.moon-line,h2')) {
        text.selectNodeContents(el);
        boxes.push(...text.getClientRects());
      } else boxes.push(el.getBoundingClientRect());
    }
    for (const {star,x,y} of points) {
      const px = frame.left+x*frame.width;
      const py = frame.top+y*frame.height;
      const blocked = boxes.some(r=>px>=r.left-12 && px<=r.right+12 && py>=r.top-10 && py<=r.bottom+10);
      if (star.hidden!==blocked) star.hidden=blocked;
    }
  }
  const observer = new ResizeObserver(fit);
  observer.observe(night.querySelector('.projection')!);
  void document.fonts.ready.then(fit);
  return fit;
}
