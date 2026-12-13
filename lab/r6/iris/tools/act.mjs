// node lab/r6/iris/tools/act.mjs <route> <name> <w> <h> <steps.json>
// steps: [["tap", selector] | ["click", selector] | ["key", key] | ["scroll", y] | ["wait", ms] | ["shot"] | ["eval", js] | ["move", x, y] ]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const [route, name, w, h, stepsJson, reduced] = process.argv.slice(2);
const W = +w;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
const c = await b.newContext({ viewport: { width: W, height: +h }, deviceScaleFactor: 1, isMobile: W < 500, hasTouch: W < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
const p = await c.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto('http://127.0.0.1:4321' + route, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
let i = 0;
for (const [op, a, b2] of JSON.parse(stepsJson)) {
  if (op === 'tap') await p.tap(a);
  else if (op === 'click') await p.click(a);
  else if (op === 'key') await p.keyboard.press(a);
  else if (op === 'scroll') await p.evaluate((y) => window.scrollTo(0, y), a);
  else if (op === 'wait') await p.waitForTimeout(a);
  else if (op === 'move') await p.mouse.move(a, b2, { steps: 8 });
  else if (op === 'eval') console.log('eval:', JSON.stringify(await p.evaluate(a)));
  else if (op === 'shot') await p.screenshot({ path: `lab/r6/iris/screens/${name}-${i++}.png` });
}
console.log(name, errs.length ? errs.join('\n') : 'no console errors');
await b.close();
