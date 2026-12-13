// Screenshot every version in src/lab/versions.ts (or only the ids given) into public/lab/versions/shots/.
// Usage: node lab/tools/version-shots.mjs [base-url] [id ...]   (default base http://127.0.0.1:4321)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const sharp = require('/home/devood/code/Dawood/node_modules/sharp');
const src = fs.readFileSync(new URL('../../src/lab/versions.ts', import.meta.url), 'utf8');
const all = [...src.matchAll(/id: '([^']+)'[^\n]*route: '([^']+)'/g)].map(m => ({ id: m[1], route: m[2] }));
const [base = 'http://127.0.0.1:4321', ...ids] = process.argv.slice(2);
const list = ids.length ? all.filter(v => ids.includes(v.id)) : all;
const out = new URL('../../public/lab/versions/shots/', import.meta.url).pathname;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
for (const v of list) {
  for (const [w, h, full] of [[390, 844, false], [390, 844, true], [1440, 900, false]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
    const p = await c.newPage();
    try {
      await p.goto(base + v.route, { waitUntil: 'networkidle', timeout: 45000 });
      await p.waitForTimeout(3000);
      if (full) {
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < H; y += 600) { await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(250); }
        await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
      }
      const buf = await p.screenshot({ fullPage: full });
      const name = `${v.id}-${w}${full ? '-full' : ''}.webp`;
      let img = sharp(buf, { limitInputPixels: false });
      if (full) img = img.resize({ width: 390 }).extract ? img : img;
      await img.webp({ quality: 72 }).toFile(out + name);
      console.log('ok', name);
    } catch (e) { console.log('FAIL', v.id, w, full, e.message.split('\n')[0]); }
    await c.close();
  }
}
await b.close();
