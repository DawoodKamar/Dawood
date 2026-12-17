// The six try-it demos on the night side. Each is small, self-contained and
// stops itself when its lamp is no longer the chosen one.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const one = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => root.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T>(selector)];
const stops: (() => void)[] = [];

function running(root: HTMLElement) {
  const bars = all(root, '.bars i');
  const base = bars.map(bar => Number(bar.style.getPropertyValue('--v')));
  const status = one(root, '[data-status]');
  const reset = one<HTMLButtonElement>(root, '[data-run=reset]');
  const now = 11;
  const set = (values: number[]) => bars.forEach((bar, i) => bar.style.setProperty('--v', String(Math.round(values[i]))));
  function restore() {
    set(base);
    bars.forEach(bar => bar.classList.remove('missed', 'moved'));
    status.textContent = 'Week 12 of 28. The lit bars are done.';
    reset.hidden = true;
  }
  function adapt(kind: 'miss' | 'more') {
    restore();
    const next = [...base];
    if (kind === 'miss') {
      bars[now].classList.add('missed');
      // Ease back in over three weeks, then rejoin the plan.
      [.62, .78, .9].forEach((f, i) => { next[now + 1 + i] = base[now + 1 + i] * f; bars[now + 1 + i].classList.add('moved'); });
      status.textContent = 'Week 12 missed. The next three weeks ease back in, then the plan carries on.';
    } else {
      next[now] = Math.min(100, base[now] * 1.3);
      // A harder week earns an easier one after it.
      next[now + 1] = base[now + 1] * .8;
      next[now + 2] = base[now + 2] * 1.06;
      [1, 2].forEach(i => bars[now + i].classList.add('moved'));
      status.textContent = 'A longer week 12. Next week is lighter to absorb it, and the week after steps up.';
    }
    set(next);
    reset.hidden = false;
  }
  one(root, '[data-run=miss]').addEventListener('click', () => adapt('miss'));
  one(root, '[data-run=more]').addEventListener('click', () => adapt('more'));
  reset.addEventListener('click', () => { restore(); one<HTMLButtonElement>(root, '[data-run=miss]').focus(); });
}

function server(root: HTMLElement) {
  const out = one(root, '[data-out]');
  const meter = one(root, '[data-meter]');
  const button = one<HTMLButtonElement>(root, '[data-stream]');
  const text = 'This is how fast the model in my house writes. It is a 35B model on a laptop graphics card with 12 GB of memory. I use it for the things I want to keep private and local, so nothing I ask it leaves the building. The server it sits beside is my only development machine. Every night it makes encrypted backups: three copies, two of them pulled by other machines.';
  // Roughly one token per three or four characters, the way these models count.
  const tokens = text.match(/\s*\S{1,4}/g)!;
  let timer = 0;
  function stop() { cancelAnimationFrame(timer); timer = 0; button.disabled = false; }
  function finish() {
    out.textContent = text;
    meter.textContent = `${tokens.length} tokens in ${(tokens.length / 53).toFixed(1)} seconds.`;
    button.textContent = 'Write it again';
    stop();
  }
  button.addEventListener('click', () => {
    if (still.matches) return finish();
    button.disabled = true;
    out.textContent = '';
    const start = performance.now();
    let shown = 0;
    const tick = (time: number) => {
      const due = Math.min(tokens.length, Math.floor((time - start) / 1000 * 53));
      if (due > shown) {
        out.textContent = tokens.slice(0, due).join('');
        shown = due;
        meter.textContent = `${shown} tokens`;
      }
      if (shown < tokens.length) timer = requestAnimationFrame(tick);
      else finish();
    };
    timer = requestAnimationFrame(tick);
  });
  stops.push(() => { if (timer) finish(); });
}

