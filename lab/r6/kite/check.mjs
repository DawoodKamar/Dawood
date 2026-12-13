// Run against the existing dev server with node lab/r6/kite/check.mjs.
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const cli = realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8' }).trim());
const { chromium } = createRequire(cli)('playwright-core');
const base = (process.argv[2] || 'http://127.0.0.1:4321') + '/lab/r6/kite/';
const browser = await chromium.launch();
const problems = new Set();
const check = (ok, message) => { if (!ok) problems.add(message) };
let pages = 0;
let layouts = 0;
const widths = [360, 375, 390, 412, 430, 480, 560, 640, 671, 672, 673, 704, 705, 768, 820, 864, 865, 960, 1024, 1194, 1280, 1366, 1440, 1536, 1728, 1920];
async function inspectLayout(p, pageName, sizes) {
  for (const width of sizes) {
    const height = width <= 600 ? 844 : width >= 1440 ? 900 : 768;
    await p.setViewportSize({ width, height });
    const issues = await p.evaluate(async () => {
      await document.fonts.ready;
      const list = [];
      if (document.documentElement.scrollWidth > innerWidth) list.push('overflow by ' + (document.documentElement.scrollWidth - innerWidth));
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || el.matches('.visually-hidden, .skip-link, .mirror *, .photo, script, style, astro-dev-toolbar')) continue;
        const css = getComputedStyle(el);
        if (css.visibility !== 'visible' || ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
        if (r.left < -1 || r.right > innerWidth + 1) list.push('clipped ' + el.tagName + ' ' + el.textContent.slice(0, 18));
        const min = innerWidth <= 500 && el.matches('p:not(.meta), .prose *, li:not(.posts li), input, textarea, label') ? 16 : 13;
        if (parseFloat(css.fontSize) < min) list.push('small type ' + el.outerHTML.slice(0, 60));
      }
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(a.hash.slice(1))) list.push('anchor ' + a.hash);
      }
      return list;
    });
    for (const issue of issues) problems.add(pageName + ' ' + width + ' ' + issue);
    layouts++;
  }
}
try {
  for (const edition of ['v1', 'v2', 'v2/ar', 'v2/fr', 'v3']) {
    const root = base + edition + '/';
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.setDefaultTimeout(6500);
    p.on('pageerror', err => problems.add(edition + ' ' + err.message));
    p.on('console', msg => { if (msg.type() === 'error') problems.add(edition + ' ' + msg.text()) });
    p.on('response', r => { if (r.status() >= 400) problems.add(edition + ' ' + r.status() + ' ' + r.url()) });
    async function visit(url) {
      const res = await p.goto(url);
      check(res.status() === 200, url + ' HTTP ' + res.status());
      await p.evaluate(() => document.fonts.ready);
      check(await p.evaluate(() => document.querySelectorAll('h1').length === 1), 'heading ' + url);
      pages++;
    }
    await visit(root);
    check(await p.locator('a[href="/lab/r3/cv/"]').count() > 0, edition + ' CV');
    check(await p.locator('.posts .draft').count() === 2, edition + ' draft labels');
    check(await p.locator('main').innerText().then(s => s.includes('Website & Product-Led Growth Lead at Squirro')), edition + ' role');
    const links = await p.locator('.posts a').evaluateAll(a => a.map(x => x.href));
    const form = await p.locator('form').evaluate(f => [f.getAttribute('name'), f.method, f.action, f.getAttribute('data-netlify'), f.getAttribute('netlify-honeypot'), f.elements['form-name'].value, ...Array.from(f.elements).map(el => el.name).filter(Boolean)]);
    check(form.join('|') === ['contact','post',root+'thanks/','true','bot-field','contact','form-name','bot-field','name','email','message'].join('|'), edition + ' form contract ' + form);
    check(!await p.locator('form').evaluate(f=>f.checkValidity()), edition + ' empty form');
    await p.locator('input[name=name]').fill('Test');
    await p.locator('input[name=email]').fill('bad-email');
    await p.locator('textarea[name=message]').fill('Checking the form locally');
    check(!await p.locator('form').evaluate(f=>f.checkValidity()), edition + ' email validation');
    await p.locator('input[name=email]').fill('test@example.org');
    check(await p.locator('form').evaluate(f=>f.checkValidity()), edition + ' valid form');
    if (edition === 'v1') {
      await p.locator('summary').focus();
      await p.keyboard.press('Enter');
      check(await p.locator('details').evaluate(d => d.open), edition + ' keyboard disclosure');
    }
    await inspectLayout(p, edition, widths);
    if (edition === 'v3' && await p.locator('[data-light]').count()) {
      await p.locator('[data-light]').click();
      check(await p.locator('[data-night]').isVisible(), 'night content');
      await inspectLayout(p, edition + ' night', widths);
    }
    await visit(root+'thanks/');
    await inspectLayout(p, edition+' thanks', [360, 390, 768, 1440]);
    await visit(root+'thoughts/');
    check(await p.locator('.posts .draft').count() === links.length, edition + ' archive');
    await inspectLayout(p, edition+' archive', [360, 390, 768, 1440]);
    for (const url of links) {
      await visit(url);
      const article = await p.locator('article').innerText();
      check(article.includes('Draft') && article.length > 1000, 'draft ' + url);
      check(!/\[PLACEHOLDER|\[recording|\[screenshot/.test(article), 'editorial placeholder ' + url);
      for (const local of await p.locator('article a').evaluateAll(anchors => anchors.map(a => a.href))) {
        check(links.includes(local), url + ' article link ' + local);
      }
      await inspectLayout(p, url, [360, 390, 768, 1440]);
    }
    await ctx.close();
    console.log(edition, 'checked');
  }
} finally {
  await browser.close();
}
console.log({ pages, layouts, problems: [...problems] });
if (problems.size) process.exitCode = 1;
