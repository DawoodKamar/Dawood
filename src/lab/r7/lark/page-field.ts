import type { Edition } from './site';

type Sheet = { x: number; y: number; w: number; h: number; angle: number; };
const total = 590;
const audited = 220;

// Positions are illustrative. There is no page-level audit data in the graphic.
function sheets(edition: Edition, width: number, height: number) {
  const list: Sheet[] = [];
  if(edition === 'v1') {
    for(let ring = 0; ring < 10; ring++) {
      const n = 41 + 4 * ring;
      const r = .295 + .021 * ring;
      for(let i = 0; i < n; i++) {
        const a = (i / n + .013 * ring) * Math.PI * 2;
        list.push({
          x: width * (.5 + r * Math.cos(a)), y: height * (.5 + r * Math.sin(a)),
          w: width * .018, h: height * .017, angle: a + Math.PI * .5
        });
      }
    }
  } else if(edition === 'v2') {
    // Ten rows of 59 pages. Each column rises and falls like a recorded voice.
    for(let col = 0; col < 59; col++) {
      const t = col / 58;
      const voice = Math.pow(Math.abs(Math.sin(t * Math.PI * 3.2 + .65)),3) * .11
        + Math.sin(t * Math.PI * 6.5) * .025 + Math.cos(t * Math.PI * 17) * .019;
      const unit = (.229 + voice) / 10;
      for(let row = 0; row < 10; row++) {
        list.push({x:width * ((col + .5) / 59),y:height * (.98 - unit * (row + .5)),
          w:width * .0127,h: height * unit * .75,angle:0});
      }
    }
  } else {
    // A frame of 40 × 20 pages with a 21 × 10 opening for the real capture.
    for(let row = 0; row < 20; row++) {
      for(let col = 0; col < 40; col++) {
        if(row >= 5 && row <= 14 && col >= 10 && col <= 30) continue;
        list.push({ x:width*(col+.5)/40, y:height*(row+.5)/20, w:width*.021, h:height*.039, angle:0 });
      }
    }
  }
  return list;
}

export function createPageField(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const edition = root.dataset.field as Edition;
  const button = root.querySelector('button')!;
  const label = button.querySelector('span')!;
  const caption = root.querySelector<HTMLElement>('[data-count]')!;
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const colours = {
    v1: ['#244dd4', '#c15d00', '#cdd9ef'],
    v2: ['#536070', '#cf400e', '#cdd1d6'],
    v3: ['#155348', '#ba391e', '#bfd7d2'],
  }[edition];
  let items:Sheet[] = [];
  let width = 0, height = 0;
  let weekly = false, frame = 0;
  function draw(progress: number) {
    if(!ctx) return;
    ctx.clearRect(0,0,width,height);
    for(let i=0; i<items.length; i++) {
      const {x,y,w,h,angle} = items[i];
      const rank = (i * 137) % total;
      const showWeekly = i < progress * total ? weekly : !weekly;
      const lit = showWeekly && rank < audited;
      ctx.save();
      ctx.translate(x,y);
      if(angle) ctx.rotate(angle);
      if(showWeekly && !lit) ctx.scale(.75,.75);
      ctx.globalAlpha = showWeekly ? 1 : .56 + .44 * rank / total;
      ctx.fillStyle = colours[showWeekly ? lit ? 1 : 2 : 0];
      ctx.beginPath();
      ctx.roundRect(-w/2,-h/2,w,h, Math.min(1.25,h*.18));
      ctx.fill();
      if(w > 4.25) {
        ctx.fillStyle = 'rgba(255,255,255,.93)';
        ctx.fillRect(-w * .33,-h*.28,w*.52,Math.max(.85,h*.1));
        if(w>8)ctx.fillRect(-w*.33,0,w*.32,Math.max(.75,h*.08));
      }
      ctx.restore();
    }
  }
  function measure() {
    const ratio = Math.min(devicePixelRatio || 1,2);
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx!.setTransform(ratio,0,0,ratio,0,0);
    items = sheets(edition,width,height);
    draw(1);
  }
  measure();
  new ResizeObserver(measure).observe(canvas);
  button.hidden = false;
  button.addEventListener('click',() => {
    weekly = !weekly;
    caption.textContent = weekly ? 'My weekly check covers about 220 pages.' : 'One mark for each of about 590 live pages.';
    label.textContent = weekly ? 'Show the whole site' : 'Show the weekly audit';
    cancelAnimationFrame(frame);
    const start = performance.now();
    const animate = (now: number) => {
      const progress = motion.matches ? Math.min(1,(now-start)/580) : 1;
      draw(progress);
      if(progress<1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
  });
}
