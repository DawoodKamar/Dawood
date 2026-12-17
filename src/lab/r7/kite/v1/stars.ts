type Point = { x:number; y:number };
const count = 590;
const points = new Map<string, Point[]>();

// Use the pen paths the visitor last chose, including the little marks on ق.
// Sampling by path length gives a long stroke more stars than a short one.
function writing() {
  const mark = document.querySelector<SVGSVGElement>('[data-script]:not([hidden])')!;
  const script = mark.dataset.script!;
  if (points.has(script)) return points.get(script)!;
  const strokes = [...mark.querySelectorAll('path')];
  const lengths = strokes.map(stroke => stroke.getTotalLength());
  const total = lengths.reduce((sum,l) => sum+l, 0);
  const trail: Point[] = [];
  let covered = 0;
  strokes.forEach((stroke, i) => {
    const length = lengths[i];
    covered += length;
    const n = Math.round(count * covered / total) - trail.length;
    for (let j = 0; j < n; j++) {
      const {x,y} = stroke.getPointAtLength((j+.5) / n * length);
      trail.push({x:x-425, y:y-98});
    }
  });
  points.set(script, trail);
  return trail;
}

export function sky(canvas: HTMLCanvasElement) {
  const map = document.querySelector<HTMLElement>('.atlas .map')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let seen = false;
  const stars = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) { seen = false; return; }
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = w*d;
    canvas.height = h*d;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(d,d);
    const box = map.getBoundingClientRect(), bounds = canvas.getBoundingClientRect();
    const center = {x:box.left - bounds.left + box.width / 2, y:box.top - bounds.top + box.height * .46};
    const size = (box.width * .96) / 850;
    let seed = 43;
    const random = () => (seed = seed*16807%2147483647) / 2147483647;
    const dots = writing().map(origin => {
      const x = random()*w, y = random()*h;
      const radius = .35+1.25*random()**5;
      const alpha = (x < w*.52 || w < 832 && y < h*.6 ? .62 : .19)*random() + .09;
      return {x, y, radius, alpha, u:center.x+origin.x*size, v:center.y+origin.y*size};
    });
    const arrive = !seen && !reduce.matches;
    seen = true;
    const start = performance.now();
    if (arrive) map.animate([{ opacity:0 },{opacity:0,offset:.41},{opacity:1}], { duration:1190, easing:'linear' });
    const draw = (now:number) => {
      const t = !arrive || reduce.matches ? 1 : Math.min(1,Math.max(0,(now-start-485)/930));
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle = '#e1eeff';
      for (const {x,y,u,v,radius,alpha} of dots) {
        const pull = (1-t)**(2.2 + radius);
        const r = Math.max(radius, Math.min(1.62,size*3.2)*pull);
        ctx.globalAlpha = alpha * (1-pull) + .88 * pull;
        ctx.beginPath();
        ctx.arc(x+(u-x)*pull,y+(v-y)*pull,r,0,2*Math.PI);
        ctx.fill();
      }
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(start);
  });
  stars.observe(canvas);
}
