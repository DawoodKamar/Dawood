import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const out = new URL('../raw/demo/', import.meta.url).pathname;
const b = await pw.chromium.launch();
for (const [name, width, height, dsf] of [['desk', 1280, 800, 1.5], ['phone', 390, 720, 2]]) {
  const phone = width < 500;
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dsf, isMobile: phone, hasTouch: phone,
    userAgent: phone ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
  await c.addInitScript(() => { const s = document.createElement('style'); s.textContent = '#hs-eu-cookie-confirmation,#hs-banner-parent,[id^="hs-web-interactives"],#hubspot-messages-iframe-container{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.append(s)); });
  const p = await c.newPage();
  const r = await p.goto('https://www.squirro.com/demo-center', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3500);
  const rects = [];
  for (const f of p.frames()) {
    const got = await f.evaluate(() => [...document.querySelectorAll('h3')].filter(h => h.textContent.includes('for any team')).map(h => { const c = h.closest('a,article,li,button,div[class*=card]') ?? h.parentElement; const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })).catch(() => []);
    if (got.length) rects.push({ frame: f.url(), got, off: await f.frameElement().then(e => e.boundingBox()).catch(() => null) });
  }
  console.log(name, r.status(), JSON.stringify(rects));
  if (phone) { await p.mouse.wheel(0, 0); }
  await p.screenshot({ path: `${out}${name}-center.png` });
  await c.close();
  await new Promise(r => setTimeout(r, 3000));
}
await b.close();
