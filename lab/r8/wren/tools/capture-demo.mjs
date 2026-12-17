// Explore the public Demo Center and one guided demo, slowly, and save what a visitor sees.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const out = new URL('../raw/demo/', import.meta.url).pathname;
const b = await pw.chromium.launch();
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
await c.addInitScript(() => { const s = document.createElement('style'); s.textContent = '#hs-eu-cookie-confirmation,#hs-banner-parent,[id^="hs-web-interactives"],#hubspot-messages-iframe-container{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.append(s)); });
const p = await c.newPage();
const texts = async () => (await Promise.all(p.frames().map(f => f.evaluate(() => [...document.querySelectorAll('button, a[role=button], [role=dialog] *')].filter(e => e.offsetParent && e.children.length === 0).map(e => e.tagName + ':' + e.textContent.trim().slice(0, 80)).filter(t => t.length > 8).slice(0, 60)).catch(() => [])))).flat();
const log = {};
const target = process.argv[2] ?? 'https://www.squirro.com/demo-center';
const name = process.argv[3] ?? 'center';
const r = await p.goto(target, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => ({ status: () => 'ERR ' + e.message }));
console.log('status', r.status());
await p.waitForTimeout(3500);
await p.screenshot({ path: out + name + '-0.png' });
log.first = await texts();
log.h = await p.evaluate(() => document.documentElement.scrollHeight);
log.heads = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map(h => h.tagName + ' ' + h.textContent.trim().slice(0, 90)).slice(0, 60));
const steps = (process.argv[4] ?? '').split('|').filter(Boolean);
let i = 1;
for (const step of steps) {
  try {
    if (step.startsWith('y:')) await p.evaluate(y => window.scrollTo(0, y), Number(step.slice(2)));
    else {
      let done = false;
      for (const f of p.frames()) {
        const l = f.getByText(step, { exact: false }).first();
        if (await l.count().catch(() => 0)) { await l.click({ timeout: 8000 }); done = true; break; }
      }
      if (!done) throw new Error('not found in any frame: ' + step);
    }
    await p.waitForTimeout(2200);
    await p.screenshot({ path: out + name + '-' + i + '.png' });
    log['after ' + step] = await texts();
  } catch (e) { log['fail ' + step] = e.message.slice(0, 200); }
  i++;
}
fs.writeFileSync(out + name + '.json', JSON.stringify(log, null, 1));
console.log(JSON.stringify(log, null, 1).slice(0, 6000));
await b.close();
