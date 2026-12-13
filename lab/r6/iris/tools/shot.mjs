// node lab/r6/iris/tools/shot.mjs <route> <name> [w h] [full] [waitMs] [reduced]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const [route, name, w = '390', h = '844', full = '', wait = '2500', reduced = ''] = process.argv.slice(2);
const W = +w, H = +h;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: W < 500 ? 2 : 1, isMobile: W < 500, hasTouch: W < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
const p = await c.newPage();
const errs = [];
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto('http://127.0.0.1:4321' + route, { waitUntil: 'networkidle' });
await p.waitForTimeout(+wait);
if (full) {
  const Ht = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Ht; y += 500) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(200); }
  await p.waitForTimeout(1200);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
}
const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await p.screenshot({ path: `lab/r6/iris/screens/${name}.png`, fullPage: !!full });
console.log(name, 'overflow', ov, errs.length ? errs.join('\n') : 'no console errors');
await b.close();
