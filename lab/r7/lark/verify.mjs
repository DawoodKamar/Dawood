// Run against the existing Astro dev server. The contact POST is intercepted locally.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { realpathSync, mkdirSync } from 'node:fs';
import { dirname,join } from 'node:path';
import { strict as assert } from 'node:assert';
import sharp from 'sharp';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const here=dirname(fileURLToPath(import.meta.url));
const review=join(here,'review');
mkdirSync(review,{recursive:true});
const origin='http://127.0.0.1:4321';
const routes=process.argv.slice(2);
let browser;
const errors=[],runs=[];
let label='';
const record=(msg)=>{errors.push(label+' '+msg);console.error(label,msg)};
async function check(ed,touch,reduce){
  const width=touch?390:1440,height=touch?844:900;
  label=ed+' '+(touch?'touch':'keyboard')+(reduce?' reduced':' motion');
  const prefix=ed+'-'+width+(reduce?'-reduced':'');
  const path='/lab/r7/lark/'+ed+'/';
  browser = await chromium.launch();
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,hasTouch:touch,isMobile:touch,reducedMotion:reduce?'reduce':'no-preference'});
  try{
    // Keep other studios adding routes from reloading this isolated test tab in mid-gesture.
    await context.routeWebSocket('ws://127.0.0.1:4321/**', socket=>{
      const vite = socket.connectToServer();
      vite.onMessage(message=>{
        if(typeof message==='string' && message.includes('"type":"full-reload"')) return;
        if(typeof message==='string' && message.includes('"type":"error"') &&
            /lab\/r7\/(?!lark\/)/.test(message) && !message.includes('lab/r7/lark/')) {
          console.warn('Unrelated Vite update during '+label);
          return;
        }
        socket.send(message);
      });
    });
    const page=await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>record('browser error '+e.message));
    page.on('console',message=>{if(message.type()==='error')record('console '+message.text())});
    page.on('response',res=>{if(res.status()>=400)record(res.status()+' '+res.url())});
    const find=s=>page.locator(s).first();
    let count=0;
    const wait=ms=>page.waitForTimeout(reduce?25:ms);
    const act=async(s,key='Enter')=>{
      const el=find(s);
      if(!(await el.isVisible())) throw new Error('Hidden control: '+s);
      await el.scrollIntoViewIfNeeded();
      if(touch) await el.tap();
      else{
        await el.focus();
        assert.ok(await el.evaluate(e=>e===document.activeElement&&e.tabIndex>=0),'Not keyboard reachable: '+s);
        await page.keyboard.press(key);
      }
      count++;
    };
    const shot=async(name,save=false)=>{
      if(reduce&&!save)return;
      if(save) await page.waitForTimeout(280);
      if(await page.locator('vite-error-overlay').count()) throw new Error('Vite displayed an error overlay.');
      const target=join(save?join(here,'screens'):review,prefix+'-'+name+'.webp');
      const buf=await page.screenshot({scale:'css',timeout:5000}).catch(async err=>{
        if(!err.message.includes('Unable to capture screenshot')) throw err;
        await page.waitForTimeout(180);
        return page.screenshot({scale:'css',timeout:5000});
      });
      await sharp(buf).webp({quality:90}).toFile(target);
    };
    const assertSelected=async (element,index)=>assert.equal(await find(element).getAttribute('aria-pressed'),String(index),'Selection state: '+element);
    const goto=async(s=path)=>{
      const response=await page.goto(origin+s,{waitUntil:'domcontentloaded',timeout:16000});
      assert.equal(response.status(),200,'HTTP '+s);
      await page.evaluate(()=>document.fonts.ready);
    };
    const scroll=async(s)=>find(s).evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));
    const visible=async s=>assert.ok(await find(s).isVisible(),'Expected to see '+s);
    const hereAt=async s=>assert.ok(await find(s).evaluate(el=>Math.abs(el.getBoundingClientRect().top)<110),'Destination not in view: '+s);
    await goto();
    await shot('start');
    await wait(380);await shot('early');
    await wait(1420);
    await visible('.topbar a.cv');
    await visible('#after');
    await visible('.role');
    assert.equal((await find('.role').innerText()).replace(/\s+/g,' '),'Website & Product-Led Growth Lead at Squirro');
    assert.equal(await find('.topbar a.cv').getAttribute('href'),'/lab/r3/cv/');
    assert.equal(await page.locator('.lark-posts li').count(),2);
    assert.equal(await page.locator('.lark-posts strong').allTextContents().then(a=>a.join('/')),'Draft/Draft');
    assert.equal(await page.locator('.project-key').count(),5);
    assert.equal(await page.locator('#work details').count(),5);
    if(!touch){
      await page.keyboard.press('Tab');
      assert.ok(await find('.skip').evaluate(e=>e===document.activeElement));
      await page.keyboard.press('Tab');
      assert.ok(await find('.topbar a').evaluate(e=>e===document.activeElement));
      for(let i=0;i<4;i++)await page.keyboard.press('Tab');
      assert.ok(await find('.cv').evaluate(e=>e===document.activeElement),'Header CV missed by Tab');
    }
    if(ed==='v1'){
      await act('.initials');await wait(120);
      await act('[data-language]');await wait(370);
      assert.equal((await find('h1').innerText()).replace(/\s+/g,' ').trim(),'داوود قمر');
      await shot('arabic',!reduce);
      await act('[data-language]','Space');await wait(340);
      await visible('[data-english]');
    }
    if(ed==='v2'){
      for(const [i,lang] of ['fr','ar','en'].entries()){
        await act('.option-key',i===1?'Space':'Enter');
        await wait(170);await shot('type-'+lang);
        await wait(760);
        assert.equal(await find('[data-phrase]').getAttribute('lang'),lang);
        if(lang==='ar') assert.match(await find('[data-phrase]').innerText(),/داوود قمر/);
        if(lang!=='en')await shot(lang,!reduce);
      }
      if(!touch){
        await page.keyboard.press('AltRight');
        await wait(950);
        assert.equal(await find('[data-phrase]').getAttribute('lang'),'fr');
      }
    }
    if(ed==='v3'){
      for(let i=1;i<5;i++) {
        await act(i%2 ? '.lens-pair':'.change',i%2?'Enter':'Space');
        await wait(580);
        assert.equal(await find('.windows').getAttribute('data-view'),String(i%4));
        await shot('scene-'+i,i===2&&!reduce);
      }
      await act('[data-tour-start]');
      await wait(1030);await hereAt('#captures');
      await visible('.tour');
      assert.ok(await find('[data-next]').evaluate(el=>el===document.activeElement));
      await act('[data-next]');await shot('tour',!reduce);
      assert.equal(await find('#captures').getAttribute('data-current'),'1');
      await act('[data-back]');
      assert.equal(await find('#captures').getAttribute('data-current'),'0');
      await act('[data-exit]');
      await visible('.tabs');
      if(!touch){
        await act('[data-tour-start]');await wait(940);await page.keyboard.press('ArrowRight');
        assert.equal(await find('#captures').getAttribute('data-current'),'1');
        await page.keyboard.press('ArrowLeft');await page.keyboard.press('Escape');
        await visible('.tabs');
      }
      await act('[data-tour-start]');await wait(950);
      await act('[data-next]');await act('[data-next]');await act('[data-next]');await wait(1100);
      assert.ok(await find('[name=name]').evaluate(e=>e===document.activeElement),'Form handoff');
      await find('[name=name]').blur();
      await scroll('#top');
      await act('.change');await act('.change');await wait(100);
    }
    await act(ed==='v1'?'.crescent':'[data-night]:visible');
    await wait(200);await shot('night-transition');await wait(850);
    await hereAt('#projects');
    await shot('night',!reduce);
    await act('.sun');await wait(950);await hereAt('#top');
    if(ed==='v3') assert.equal(await find('.windows').getAttribute('data-view'),'0');
    await act('.topbar nav a[href="#work"]');await wait(960);
    await hereAt('#work');
    await act('.field button','Space');await wait(660);
    assert.match(await find('[data-count]').innerText(),/220/);await shot('audit',!reduce);
    await act('.field button');await wait(640);assert.match(await find('[data-count]').innerText(),/590/);
    for(const i of [1,2,0]){
      await act('[data-screen="'+i+'"]');await assertSelected('[data-screen="'+i+'"]',true);
      await visible('[data-capture="'+i+'"]');
      if(i===1){await scroll('#captures');await shot('evidence');}
    }
    for(const id of ['team','neo','demos','blog','form']){
      const s='#answer-'+id;
      await act(s+' summary','Space');await visible(s+' p');await wait(115);
      if(id==='neo') await shot('expanded');
      await act(s+' summary');assert.ok(!await find(s+' p').isVisible());
    }
    if(ed==='v1'){
      await scroll('#top');await act('.night-link');await wait(1050);await hereAt('#projects');
    } else await scroll('#projects');
    if(ed==='v1'){
      const rail = await find('.project-list').boundingBox();
      const y=rail.y+rail.height*.47;
      const left=rail.x+rail.width*.1, right=rail.x+rail.width*.9;
      const initialY=await page.evaluate(()=>scrollY);
      const drag=async(from,to)=>{
        if(touch){
          const session=await context.newCDPSession(page);
          const send=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
          await send('touchStart',from);
          for(let i=1;i<=20;i++)await send('touchMove',from+(to-from)*i/20);
          await send('touchEnd',to);await session.detach();
        }else{
          await page.mouse.move(from,y);await page.mouse.down();
          await page.mouse.move(to,y,{steps:20});await page.mouse.up();
        }
      };
      await drag(right,left);await assertSelected('[data-project-key=mac]',true);
      await drag(left,right);await assertSelected('[data-project-key=sites]',true);
      assert.equal(await page.evaluate(()=>scrollY),initialY,'Moving along the phase arc moved the page');
      if(!touch){
        await find('[data-project-key=sites]').focus();
        for(const key of ['platform','agents','phone','mac']){
          await page.keyboard.press('ArrowLeft');
          await assertSelected('[data-project-key='+key+']',true);
        }
      }
    }
    for(const key of ['mac','phone','platform','agents','sites']){
      await act('[data-project-key="'+key+'"]','Space');
      await visible('#project-'+key);await assertSelected('[data-project-key="'+key+'"]',true);
      await wait(420);
      await shot('project-'+key);
      if(key!=='sites'){
        const s='#project-'+key+' summary';
        await act(s);await visible('#project-'+key+' details p');await act(s,'Space');
      }
      if(key==='mac'){
        await act('.room-change');await wait(600);
        assert.match(await find('.room-stat').innerText(),/64 to 90%/);
        await shot('glass',!reduce);
        await act('.room-change','Space');assert.match(await find('.room-stat').innerText(),/90 to 95%/);
      }
      if(key==='agents'){
        await act('[data-show-sites]');await visible('#project-sites');
        await assertSelected('[data-project-key="sites"]',true);
      }
      if(key==='sites'){
        for(const i of [1,2,0]){
          await act('[data-site="'+i+'"]');await visible('[data-site-story="'+i+'"]');
          await assertSelected('[data-site="'+i+'"]',true);
          if(i===2)await shot('sky');
        }
      }
      await scroll('#projects');
    }
    if(!touch){
      await find('[data-project-key=sites]').focus();
      await page.keyboard.press('ArrowRight');await assertSelected('[data-project-key=mac]',true);
      await page.keyboard.press('ArrowLeft');await assertSelected('[data-project-key=sites]',true);
    }
    if(ed==='v3'){
      await scroll('#van');await act('.van button','Space');await wait(540);
      await visible('#work-order');await shot('van',!reduce);
      await act('.van button');assert.equal(await find('.van button').getAttribute('aria-expanded'),'false');
    }
    await scroll('#thoughts');await shot('writing');
    await scroll('#contact');await shot('contact');
    await act('.archive');await visible('dialog[open]');
    const original=await find('[data-open]').getAttribute('href');
    await act('[data-next-version]');assert.notEqual(await find('[data-open]').getAttribute('href'),original);
    await act('[data-prev]');assert.equal(await find('[data-open]').getAttribute('href'),original);
    await find('dialog img').evaluate(el=>el.decode());await shot('history');
    if(!touch){
      await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Escape');
      assert.ok(await find('.archive').evaluate(e=>e===document.activeElement));
      await act('.archive');
    }
    await act('[data-close]');assert.ok(!await find('dialog').isVisible());
    const contract=await find('form').evaluate(form=>[form.getAttribute('name'), form.method,form.getAttribute('data-netlify'), form.getAttribute('netlify-honeypot'),form.getAttribute('action'),form.checkValidity()]);
    assert.deepEqual(contract,['contact','post','true','bot-field',path+'thanks/',false]);
    await find('[name=name]').fill('Form check');
    await find('[name=email]').fill('hello@example.org');
    await find('[name=message]').fill('Local form check');
    assert.ok(await find('form').evaluate(form=>form.checkValidity()));
    let body='';
    await page.route('**/thanks/',async route=>{
      if(route.request().method()!=='POST') return route.continue();
      body=route.request().postData();
      return route.fulfill({status:303,headers:{Location:path+'thanks/'}});
    });
    await act('form button[type=submit]');await page.waitForURL('**/thanks/');
    assert.equal(new URLSearchParams(body).get('form-name'),'contact');assert.equal(new URLSearchParams(body).get('bot-field'),'');
    assert.match(await find('h1').innerText(),/Thanks for writing/);
    await goto(path+'thoughts/');
    const urls=await page.locator('.lark-posts li a').evaluateAll(links=>links.map(a=>a.pathname));
    assert.equal(urls.length,2);
    for(const slug of urls){
      await goto(slug);
      assert.equal(await find('.meta strong').innerText(),'Draft');
      assert.ok((await find('.prose').innerText()).length>500);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(slug.includes('meeting-room'))assert.equal(await find('.prose a').getAttribute('href').then(s=>new URL(s,origin).pathname),path+'thoughts/tools-i-kept-meaning-to-build/');
    }
    console.log('PASS',label,count,'control activations, 2 drafts, local form handoff');
    runs.push(count);
  } catch(e){record(e.stack||e.message)}
  finally{await context.close().catch(()=>{});await browser.close().catch(()=>{})}
}
try{
 for(const ed of routes.length?routes:['v1','v2','v3']){
  for(const reduced of [false,true]) for(const touch of [true,false])await check(ed,touch,reduced);
 }
}finally{if(browser?.isConnected())await browser.close()}
console.log('Completed',runs.length,'runs and',runs.reduce((a,b)=>a+b,0),'activations. Errors',errors.length);
if(errors.length)process.exitCode=1;
