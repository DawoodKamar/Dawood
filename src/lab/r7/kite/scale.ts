// The same quantities, with three ways to see their extent. These are counts,
// without invented page names, categories or a prediction of rollout progress.
const counts = [590, 220, 19] as const;
const tau = Math.PI * 2;
const { sin, cos } = Math;
type Pen = CanvasRenderingContext2D;

function fan(ctx: Pen, count: number, spread: number) {
  // In an oblique projection each leaf turns a little more than its neighbour.
  // Draw the farther edge first and let the stack occlude the rest.
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, '#11295a35');
  shade.addColorStop(.65, '#233e890e');
  shade.addColorStop(1, '#2449af00');
  ctx.save();
  ctx.translate(502, 455);
  ctx.scale(482, 65);
  ctx.fillStyle = shade;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const a = (t - .5) * 2.6;
    const tilt = (.52 * sin(a * 2.6) - .38 * a) * spread + .13;
    const x = 145 + t * 715;
    const y = 284 + (78 * sin(1.04 * a * 2.2) + 20 * cos(a)) * spread;
    const w = (104 - 36 * cos(a * 2.3)) * (count === 19 ? .88 : 1);
    const h = 252 + 30 * cos(a * 2.7 + .8);
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(w / 100, -.58 + .11 * cos(2.1 * a), -sin(tilt) * .78, cos(tilt), 0, 0);
    const gloss = ctx.createLinearGradient(0, -h / 2, 80, h / 2);
    const hue = count === 220 ? 187 : 222;
    const light = Math.round(58 + 24 * cos(2.38 * a));
    gloss.addColorStop(0, `hsl(${hue} 94% ${Math.min(96,light + 16)}%)`);
    gloss.addColorStop(.38, `hsl(${hue} 90% ${light}%)`);
    gloss.addColorStop(1, `hsl(${hue + 6} 70% ${Math.max(22,light - 28)}%)`);
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.roundRect(-50, -h / 2, 100, h, 4);
    ctx.fill();
    ctx.lineWidth = count === 19 ? 1.3 : .7;
    ctx.strokeStyle = i % 10 === 0 ? '#113c9a' : '#eff8ffce';
    ctx.stroke();
    if (count === 19 || i === count - 1) {
      ctx.fillStyle = '#f7fbff';
      ctx.beginPath();
      ctx.roundRect(-46, -h / 2 + 5, 92, h - 10, 2.5);
      ctx.fill();
      ctx.fillStyle = '#bfd2fa';
      ctx.fillRect(-37, -h / 2 + 18, 74, 5);
      if (count === 19) {
        ctx.fillStyle = '#2448ba';
        ctx.beginPath();
        ctx.moveTo(-25, -20); ctx.lineTo(3, 0); ctx.lineTo(-25, 20);
        ctx.fill();
      } else {
        ctx.fillStyle = count === 220 ? '#168979' : '#184cca';
        ctx.fillRect(-37, -h / 2 + 36, 74, 52);
        ctx.fillStyle = '#afc3e3';
        for (let j = 0; j < 6; j++) ctx.fillRect(-37, 1 + 13 * j, j % 3 === 2 ? 47 : 74, 5);
      }
    }
    ctx.restore();
  }
}

function waveform(ctx: Pen, count: number, spread: number) {
  // Distribute page marks in a speech envelope, preserving the total.
  const n = count === 590 ? 49 : count === 220 ? 33 : 19;
  const columns = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const peak = (at: number, width: number) => Math.exp(-(((u - at) / width) ** 2));
    return .08 + (.65 + .42 * sin(i * 5.42) ** 2) *
      (.62 * peak(.16,.085) + peak(.39,.116) + .32 * peak(.58,.06) + .8 * peak(.74,.094) + .24 * peak(.91,.036));
  });
  const sum = columns.reduce((a,b) => a + b, 0);
  const step = 948 / n;
  let total = 0;
  for (let i = 0; i < columns.length; i++) {
    const before = Math.round(total);
    total += 1 + (count - n) * columns[i] / sum;
    const amount = Math.round(total) - before;
    for (let j = 0; j < amount; j++) {
      const x = 26 + i * step;
      const pitch = count === 590 ? 16 : 27;
      const h = count === 19 ? 32 + columns[i] * 334 : pitch - 3;
      const y = 274 + ((j - (amount - 1) / 2) * pitch - h / 2) * spread;
      ctx.beginPath();
      ctx.roundRect(x, y, step - 3, h * spread, count === 19 ? 18 : 2);
      ctx.fillStyle = count === 220 ? '#1e487a' : ['#c63314','#df431f','#f26835','#ca2e13'][(i * 11 + j * 3) % 4];
      ctx.fill();
      if (count === 19) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(x+15,265);ctx.lineTo(x+30,274);ctx.lineTo(x+15,283);ctx.fill();
      }
    }
  }
}

function tide(ctx: Pen, count: number, spread: number) {
  const cols = count === 19 ? 7 : count === 220 ? 21 : 34;
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const width = 908 / cols;
    const visible = Math.min(count - row * cols, cols);
    const t = row / (rows - 1);
    const offset = (col - (visible - 1) / 2) * (1 + t * .12 - .12) * width;
    const x = 500 + offset;
    const y = 82 + t * 386 + spread * (34 * sin(offset * .009 + t * 2) + 20 * cos(t * tau + offset * .005));
    const w = width * .87 * (.8 + .2 * t);
    const h = w * .7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.22 * cos(x / 117 + t) * spread);
    ctx.beginPath();
    ctx.roundRect(-w/2, -h/2, w, h, w * .066);
    ctx.fillStyle = count === 220 ? `hsl(31 85% ${65-t*22}%)` : `hsl(${204+t*15} 63% ${79-t*49}%)`;
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-w*.4,-h*.35,w*.8,h*.1);
    if (count === 19) {
      ctx.beginPath(); ctx.moveTo(-10,-12);ctx.lineTo(16,6);ctx.lineTo(-10,24);ctx.fill();
    }
    ctx.restore();
  }
}

export function initScale(figure: HTMLElement) {
  const canvas = figure.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const draw = figure.dataset.scale === 'fan' ? fan : figure.dataset.scale === 'voice' ? waveform : tide;
  const choices = [...figure.querySelectorAll('button')];
  const lines = figure.querySelectorAll<HTMLParagraphElement>('figcaption p');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let raf = 0;
  const paint = (spread = 1) => {
    ctx.clearRect(0, 0, 1000, 548);
    draw(ctx, counts[selected], spread);
    canvas.dataset.marks = String(counts[selected]);
  };
  const resize = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (!width) return;
    const ratio = Math.max(1.25, Math.min(2, width * devicePixelRatio / 1000));
    if (canvas.width === Math.round(1000 * ratio) && canvas.dataset.marks) return;
    canvas.width = Math.round(1000 * ratio);
    canvas.height = Math.round(548 * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  });
  resize.observe(canvas);
  document.addEventListener('astro:before-swap', () => {
    resize.disconnect();
    cancelAnimationFrame(raf);
  }, { once:true });
  choices.forEach((choice, i) => choice.addEventListener('click', () => {
    if (i === selected) return;
    choices[selected].setAttribute('aria-pressed', 'false');
    lines[selected].hidden = true;
    selected = i;
    choice.setAttribute('aria-pressed', 'true');
    lines[i].hidden = false;
    cancelAnimationFrame(raf);
    if (motion.matches) return paint();
    const start = performance.now();
    const open = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 475));
      paint(1 - .76 * (1-t)**3);
      if (t < 1) raf = requestAnimationFrame(open);
    };
    raf = requestAnimationFrame(open);
  }));
}
