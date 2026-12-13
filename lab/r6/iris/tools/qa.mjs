import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const routes = ['/lab/r6/iris/v1/', '/lab/r6/iris/v2/', '/lab/r6/iris/v3/', '/lab/r6/iris/thoughts/', '/lab/r6/iris/thoughts/meeting-room-microphone/', '/lab/r6/iris/thanks/'];
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
for (const r of routes) {
  for (const w of [360, 390, 768, 1024, 1440, 1920]) {
    const c = await b.newContext({ viewport: { width: w, height: 860 }, isMobile: w < 500, hasTouch: w < 500 });
    const p = await c.newPage();
    const errs = [];
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
    await p.goto('http://127.0.0.1:4321' + r, { waitUntil: 'networkidle' });
    await p.waitForTimeout(800);
    const res = await p.evaluate(() => {
      const ov = document.documentElement.scrollWidth - innerWidth;
      let min = 99, minEl = '';
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) {
        const n = tw.currentNode; if (!n.textContent.trim()) continue;
        const el = n.parentElement; if (el.closest('astro-dev-toolbar, .sr, [hidden], dialog:not([open]), .cf-hp')) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect(); if (!rect.width) continue;
        const fs = parseFloat(cs.fontSize); if (fs < min) { min = fs; minEl = el.tagName + '.' + el.className + ' "' + n.textContent.trim().slice(0, 30) + '"'; }
      }
      const pBody = [...document.querySelectorAll('main p')].map((e) => parseFloat(getComputedStyle(e).fontSize));
      return { ov, min, minEl, bodyMin: Math.min(...pBody) };
    });
    console.log(r, w, 'ov', res.ov, 'min', res.min, res.minEl, 'p-min', res.bodyMin, errs.length ? 'ERR ' + errs.join(' | ') : '');
    await c.close();
  }
}
await b.close();
