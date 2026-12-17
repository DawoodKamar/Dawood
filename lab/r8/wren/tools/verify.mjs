// The checks behind "done": widths, short phones, every control by touch and
// keyboard, reduced motion, no JavaScript, and the copy rules.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pw = require('/home/devood/.nvm/versions/node/v24.20.0/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const URL0 = 'http://127.0.0.1:4321/lab/r8/wren/v1/';
const only = process.argv[2];
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
let failed = 0;
const ok = (name, pass, detail = '') => { if (!pass) failed++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const open = async (w, h, { query = '', reduce = false, js = true, touch = w < 500 } = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch, reducedMotion: reduce ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  const p = await c.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await p.goto(URL0 + query, { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1800);
  return { c, p, errors };
};
const sweep = async p => { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), y); await p.waitForTimeout(60); } await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); };
const into = (p, sel) => p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel).then(() => p.waitForTimeout(200));
const press = async (p, sel, touch) => { await into(p, sel); if (touch) await p.tap(sel); else await p.click(sel); await p.waitForTimeout(350); };

if (!only || only === 'widths') {
  for (const w of [360, 375, 390, 768, 1024, 1440, 1920]) for (const query of ['', '?view=night']) {
    const { c, p, errors } = await open(w, w < 500 ? 740 : 900, { query });
    await sweep(p);
    const r = await p.evaluate(() => {
      const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const small = []; const body = [];
      for (const el of document.querySelectorAll('main *, footer *')) {
        if (!el.checkVisibility?.() || !el.childNodes.length) continue;
        const text = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
        if (!text) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 13) small.push(size + ' ' + text.slice(0, 30));
        if (innerWidth < 500 && size < 16 && el.matches('p:not(.small):not(.note) , li') && text.length > 60) body.push(size + ' ' + el.className + ' ' + text.slice(0, 30));
      }
      return { over, small: [...new Set(small)].slice(0, 6), body: [...new Set(body)].slice(0, 6) };
    });
    ok(`width ${w} ${query || 'day'}`, r.over <= 0 && !errors.length && !r.small.length && !r.body.length, JSON.stringify({ ...r, errors: errors.slice(0, 2) }));
    await c.close();
  }
}

if (!only || only === 'short') {
  for (const [w, h] of [[390, 664], [375, 667], [360, 640], [390, 844], [1440, 900], [1280, 720]]) {
    for (const query of ['', '?view=night', '?project=phone', '?project=sites', '?project=mac']) {
      const { c, p } = await open(w, h, { query });
      const r = await p.evaluate(() => {
        const box = s => { const e = [...document.querySelectorAll(s)].find(e => e.checkVisibility()); return e ? e.getBoundingClientRect() : null; };
        const night = document.documentElement.dataset.world === 'night';
        const edges = box('.edges'); const out = {};
        out.edges = edges ? Math.round(edges.bottom) : null;
        if (night) {
          const thing = box('[data-exhibit]:not([hidden]) .artifact'), copy = box('[data-exhibit]:not([hidden]) .copy'), lights = box('.lights'), nav = box('.nocturne .wren-nav');
          out.thingBottom = Math.round(thing?.bottom ?? 0); out.lightsTop = Math.round(lights?.top ?? 0); out.copyTop = Math.round(copy?.top ?? 0); out.navBottom = Math.round(nav?.bottom ?? 0);
          out.fits = thing && lights ? thing.bottom <= lights.top + 2 && copy.top >= nav.bottom - 2 : false;
        } else {
          const role = box('.paper .role, .paper [class*=role]') ?? box('.paper p'); const face = box('.paper img');
          out.face = face ? [Math.round(face.top), Math.round(face.bottom)] : null;
          out.fits = edges ? edges.bottom <= innerHeight + 1 : false;
        }
        return out;
      });
      ok(`first screen ${w}x${h} ${query || 'day'}`, r.fits, JSON.stringify(r));
      await c.close();
    }
  }
}

