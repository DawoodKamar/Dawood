// Run a snippet against the page: node probe.mjs <WxH> '<js returning value>' [query]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const [size, code, query = ''] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await pw.chromium.launch();
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
const p = await c.newPage();
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('http://127.0.0.1:4321/lab/r8/wren/v1/' + query, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(code), null, 1));
await b.close();
