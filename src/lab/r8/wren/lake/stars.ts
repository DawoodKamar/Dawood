// A fixed star field has to leave different parts of the sky clear as text
// wraps and the exhibit changes. Test the sky only when the layout changes.
export function placeStars(night: HTMLElement) {
  const points = [...night.querySelectorAll<HTMLElement>('.stars i')].map(star => ({
    star, x: parseFloat(star.style.left) / 100, y: parseFloat(star.style.top) / 100,
  }));
  function fit() {
    const frame = night.getBoundingClientRect();
    const boxes: DOMRect[] = [];
    for (const el of night.querySelectorAll<HTMLElement>('.wren-nav, [data-exhibit]:not([hidden]) :is(h2, p, .thing)')) {
      if (el.getClientRects().length) boxes.push(el.getBoundingClientRect());
    }
    for (const { star, x, y } of points) {
      const px = frame.left + x * frame.width;
      const py = frame.top + y * frame.height;
      const blocked = boxes.some(r => px >= r.left - 12 && px <= r.right + 12 && py >= r.top - 10 && py <= r.bottom + 10);
      if (star.hidden !== blocked) star.hidden = blocked;
    }
  }
  const observer = new ResizeObserver(fit);
  observer.observe(night.querySelector('.projection')!);
  void document.fonts.ready.then(fit);
  return fit;
}