function dictation(root: HTMLElement) {
  const out = one(root, '[data-out]');
  const key = one<HTMLButtonElement>(root, '[data-hold]');
  const label = one(root, '[data-hold-text]');
  const meter = one(root, '[data-meter]');
  const words = 'Hold the key, talk, and the words land wherever the cursor is. Let go and it stops. Nothing leaves the Mac.'.split(' ');
  let shown = 0, timer = 0, held = false;
  const caret = '<span class="caret" aria-hidden="true"></span>';
  const paint = () => { out.innerHTML = (shown ? words.slice(0, shown).join(' ') : '<span class="idle">Listening…</span>') + caret; };
  function down() {
    if (held) return;
    held = true;
    key.classList.add('down');
    if (shown >= words.length) shown = 0;
    label.textContent = 'Listening';
    meter.textContent = 'Keep holding.';
    paint();
    if (still.matches) { shown = words.length; paint(); return; }
    timer = window.setInterval(() => {
      shown++;
      paint();
      if (shown >= words.length) { clearInterval(timer); meter.textContent = 'That is the whole sentence. Let go.'; }
    }, 210);
  }
  function up() {
    if (!held) return;
    held = false;
    clearInterval(timer);
    key.classList.remove('down');
    label.textContent = shown >= words.length ? 'Hold to dictate again' : 'Hold to dictate';
    meter.textContent = shown >= words.length ? 'Typed where the cursor was.'
      : shown ? 'Stopped. Hold again to start over.' : 'That was a tap. Press and hold.';
    if (!shown) out.innerHTML = '<span class="idle">Your words would land here.</span>' + caret;
    else if (shown < words.length) shown = 0;
  }
  key.addEventListener('pointerdown', event => { if (event.button === 0) { key.setPointerCapture(event.pointerId); down(); } });
  key.addEventListener('pointerup', up);
  key.addEventListener('pointercancel', up);
  key.addEventListener('contextmenu', event => event.preventDefault());
  key.addEventListener('keydown', event => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); down(); } });
  key.addEventListener('keyup', event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); up(); } });
  key.addEventListener('blur', up);
  // A switch or screen reader sends a click with no pointer: type the whole sentence.
  key.addEventListener('click', event => {
    if (event.detail !== 0 || held) return;
    shown = words.length;
    paint();
    meter.textContent = 'Typed where the cursor was.';
  });
  stops.push(up);
}

function gate(root: HTMLElement) {
  const checks = all(root, '[data-check]');
  const status = one(root, '[data-status]');
  const buttons = all<HTMLButtonElement>(root, '[data-gate]');
  let timers: number[] = [];
  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    checks.forEach(check => check.classList.remove('pass', 'fail'));
    buttons.forEach(button => (button.disabled = false));
  }
  function send(good: boolean) {
    clear();
    buttons.forEach(button => (button.disabled = true));
    const stopAt = good ? checks.length : 2;
    const step = still.matches ? 0 : 420;
    status.textContent = 'Checking…';
    checks.forEach((check, i) => {
      if (i > stopAt) return;
      timers.push(window.setTimeout(() => {
        if (i === stopAt) {
          check.classList.add('fail');
          status.textContent = 'Stopped at tests. Nothing merges until it passes.';
          buttons.forEach(button => (button.disabled = false));
          return;
        }
        check.classList.add('pass');
        if (i === checks.length - 1) {
          status.textContent = 'All five passed, so it can merge. 217 changes went through this gate in ten weeks.';
          buttons.forEach(button => (button.disabled = false));
        }
      }, step * (i + 1)));
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => send(button.dataset.gate === 'good')));
  stops.push(() => { if (timers.length) { clear(); status.textContent = 'Every change has to pass all five before it can merge.'; } });
}

function call(root: HTMLElement) {
  const list = one(root, '[data-lines]');
  const lines = all(list, 'li:not([data-idle])');
  const idle = one(list, '[data-idle]');
  const button = one<HTMLButtonElement>(root, '[data-call]');
  let timers: number[] = [];
  function stop() { timers.forEach(clearTimeout); timers = []; button.disabled = false; }
  button.addEventListener('click', () => {
    stop();
    idle.hidden = true;
    lines.forEach(line => (line.hidden = true));
    button.disabled = true;
    const step = still.matches ? 0 : 1150;
    lines.forEach((line, i) => timers.push(window.setTimeout(() => {
      line.hidden = false;
      list.scrollTo({ top: list.scrollHeight, behavior: still.matches ? 'instant' : 'smooth' });
      if (i === lines.length - 1) { button.textContent = 'Play it again'; stop(); }
    }, step * i + 150)));
  });
  stops.push(() => { if (timers.length) { stop(); lines.forEach(line => (line.hidden = false)); } });
}

function sites(root: HTMLElement) {
  const tabs = all<HTMLButtonElement>(root, '[data-site]');
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      const key = tab.dataset.site;
      tabs.forEach(other => other.setAttribute('aria-pressed', String(other === tab)));
      all(root, '[data-shot]').forEach(shot => (shot.hidden = shot.dataset.shot !== key));
      all(root, '[data-line]').forEach(line => (line.hidden = line.dataset.line !== key));
    });
  }
}

const start: Record<string, (root: HTMLElement) => void> = { run: running, server, mac: dictation, platform: gate, phone: call, sites };
for (const thing of document.querySelectorAll<HTMLElement>('[data-thing]')) start[thing.dataset.thing!]?.(thing);
// Leaving a lamp, or the night itself, stops whatever was playing.
const halt = () => stops.forEach(stop => stop());
document.addEventListener('wren:exhibit', halt);
document.addEventListener('wren:world', halt);
