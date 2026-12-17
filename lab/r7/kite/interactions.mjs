// Touch and keyboard checks. Form POSTs are intercepted and never leave Playwright.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import assert from 'node:assert/strict';
const cli = realpathSync(execFileSync('which', ['playwright-cli'], { encoding:'utf8' }).trim());
const { chromium } = createRequire(cli)('playwright-core');
const origin = process.argv[2] || 'http://127.0.0.1:4321';
const base = origin + '/lab/r7/kite/';
const browser = await chromium.launch();
const issues = new Set();
let actions = 0;
const modes = process.env.KITE_MODE ? [process.env.KITE_MODE] : ['touch','keyboard'];

async function verify(home, mode) {
  const touch = mode === 'touch';
  const name = home+' '+mode;
  const ctx = await browser.newContext({viewport:touch ? {width:390,height:844} : {width:1440,height:900},hasTouch:touch,isMobile:touch, reducedMotion:process.env.REDUCE ? 'reduce' : 'no-preference'});
  const p = await ctx.newPage();
  p.setDefaultTimeout(4900);
  if(process.env.KITE_NO_HMR) await p.routeWebSocket('**/*',()=>{});
  p.on('console',msg => {if(msg.type()==='error')issues.add(name+' error '+msg.text())});
  p.on('response',res => {if(res.status()>=400)issues.add(name+' HTTP '+res.status()+' '+res.url())});
  p.on('pageerror',err=>issues.add(name+' exception '+err.message));
  const one = selector => p.locator(selector).first();
  const focus = async selector => assert(await one(selector).evaluate(el=>el===document.activeElement),'focus '+selector);
  const use = async selector => {
    actions++;
    const el = typeof selector === 'string' ? one(selector) : selector;
    if(touch) await el.tap();
    else {
      await el.focus();
      assert(await el.evaluate(el=>el===document.activeElement), 'keyboard focus '+selector);
      await p.keyboard.press('Enter');
    }
  };
  const state = async value => p.waitForSelector('html[data-world='+value+']');
  async function archive() {
    const trigger = '.history .trigger';
    await use(trigger);
    await p.waitForSelector('dialog[open]');
    const current = await one('[data-history]').getAttribute('data-current');
    assert(+current > 0, 'unregistered history');
    const copy = await one('.history dialog').innerText();
    assert(!/\b(Opus|Astra|Fable|kite|lark|juno|studios?|Round|Blank|Free:|Simple:)\b/i.test(copy), 'internal labels in dialog');
    const slider = one('dialog input');
    const value = Number(await slider.inputValue());
    await use('[data-step="-1"]');
    assert.equal(Number(await slider.inputValue()),value-1);
    await use('[data-step="1"]');
    assert.equal(Number(await slider.inputValue()),value);
    if(touch) {
      const r = await slider.boundingBox();
      await p.touchscreen.tap(r.x+r.width*.43,r.y+r.height/2);
    } else {
      await slider.focus();
      await p.keyboard.press('Home');
      await p.keyboard.press('ArrowRight');
    }
    assert.notEqual(Number(await slider.inputValue()),value);
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('.shots img')).every(i=>i.complete && i.naturalWidth>0));
    if(touch) await use('dialog .close');
    else await p.keyboard.press('Escape');
    await p.waitForSelector('dialog[open]',{state:'hidden'});
    await focus(trigger);
  }
  async function signature() {
    const title = one('[data-signature] .visually-hidden');
    const expected = home.endsWith('/ar') ? 'داوود قمر' : 'Dawood Kamar';
    assert.equal(await title.innerText(),expected);
    await use('[data-signature] button');
    assert.equal(await title.innerText(),expected==='Dawood Kamar'?'داوود قمر':'Dawood Kamar');
    if(!process.env.REDUCE) {
      const dots = await p.evaluate(()=>[...document.querySelectorAll('[data-script]:not([hidden]) path')].filter(path=>parseFloat(path.style.getPropertyValue('--wait'))>500 && parseFloat(getComputedStyle(path).opacity)!==0).length);
      assert.equal(dots,0,'delayed strokes left dots');
    }
    await use('[data-signature] button');
    assert.equal(await title.innerText(),expected);
  }
  async function scale() {
    const choices=p.locator('[data-scale] button');
    for (const i of [1,2,0]) {
      await use(choices.nth(i));
      await p.waitForSelector('[data-scale] canvas[data-marks="'+[590,220,19][i]+'"]');
      assert.equal(await choices.nth(i).getAttribute('aria-pressed'),'true');
      assert.equal(await p.locator('[data-scale] p:visible').count(),1);
    }
  }
  async function details(selector) {
    for (const summary of await p.locator(selector).all()) {
      const before=await summary.evaluate(el=>el.parentElement.open);
      await use(summary);
      assert.equal(await summary.evaluate(el=>el.parentElement.open),!before);
      await use(summary);
      assert.equal(await summary.evaluate(el=>el.parentElement.open),before);
    }
  }
  async function experiment(key) {
    if(key==='agents'||key==='phone') {
      const total=key==='agents'?4:3;
      for(let i=1;i<=total;i++) {
        await use('[data-sequence]:visible button');
        const number=await one('[data-sequence]:visible .step p:visible span').innerText();
        assert.equal(number,(i%total+1)+' / '+total);
      }
    }
    if(key==='apps') {
      await use('[data-dictation] button');
      assert(await one('[data-dictation] .sample span:last-child').isVisible(),'Mac key');
      await use('[data-dictation] button');
    }
    if(key==='sites') {
      for(const i of [1,2,0]) {
        await use(p.locator('.web-pick button').nth(i));
        const item=p.locator('.web figure:visible img');
        await item.scrollIntoViewIfNeeded();
        await item.evaluate(i=>i.decode());
        assert.equal(await item.getAttribute('alt'),['Musubi','Sky Group','SCG'][i]);
      }
    }
  }
  async function projects() {
    for(const key of ['agents','phone','apps','sites','platform']) {
      await use('[data-project='+key+']');
      assert(await one('[data-story='+key+']').isVisible(),key+' not displayed');
      assert.equal(await p.locator('[data-story]:visible').count(),1,'visible projects');
      assert.equal(new URL(p.url()).searchParams.get('project'),key,'deep link');
      if (key==='agents') await use('[data-story=agents] summary');
      await experiment(key);
      await details('[data-story='+key+'] summary');
    }
    await use('[data-next-project]');
    assert.notEqual(new URL(p.url()).searchParams.get('project'),'platform');
    await focus('[data-projects-start]');
    if(!touch) {
      await one('[data-project=agents]').focus();
      await p.keyboard.press('ArrowRight');
      assert.notEqual(new URL(p.url()).searchParams.get('project'),'agents');
    }
  }
  async function tour() {
    await use('[data-tour] .start');
    await focus('[data-tour] .next');
    assert.equal(await p.locator('[data-tour] .stop:visible').count(),1);
    assert(await one('[data-tour] .exit').isVisible());
    await use('[data-tour] .next');
    await use('[data-tour] .prev');
    if (touch) await use('[data-tour] .exit');
    else await p.keyboard.press('Escape');
    await focus('[data-tour] .start');
    await use('[data-tour] .start');
    if(touch) {
      await use('[data-tour] .next'); await use('[data-tour] .next');
    } else {
      await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
    }
    assert.equal((await one('[data-tour] .next').innerText()).trim(),'Write to me');
    await use('[data-tour] .next');
    await focus('#contact input[name=name]');
    assert.equal(await p.locator('[data-tour] .stop:visible').count(),0);
  }
  async function lake() {
    if(process.env.PROBE) await p.evaluate(()=>{
      window.probe=[];
      for (const type of ['pointerdown','pointerup','pointercancel','click','touchcancel','touchend','kite:world']) document.addEventListener(type, event => {
        const el=event.target.closest?.('button,a');
        window.probe.push([event.type,el?.dataset.light || el?.className || el?.ariaLabel,Math.round(event.clientY),scrollY,location.search,Math.round(performance.now())]);
      },true);
    });
    const pause = '[data-pause]';
    const hash = () => p.evaluate(()=>document.querySelector('[data-water] canvas').toDataURL().slice(-15000));
    if(process.env.REDUCE) {
      assert.equal((await one(pause).innerText()).trim(),'Play water');
      await use(pause);
    }
    await use(pause);
    assert.equal((await one(pause).innerText()).trim(),'Play water');
    const paused = await hash();
    await p.waitForTimeout(160);
    assert.equal(await hash(),paused,'paused surface');
    await use(pause);
    await use('[data-water] button');
    await p.waitForTimeout(125);
    assert(await hash()!==paused,'water did not resume');
    if(touch) {
      const cdp=await ctx.newCDPSession(p);
      async function drag(x,y,dx,dy) {
        for(let i=0;i<=12;i++) {
          await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===12?'touchEnd':'touchMove',touchPoints:i===12?[]:[{x:x+dx*i/11,y:y+dy*i/11}]});
        }
      }
      const r=await one('[data-water]').boundingBox();
      const before=await p.evaluate(()=>scrollY);
      await drag(r.x+56,r.y+r.height*.34,r.width*.65,0);
      assert.equal(await p.evaluate(()=>scrollY),before,'drag intercepted');
      const box=await one('[data-sun]').boundingBox();
      await drag(box.x+box.width/2,box.y+box.height/2,0,90);
    } else {
      await one('[data-sun]').focus();
      await p.keyboard.press('ArrowDown');
    }
    await state('night');
    await p.waitForSelector('[data-sun]:disabled');
    for (const key of ['sky','musubi','scg','phone','apps','platform']) {
      await use('[data-light='+key+']');
      assert.equal(await p.locator('[data-exhibit]:visible').count(),1);
      await p.waitForURL(url=>url.searchParams.get('project')===key,{timeout:1300});
      assert.equal(await one('[data-light='+key+']').getAttribute('aria-pressed'),'true');
      assert(await one('[data-exhibit='+key+']').isVisible());
      if(['musubi','sky','scg'].includes(key)) await one('[data-exhibit='+key+'] img').evaluate(i=>i.decode());
      else await experiment(key);
    }
    if(!touch) {
      await one('[data-light=platform]').focus();
      await p.keyboard.press('ArrowRight');
      assert(await one('[data-exhibit=musubi]').isVisible());
    }
    await experiment('agents');
    await details('#more summary');
  }
  async function send() {
    const url = base+home+'/thanks/';
    const thanks=await p.request.get(url);
    let data;
    await p.route(url,async route=>{
      const r=route.request();
      data={method:r.method(),fields:Object.fromEntries(new URLSearchParams(r.postData()))};
      await route.fulfill({response:thanks});
    });
    await one('form [name="name"]').fill('Local preview');
    await one('form [name="email"]').fill('test@example.org');
    await one('form textarea').fill('Preview only');
    await use('form button');
    await p.waitForURL(url);
    assert.equal(data?.method,'POST','form submit');
    assert.deepEqual(data.fields,{'form-name':'contact','bot-field':'',name:'Local preview',email:'test@example.org',message:'Preview only'});
    assert.equal(await p.locator('main h1:visible').count(),1);
  }
  try {
    await p.goto(base+home+'/');
    await p.evaluate(()=>document.fonts.ready);
    await state('day');
    await signature();
    await scale();
    await details('#day > :not(.cover) details > summary, #work details > summary');
    if(home==='v3') await tour();
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    if(home==='v3') await lake();
    else {
      await use(home==='v1'?'.crescent':'.cover .call');
      await state('night');
      await projects();
    }
    await archive();
    await state('night');
    if(touch) await use(home==='v3'?'[data-switch]':home==='v1'?'[data-go=day]':'.hang');
    else await p.keyboard.press('Escape');
    await state('day');
    if(home==='v3') await p.waitForSelector('[data-sun]:enabled');
    await use(home==='v3'?'[data-switch]':home==='v1'?'.hello .action':'.aside .call');
    await state('night');
    if(home==='v3') await p.waitForSelector('[data-sun]:disabled');
    await use(home==='v3'?'[data-switch]':home==='v1'?'[data-go=day]':touch?'.hang':'.receiver');
    await state('day');
    if(home==='v3') await p.waitForSelector('[data-sun]:enabled');
    if(home==='v2') {
      await p.evaluate(()=>window.livePage='same document');
      for(const language of ['ar','fr','en']) {
        await use('.languages a[lang='+language+']');
        if (!process.env.REDUCE) assert.equal(await one('[data-language]').getAttribute('data-language'),language);
        await p.waitForSelector('html[lang='+language+']');
        await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-astro-transition'));
        assert.equal(await p.evaluate(()=>window.livePage),'same document','full navigation');
        assert.equal(await one('html').getAttribute('dir'),language==='ar'?'rtl':'ltr');
        assert.equal(await one('[data-signature] > span').innerText(),language==='ar'?'داوود قمر':'Dawood Kamar');
      }
      await signature();
    }
    await send();
    console.log(name,'ok');
  } catch(e) {
    if (process.env.PROBE) console.log(await p.evaluate(()=>[window.probe?.slice(-15),location.href,window.scrollY,document.querySelector('[data-light][aria-pressed=true]')?.dataset.light]));
    issues.add(name+' '+String(e.stack).slice(0,650));
  }
  finally { await ctx.close(); }
}
try {
  const homes = process.env.KITE_HOME ? [process.env.KITE_HOME] : ['v1','v2','v3','v2/fr','v2/ar'];
  for(const home of homes) await Promise.all(modes.map(mode=>verify(home,mode)));
} finally { await browser.close(); }
console.log({actions,errors:[...issues]});
if(issues.size)process.exitCode=1;
