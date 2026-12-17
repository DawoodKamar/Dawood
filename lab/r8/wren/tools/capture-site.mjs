// Capture the first screen of every URL in squirro.com's public sitemap.
// Usage: node lab/r8/wren/tools/capture-site.mjs   (writes lab/r8/wren/raw/pages/*.jpg + index.json)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const dir = new URL('../raw/', import.meta.url).pathname;
fs.mkdirSync(dir + 'pages', { recursive: true });
const xml = fs.readFileSync(dir + 'sitemap.xml', 'utf8');
const urls = [...new Set([...xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)].map(m => m[1]))].sort();
const indexFile = dir + 'index.json';
const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : {};
const hide = `#hs-eu-cookie-confirmation,#hs-banner-parent,#hubspot-messages-iframe-container,[id*="cookie-banner"],.cky-consent-container,.leadinModal{display:none!important;visibility:hidden!important}`;
const browser = await pw.chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 0.5 });
await context.addInitScript(css => {
  const add = () => { const s = document.createElement('style'); s.textContent = css; document.documentElement.appendChild(s); };
  if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add);
}, hide);
let next = 0, done = 0;
async function worker() {
  const page = await context.newPage();
  while (next < urls.length) {
    const i = next++;
    const url = urls[i];
    const file = String(i).padStart(3, '0') + '.jpg';
    if (index[url]?.ok && fs.existsSync(dir + 'pages/' + file)) { done++; continue; }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForLoadState('load', { timeout: 9000 }).catch(() => {});
        await page.waitForTimeout(1400);
        const title = await page.title();
        await page.screenshot({ path: dir + 'pages/' + file, type: 'jpeg', quality: 82 });
        index[url] = { i, file, title, status: res?.status() ?? 0, ok: true };
        break;
      } catch (e) {
        index[url] = { i, file, ok: false, error: String(e.message).split('\n')[0] };
      }
    }
    done++;
    if (done % 20 === 0) { console.log(done + '/' + urls.length); fs.writeFileSync(indexFile, JSON.stringify(index, null, 1)); }
  }
  await page.close();
}
await Promise.all(Array.from({ length: 5 }, worker));
fs.writeFileSync(indexFile, JSON.stringify(index, null, 1));
console.log('done', Object.values(index).filter(v => v.ok).length, 'ok of', urls.length);
await browser.close();
