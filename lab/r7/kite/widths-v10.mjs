// Run against the existing dev server with node lab/r7/kite/widths-v10.mjs.
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const cli = realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8' }).trim());
const { chromium } = createRequire(cli)('playwright-core');
const base = (process.argv[2] || 'http://127.0.0.1:4321') + '/lab/r7/kite/';
const browser = await chromium.launch();
const problems = new Set();
const check = (ok, message) => { if (!ok) problems.add(message) };
let pages = 0;
let layouts = 0;
const widths = [360, 720, 721, 719, 896, 897, 365, 385, 414, 576, 577, 600, 601, 639, 641, 703, 767, 769, 799, 800, 801, 879, 880, 881, 375, 390, 412, 430, 480, 560, 640, 671, 672, 673, 704, 705, 768, 820, 864, 865, 960, 1024, 1194, 1280, 1366, 1440, 1536, 1728, 1920];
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
        if (el.closest('[inert]') || !r.width || !r.height || el.matches('.visually-hidden, .skip-link, .mirror *, .photo, script, style, astro-dev-toolbar')) continue;
        const css = getComputedStyle(el);
        if (css.visibility !== 'visible' || ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
        const size = parseFloat(css.fontSize);
        if (parseFloat(css.letterSpacing) / size < -.0101) list.push('tracking ' + (css.letterSpacing) + ' ' + el.tagName + ' ' + el.textContent.trim().slice(0,20));
        if (r.left < -1 || r.right > innerWidth + 1) list.push('clipped ' + el.tagName + ' ' + el.textContent.slice(0, 18));
        const min = innerWidth <= 500 && el.matches('p:not(.meta), .prose *, li:not(.posts li), input, textarea, label') ? 16 : 13;
        if (parseFloat(css.fontSize) < min) list.push('small type ' + el.outerHTML.slice(0, 60));
      }
      for (const el of document.querySelectorAll('button:not(:disabled), summary, input[type=range], a[href]')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || el.matches('.skip-link, [hidden]') || getComputedStyle(el).visibility !== 'visible') continue;
        // Inline links in continuous prose have their own spacing check.
        if (el.matches('a') && getComputedStyle(el).display==='inline' && el.closest('p,figcaption,.prose')) continue;
        if (r.width < 43.9 || r.height < 43.9) list.push('target ' + el.tagName+' '+el.className+' '+el.textContent.trim().slice(0,14)+' '+Math.round(r.width)+'x'+Math.round(r.height));
      }
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(a.hash.slice(1))) list.push('anchor ' + a.hash);
      }
      for(const group of document.querySelectorAll('[data-noted]')){
        const [a,b]=[...group.querySelectorAll('[data-pencil]')].map(el=>el.getBoundingClientRect());
        if(a&&b&&Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top))
          list.push('overlapping pen buttons ' + group.querySelector('button').getAttribute('aria-controls'));
      }
      for(const arrow of document.querySelectorAll('.stat .arrow')){
        const a=arrow.getBoundingClientRect();
        const b=arrow.parentElement.nextElementSibling.querySelector('dd').getBoundingClientRect();
        if(a.width&&a.right>b.left-2)list.push('result arrow too close to '+arrow.parentElement.nextElementSibling.querySelector('dd').innerText+' ('+Math.round(b.left-a.right)+'px)');
      }
      return list;
    });
    for (const issue of issues) problems.add(pageName + ' ' + width + ' ' + issue);
    layouts++;
  }
}
try {
  for (const edition of ['v10']) {
    const root = base + edition + '/';
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.setDefaultTimeout(6500);
    if(process.env.KITE_NO_HMR) await p.routeWebSocket('**/*',()=>{});
    p.on('pageerror', err => problems.add(edition + ' ' + err.message));
    p.on('console', msg => { if (msg.type() === 'error') problems.add(edition + ' ' + msg.text()) });
    p.on('response', r => { if (r.status() >= 400) problems.add(edition + ' ' + r.status() + ' ' + r.url()) });
    async function visit(url) {
      const res = await p.goto(url);
      check(res.status() === 200, url + ' HTTP ' + res.status());
      await p.evaluate(() => document.fonts.ready);
      check(await p.evaluate(() => [...document.querySelectorAll('h1')].filter(h=>h.getClientRects().length&&!h.closest('[inert]')).length === 1), 'heading ' + url);
      pages++;
    }
    await visit(root);
    check(await p.locator('a[href="/lab/r7/kite/v10/cv/"]').count() > 0, edition + ' CV');
    check(await p.locator('.posts .draft').count() === 1, edition + ' draft labels');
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
    await inspectLayout(p, edition, widths);
    await p.evaluate(()=>{document.querySelectorAll('[data-ink-note] button').forEach(el=>el.click())});
    await inspectLayout(p,edition+' expanded',[360,390,640,768,1440,1920]);
    await p.locator('[data-pencil]').first().click();
    await p.locator('[data-forward]').click();
    await inspectLayout(p,edition+' notes and replay',[360,375,390,640,768,801,821,900,1024,1120,1440,1920]);
    const switcher = '[data-switch]';
    await p.locator(switcher).first().click();
    await p.waitForSelector('html[data-world=night]');
    check(await p.locator('#projects').isVisible(),edition+' night');
    await inspectLayout(p,edition+' night',widths);
    for(const key of (['run','server','mac','platform','trucks','sites'])) {
      const selector=('[data-light=')+key+']';
      await p.locator(selector).click();
      await inspectLayout(p,edition+' '+key,[360,390,560,768,801,880,1024,1440,1920]);
    }
    // Tall and wide screens stress opposite ends of the same gallery. Verify
    // both the sign-off and the visit link, including the short laptop band.
    for (const [width,height] of [[360,640],[375,667],[390,664],[390,735],[390,844],[430,932],[600,734],[720,760],
      [721,700],[721,794],[768,1024],[812,768],[867,780],[887,785],[896,796],[897,795],[1024,768],[1072,804],
      [1280,720],[1366,768],[1440,790],[1536,800],[1920,800],[1920,880],[1920,881],[1920,900],[1680,1050],[1920,1080]]) {
      await p.setViewportSize({width,height});
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      const issues=await p.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect();
        const errors=[];
        for (const btn of document.querySelectorAll('[data-light]')) {
          btn.click();
          const card='.projection article:not([hidden]) ';
          const column=box(card+'.copy');
          const signature=box('.gallery .closing');
          const url=document.querySelector(card+'[data-site-image]:not([hidden]) a span');
          const msg=btn.dataset.light;
          if (signature.top-column.bottom<6) errors.push(msg+' text runs into sign-off');
          if (url) {
            const r=url.getBoundingClientRect();
            if (!url.closest('a').contains(document.elementFromPoint(r.left+r.width*.5,r.y+r.height*.5))) errors.push(msg+' blocked Visit link');
          }
          if (innerWidth<=720) {
            const art=document.querySelectorAll(card+'.artifact :is(img,button,svg,.samples a,figcaption,.beacons,p,.message)');
            for(const el of art) {
              const r=el.getBoundingClientRect();
              if (r.width&&r.height&&(r.top<column.bottom||r.bottom>signature.top))errors.push(msg+' artifact overlaps text');
            }
          }
          if(msg==='trucks'){
            const action=document.querySelector('[data-dispatch]'),trip=action.getBoundingClientRect();
            const road=box('.road-picture');
            if(road.height<70||road.width<250)errors.push('truck drawing squeezed '+road.width+' / '+road.height);
            if(trip.width<44||trip.height<44||!action.contains(document.elementFromPoint(trip.x+trip.width/2,trip.y+trip.height/2)))errors.push('van button');
            action.click();
            if(document.querySelector('[data-road]').dataset.stage!=='arrived')errors.push('no instant arrival');
            if(box('[data-road-status]').right>box('[data-dispatch]').left)errors.push('van text overlap');
            action.click();
          }
          const expand=document.querySelector(card+'[data-open]');
          if(expand){
            expand.click();
            const art=document.querySelectorAll(card+'.sample :is(button,li,p,img,.weeks, [data-stream],.controls,.translation,.tag)');
            for(const el of art){
              const r=el.getBoundingClientRect();
              if(!r.width || !r.height)continue;
              if((innerWidth<=720&&r.top<column.bottom-.5)||r.bottom>signature.top+.5||r.top<box('.nocturne .kite-nav').bottom-.5)errors.push(msg+' expanded overlaps '+el.outerHTML.slice(0,50));
              if(el.tagName==='BUTTON'&&(r.width<43.9||r.height<43.9||!el.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5))))errors.push(msg+' expanded hit '+el.innerText+' '+r.width+'x'+r.height);
            }
            document.querySelector(card+'[data-return]').click();
          }
          if (signature.bottom>box('.lights').top) errors.push(msg+' lights overlap signature');
          for (const light of document.querySelectorAll('[data-light]')) {
            const r=light.lastElementChild.getBoundingClientRect();
            if(r.left<0 || r.right>innerWidth || r.bottom>innerHeight || !light.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) errors.push('covered '+light.innerText);
          }
          if (box('[data-switch]').bottom>innerHeight+.5) errors.push(msg+' clipped return');
        }
        return errors;
      });
      for(const issue of issues) problems.add(edition+' '+width+'×'+height+' '+issue);
      layouts+=10;
    }
    await visit(root+'cv/');
    await inspectLayout(p,edition+' cv',[360,375,390,510,720,960,1440,1920]);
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
console.log(JSON.stringify({pages, layouts, problems:[...problems]},null,2));
if (problems.size) process.exitCode = 1;