if (!only || only === 'use') {
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const touch = w < 500;
    const { c, p, errors } = await open(w, h);
    const world = () => p.evaluate(() => document.documentElement.dataset.world);
    const T = `${touch ? 'touch' : 'mouse'}: `;
    // go-to-market sheets
    for (const n of [1, 2, 3]) {
      const d = `#market article:nth-of-type(${n})`;
      await press(p, `${d} [data-side=before]`, touch);
      const a = await p.getAttribute(d, 'data-show');
      await press(p, `${d} .sheet.before .capture`, touch);
      const bb = await p.getAttribute(d, 'data-show');
      ok(T + `decision ${n} before/after`, a === 'before' && bb === 'after', `${a} ${bb}`);
    }
    // demo replay
    const says = [];
    for (let i = 0; i < 7; i++) { says.push(await p.textContent('[data-say]')); await press(p, i % 2 ? '[data-next]' : '[data-frame]:not([hidden])', touch); }
    ok(T + 'demo replay advances and loops', new Set(says).size === 7 && (await p.textContent('[data-now]')) === '1', says.length + ' lines');
    await press(p, '[data-next]', touch); await press(p, '[data-back]', touch);
    ok(T + 'demo replay back', (await p.textContent('[data-now]')) === '1');
    const loaded = await p.evaluate(() => [...document.querySelectorAll('[data-frame] img')].every(i => i.complete && i.naturalWidth > 0));
    ok(T + 'demo frames loaded', loaded);
    await press(p, '[data-ship]', touch);
    ok(T + 'ship one fix', (await p.textContent('[data-shipped]')).includes('One fix shipped') && await p.evaluate(() => document.querySelector('[data-fleet]').classList.contains('shipped')));
    // wall
    await press(p, '.tiles button:nth-child(200)', touch);
    const lifted = await p.evaluate(() => { const l = document.querySelector('[data-loupe]'); const r = l.getBoundingClientRect(); return { shown: !l.hidden, inView: r.top >= -1 && r.bottom <= innerHeight + 1, where: document.querySelector('[data-where]').textContent, href: document.querySelector('.acts [data-link]').href, img: document.querySelector('[data-preview]').src.split('/').pop() }; });
    ok(T + 'wall tile lifts a page', lifted.shown && lifted.inView && lifted.href.includes('squirro.com/') && lifted.img === '199.webp', JSON.stringify(lifted));
    await press(p, '.loupe [data-next]', touch);
    ok(T + 'wall next', (await p.getAttribute('[data-preview]', 'src')).endsWith('/200.webp'));
    await press(p, '[data-filter="4"]', touch);
    const f = await p.evaluate(() => ({ out: document.querySelectorAll('.tiles .out').length, where: document.querySelector('[data-where]').textContent }));
    ok(T + 'wall filter', f.out > 300 && f.where.startsWith('Podcast'), JSON.stringify(f));
    await press(p, '.loupe [data-close]', touch);
    ok(T + 'wall close', await p.evaluate(() => document.querySelector('[data-loupe]').hidden));
    await press(p, '[data-filter="-1"]', touch);
    if (!touch) {
      await p.focus('.tiles button[tabindex="0"]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown');
      const k = await p.evaluate(() => ({ shown: !document.querySelector('[data-loupe]').hidden, focus: document.activeElement.getAttribute('aria-pressed') }));
      await p.keyboard.press('Escape');
      ok('keys: wall arrows and escape', k.shown && k.focus === 'true' && await p.evaluate(() => document.querySelector('[data-loupe]').hidden), JSON.stringify(k));
    }
    // notes
    for (const id of ['how-tests', 'how-rule', 'web-neo', 'path-trucks']) {
      await press(p, `[aria-controls=${id}]`, touch);
      ok(T + `note ${id}`, await p.evaluate(i => { const n = document.getElementById(i); const r = n.getBoundingClientRect(); return n.checkVisibility() && r.height > 10 && r.top < innerHeight && r.bottom > 0; }, id));
    }
    await press(p, '[data-notes-all]', touch);
    ok(T + 'open every note', await p.evaluate(() => [...document.querySelectorAll('#how .note')].every(n => n.checkVisibility())));
    // form
    await into(p, '#message');
    await p.fill('#message', 'Hello'); await p.fill('#name', 'A visitor'); await p.fill('#email', 'not-an-email');
    const form = await p.evaluate(() => { const f = document.querySelector('form[name=contact]'); return { valid: f.checkValidity(), action: f.getAttribute('action'), method: f.method, netlify: f.dataset.netlify, pot: f.getAttribute('netlify-honeypot'), names: [...f.elements].map(e => e.name).filter(Boolean).join(','), hiddenName: f.querySelector('[name=form-name]').value }; });
    ok(T + 'contact form contract', !form.valid && form.action === '/lab/r8/wren/v1/thanks/' && form.method === 'post' && form.netlify === 'true' && form.pot === 'bot-field' && form.names === 'form-name,bot-field,message,name,email' && form.hiddenName === 'contact', JSON.stringify(form));
    // day to night and the six exhibits
    await press(p, '[data-return-here] [data-go=night]', touch);
    await p.waitForTimeout(3200);
    ok(T + 'bottom link lowers the sun', (await world()) === 'night' && await p.evaluate(() => scrollY < 5), await world());
    // leave night again: the page returns to where the visitor left the day side
    if (touch) await p.tap('.lights button:nth-of-type(6)'); else await p.click('.lights button:nth-of-type(6)');
    await p.waitForTimeout(900);
    if (touch) await p.tap('.edges [data-switch]'); else await p.click('.edges [data-switch]');
    await p.waitForTimeout(3600);
    ok(T + 'day job switch returns to the place left', (await world()) === 'day' && await p.evaluate(() => scrollY > 2000), (await world()) + ' ' + await p.evaluate(() => scrollY));
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300);
    if (touch) await p.tap('.edges [data-switch]'); else await p.click('.edges [data-switch]');
    await p.waitForTimeout(3600);
    ok(T + 'side projects switch', (await world()) === 'night', await world());
    const lights = await p.$$eval('.lights button', els => els.map(e => e.dataset.project ?? e.dataset.light ?? e.textContent.trim()));
    for (let i = 0; i < 6; i++) {
      const sel = `.lights button:nth-of-type(${i + 1})`;
      if (touch) await p.tap(sel); else await p.click(sel);
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const e = document.querySelector('[data-exhibit]:not([hidden])'); return { key: e?.dataset.exhibit, buttons: [...e.querySelectorAll('button:not([disabled])')].filter(b => b.checkVisibility()).length, text: e.querySelector('.artifact').innerText.replace(/\s+/g, ' ') }; });
      // press every control in the exhibit and expect the artifact to change
      let changed = 0;
      const count = r.buttons;
      for (let k = 0; k < count; k++) {
        const before = await p.evaluate(() => document.querySelector('[data-exhibit]:not([hidden]) .artifact').innerHTML);
        const handle = (await p.$$('[data-exhibit]:not([hidden]) button:not([disabled])'))[k];
        if (!handle || !(await handle.isVisible())) continue;
        if (await handle.evaluate(el => el.classList.contains('key'))) {
          const box = await handle.boundingBox();
          if (touch) { await handle.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, button: 0 }); await p.waitForTimeout(1500); await handle.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true, button: 0 }); }
          else { await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(1500); await p.mouse.up(); }
        } else if (touch) await handle.tap(); else await handle.click();
        await p.waitForTimeout(r.key === 'platform' ? 2700 : 1300);
        const after = await p.evaluate(() => document.querySelector('[data-exhibit]:not([hidden]) .artifact').innerHTML);
        if (after !== before) changed++;
      }
      ok(T + `exhibit ${r.key}: every control shows something`, r.key && count > 0 && changed === (r.key === 'sites' ? count - 1 : count), `${changed}/${count}`);
    }
    ok(T + 'no console errors', !errors.length, errors.slice(0, 3).join(' | '));
    await c.close();
  }
}

