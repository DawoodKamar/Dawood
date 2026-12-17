// Walk a real guided demo step by step and save each step as a visitor sees it.
// Usage: node capture-tour.mjs <url> <name> <WxH> <dsf> <steps>
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const out = new URL('../raw/demo/', import.meta.url).pathname;
const [url, name, size = '1280x800', dsf = '1.5', count = '10'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const phone = width < 500;
const b = await pw.chromium.launch();
const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: Number(dsf), isMobile: phone, hasTouch: phone,
  userAgent: phone ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
await c.addInitScript(() => { const s = document.createElement('style'); s.textContent = '#hs-eu-cookie-confirmation,#hs-banner-parent,[id^="hs-web-interactives"],#hubspot-messages-iframe-container{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.append(s)); });
const p = await c.newPage();
const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
console.log('status', r.status());
await p.waitForTimeout(3500);
const frame = () => p.frames().find(f => f !== p.mainFrame() && f.url().startsWith('http')) ?? p.mainFrame();
console.log('frames', p.frames().map(f => f.url()));
const coach = async () => frame().evaluate(() => {
  const step = [...document.querySelectorAll('p')].find(e => /Chapter \d+ of \d+/.test(e.textContent));
  if (!step) return null;
  let box = step; for (let i = 0; i < 8 && box.parentElement; i++) { box = box.parentElement; if ([...box.querySelectorAll('button')].some(b => /^(Next|Finish|Done|Back)/.test(b.textContent.trim()))) break; }
  if (![...box.querySelectorAll('button')].some(b => /^(Next|Finish|Done)/.test(b.textContent.trim()))) return null;
  const r = box.getBoundingClientRect();
  return { ps: [...box.querySelectorAll('p')].map(e => e.textContent.trim()), buttons: [...box.querySelectorAll('button')].map(e => e.textContent.trim()), rect: [r.x, r.y, r.width, r.height].map(Math.round) };
});
const log = [];
await p.screenshot({ path: `${out}${name}-intro.png` });
await frame().getByRole('button', { name: 'Start the tour' }).click();
await p.waitForTimeout(2500);
for (let i = 1; i <= Number(count); i++) {
  let info = null;
  for (let t = 0; t < 40 && !info; t++) { info = await coach(); if (!info) await p.waitForTimeout(700); }
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}${name}-${String(i).padStart(2, '0')}.png` });
  log.push({ i, ...info });
  console.log(i, JSON.stringify(info));
  const next = frame().getByRole('button', { name: /^(Next|Finish|Done)/ }).last();
  if (!(await next.count())) break;
  await next.click({ timeout: 8000 }).catch(e => console.log('click failed', e.message.slice(0, 120)));
  await p.waitForTimeout(1500);
}
fs.writeFileSync(`${out}${name}.json`, JSON.stringify(log, null, 1));
await b.close();
