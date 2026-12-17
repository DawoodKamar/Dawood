// Screenshot helper. Usage:
//   node lab/r8/wren/tools/shot.mjs <name> <WxH> [query] [--full] [--sel=css] [--click=css,...] [--wait=ms] [--reduce] [--y=px]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const [name, size, ...rest] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const flag = k => rest.find(r => r.startsWith('--' + k + '='))?.split('=').slice(1).join('=');
const has = k => rest.includes('--' + k);
const query = rest.find(r => !r.startsWith('--')) ?? '';
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, isMobile: w < 500, hasTouch: w < 500, reducedMotion: has('reduce') ? 'reduce' : 'no-preference' });
const p = await c.newPage();
const errors = [];
p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
p.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await p.goto('http://127.0.0.1:4321/lab/r8/wren/v1/' + query, { waitUntil: 'networkidle', timeout: 45000 });
await p.waitForTimeout(Number(flag('wait') ?? 2600));
for (const sel of (flag('click') ?? '').split(',').filter(Boolean)) { await p.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await p.waitForTimeout(250); await p.click(sel); await p.waitForTimeout(1500); }
if (flag('drag')) { const box = await p.locator('[data-sun]').boundingBox(); const x = box.x + box.width / 2, y = box.y + box.height / 2; await p.mouse.move(x, y); await p.mouse.down(); const d = Number(flag('drag')); for (let i = 1; i <= 12; i++) { await p.mouse.move(x, y + d * i / 12); await p.waitForTimeout(40); } await p.waitForTimeout(500); }
if (flag('sel')) { await p.locator(flag('sel')).first().scrollIntoViewIfNeeded(); await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), flag('sel')); await p.waitForTimeout(900); }
if (flag('y')) { await p.evaluate(y => window.scrollTo(0, y), Number(flag('y'))); await p.waitForTimeout(700); }
if (has('full')) {
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) { await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(180); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
}
await p.screenshot({ path: new URL('../screens/' + name + '.png', import.meta.url).pathname, fullPage: has('full') });
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log(name, 'overflow', overflow, errors.length ? 'ERRORS ' + errors.join(' | ') : 'no errors');
await b.close();