if (!only || only === 'keys') {
  for (const query of ['', '?view=night']) {
    const { c, p } = await open(1440, 900, { query });
    const seen = []; let bad = [];
    for (let i = 0; i < 140; i++) {
      await p.keyboard.press('Tab');
      await p.waitForTimeout(450);
      const r = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, text: (e.getAttribute('aria-label') || e.textContent || e.name || '').trim().slice(0, 28), w: Math.round(b.width), h: Math.round(b.height), inView: b.bottom > 0 && b.top < innerHeight, outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, vis: e.checkVisibility() }; });
      if (!r) break;
      const key = r.tag + r.text;
      if (seen.includes(key) && seen.indexOf(key) < 2) break;
      seen.push(key);
      if (!r.vis || !r.w || !r.outline || !r.inView) bad.push(JSON.stringify(r));
    }
    ok(`keyboard tab order ${query || 'day'} (${seen.length} stops)`, seen.length > 25 && !bad.filter(x => !x.includes('Skip to')).length, bad.slice(0, 4).join(' '));
    // Enter on the sun switch
    await c.close();
  }
  const { c, p } = await open(1440, 900);
  await p.focus('[data-sun]'); await p.keyboard.press('Enter'); await p.waitForTimeout(3200);
  const w1 = await p.evaluate(() => document.documentElement.dataset.world);
  await p.focus('.lights button:nth-of-type(3)'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  const ex = await p.evaluate(() => document.querySelector('[data-exhibit]:not([hidden])')?.dataset.exhibit);
  await p.focus('[data-exhibit]:not([hidden]) .key'); await p.keyboard.down('Space'); await p.waitForTimeout(1500); await p.keyboard.up('Space'); await p.waitForTimeout(400);
  const typed = await p.evaluate(() => document.querySelector('[data-exhibit]:not([hidden]) .artifact').innerText.length);
  ok('keys: sun, light and hold-to-dictate', w1 === 'night' && ex === 'mac' && typed > 60, `${w1} ${ex} ${typed}`);
  await p.goBack(); await p.waitForTimeout(3000);
  await c.close();
}

