// node lab/r6/iris/tools/frames.mjs <route> <name> <w> <h> <ms,ms,...> [scrollY]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const [route, name, w, h, times, sy = '0'] = process.argv.slice(2);
const W = +w;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
const c = await b.newContext({ viewport: { width: W, height: +h }, deviceScaleFactor: 1, isMobile: W < 500, hasTouch: W < 500 });
const p = await c.newPage();
await p.goto('http://127.0.0.1:4321' + route, { waitUntil: 'domcontentloaded' });
if (+sy) await p.evaluate((y) => window.scrollTo(0, y), +sy);
let last = 0;
for (const t of times.split(',').map(Number)) {
  await p.waitForTimeout(t - last); last = t;
  await p.screenshot({ path: `lab/r6/iris/screens/${name}-${t}.png` });
}
await b.close();
