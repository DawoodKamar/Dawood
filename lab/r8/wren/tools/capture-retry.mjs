// Second, slow pass: re-capture pages the first pass got rate-limited on (HTTP 429).
// One page at a time with a pause; backs off when the site says slow down.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const dir = new URL('../raw/', import.meta.url).pathname;
const indexFile = dir + 'index.json';
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
const todo = Object.entries(index).filter(([, v]) => v.status !== 200 || /just a moment/i.test(v.title ?? ''));
console.log('to redo', todo.length);
const hide = `#hs-eu-cookie-confirmation,#hs-banner-parent,#hubspot-messages-iframe-container,[id*="cookie-banner"],.cky-consent-container,.leadinModal{display:none!important;visibility:hidden!important}`;
const browser = await pw.chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 0.5 });
await context.addInitScript(css => {
  const add = () => { const s = document.createElement('style'); s.textContent = css; document.documentElement.appendChild(s); };
  if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add);
}, hide);
const page = await context.newPage();
const sleep = ms => new Promise(r => setTimeout(r, ms));
let limited = 0, done = 0, pause = 2500;
for (const [url, v] of todo) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const status = res?.status() ?? 0;
      if (status === 429 || status === 403) {
        limited++; pause = Math.min(8000, pause + 1000);
        console.log('limited', status, url, 'backing off', 45 * (attempt + 1), 's');
        await sleep(45000 * (attempt + 1));
        continue;
      }
      await page.waitForLoadState('load', { timeout: 9000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const title = await page.title();
      await page.screenshot({ path: dir + 'pages/' + v.file, type: 'jpeg', quality: 82 });
      index[url] = { ...v, title, status, ok: true };
      break;
    } catch (e) { console.log('err', url, String(e.message).split('\n')[0]); await sleep(5000); }
  }
  done++;
  if (done % 10 === 0) { console.log(done + '/' + todo.length, 'limited', limited, 'pause', pause); fs.writeFileSync(indexFile, JSON.stringify(index, null, 1)); }
  await sleep(pause);
}
fs.writeFileSync(indexFile, JSON.stringify(index, null, 1));
console.log('done; still bad:', Object.values(index).filter(v => v.status !== 200).length);
await browser.close();