if (!only || only === 'reduce') {
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const query of ['', '?view=night']) {
    const { c, p, errors } = await open(w, h, { query, reduce: true });
    await sweep(p);
    const r = await p.evaluate(() => {
      const hiddenInk = [...document.querySelectorAll('#market .sheet svg path, .outcome path, #results path, [data-frame]:not([hidden]) svg path, .letters path')].filter(e => e.checkVisibility() && getComputedStyle(e.closest('svg')).opacity !== '0').filter(e => parseFloat(getComputedStyle(e).strokeDashoffset) !== 0).length;
      const faint = [...document.querySelectorAll('main section, main h1, main h2, main h3, main p, main img, main figure')].filter(e => e.checkVisibility()).filter(e => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o < .5; }).map(e => e.tagName + '.' + e.className).slice(0, 5);
      const running = document.getAnimations().filter(a => a.playState === 'running').length;
      return { hiddenInk, faint, running, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    ok(`reduced motion ${w} ${query || 'day'}`, r.hiddenInk === 0 && !r.faint.length && r.over <= 0 && !errors.length, JSON.stringify(r));
    await p.screenshot({ path: new URL(`../screens/reduced-${w}-${query ? 'night' : 'day'}.png`, import.meta.url).pathname });
    await c.close();
  }
}

if (!only || only === 'nojs') {
  for (const w of [390, 1440]) {
    const { c, p } = await open(w, 900, { js: false });
    const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, sections: [...document.querySelectorAll('main section, main aside')].filter(e => e.checkVisibility()).map(e => e.id || e.className.split(' ')[0]), notes: [...document.querySelectorAll('.note')].every(n => n.checkVisibility()), needJs: [...document.querySelectorAll('[data-need-js]')].filter(e => e.checkVisibility()).length }));
    ok(`no JavaScript ${w}`, r.over <= 0 && r.notes && r.needJs === 0 && r.sections.includes('market') && r.sections.includes('more') && r.sections.includes('contact'), JSON.stringify(r));
    await p.screenshot({ path: new URL(`../screens/nojs-${w}.png`, import.meta.url).pathname, fullPage: true });
    await c.close();
  }
}

if (!only || only === 'copy') {
  const banned = /—|–|passionate|crafting|digital experiences|innovative|cutting-edge|seamless|leverag|elevat|journey|delve|showcase|vibrant|testament|pivotal|unlock|empower|not just|startup|devood|hand-coded|head of web|agency|co-founder|revenue|pricing|lives in zurich|60 of 60/i;
  for (const [name, path] of [['day', ''], ['night', '?view=night'], ['thanks', 'thanks/']]) {
    const { c, p } = await open(1440, 900, { query: path });
    const text = await p.evaluate(() => { const t = document.body.cloneNode(true); t.querySelectorAll('script, style').forEach(e => e.remove()); return (document.title + ' ' + document.querySelector('meta[name=description]').content + ' ' + t.textContent + ' ' + [...document.querySelectorAll('[alt],[aria-label]')].map(e => (e.getAttribute('alt') ?? '') + ' ' + (e.getAttribute('aria-label') ?? '')).join(' ')).replace(/\s+/g, ' '); });
    const hits = []; let m; const re = new RegExp(banned.source, 'gi');
    while ((m = re.exec(text))) hits.push(text.slice(Math.max(0, m.index - 30), m.index + 30));
    const title = (text.match(/Website & Product-Led Growth Lead/g) ?? []).length;
    ok(`copy rules ${name}`, !hits.length, hits.slice(0, 6).join(' || '));
    if (name === 'day') ok('exact title present', title > 0, String(title));
    await c.close();
  }
  const res = await fetch(URL0 + 'thanks/'); ok('thanks route', res.status === 200, String(res.status));
}
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
await b.close();
