// End-to-end controls on an emulated phone and a desktop keyboard.
// POST to the form is intercepted before the network. Run after version-shots.
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const { chromium }=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin=process.argv[2]||'http://127.0.0.1:4321';
const url=origin+'/lab/r7/kite/v10/';
const fails=[];
const banned=/—|[\u0600-\u06ff]|\b(Devood|agency|startup|co-founder|clients?|revenue|pricing|hand-coded|Parakeet|Claude|OpenAI|Gemini|Ollama|ChatGPT|Grok|Head of Web)\b/ig;
const projectKeys=['run','server','mac','platform','trucks','sites'];
const panels=['strategy','seo','checks','tickets','earlier'];
function track(p) {
 p.setDefaultTimeout(5000);
 p.on('pageerror',err=>fails.push(err.message));
 p.on('console',msg=>{if(msg.type()==='error')fails.push(msg.text())});
 p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
}
async function ink(p,press,id) {
 const button='[aria-controls='+id+']',note='#'+id;
 if(id==='seo')await p.locator(button).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().bottom+scrollY-innerHeight+8,behavior:'instant'}));
 await press(button);
 assert.equal(await p.locator(button).getAttribute('aria-expanded'),'true',id);
 await p.locator(note).waitFor({state:'visible'});
 assert.equal(await p.locator(note).evaluate(el=>!el.inert&&el.innerText.length>30),true,id);
 if(id==='seo'&&p.viewportSize().width<=500)await p.waitForFunction(()=>{
  const button=document.querySelector('[aria-controls=seo]').getBoundingClientRect();
  return button.top>=0&&button.bottom<innerHeight-128;
 });
 if(id==='earlier') assert.deepEqual(await p.locator('#earlier a').evaluateAll(a=>a.map(x=>x.pathname)),['/lab/r3/chemistry/','/lab/r3/hazmat/','/lab/r3/workshop/']);
 await p.locator(button).press('Escape');
 assert.equal(await p.locator(button).getAttribute('aria-expanded'),'false',id);
 assert.equal(await p.locator(note).evaluate(el=>el.inert || el.hidden),true,id);
 assert.equal(await p.locator(button).evaluate(el=>el===document.activeElement),true,id);
 await p.locator(note).waitFor({state:'hidden'});
}
async function check(width,height,reduce) {
 const phone=width<500;
 const label=[width+'×'+height,phone?'touch':'keyboard',reduce?'reduced':'animated'].join(' ');
 const c=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?3:1,reducedMotion:reduce?'reduce':'no-preference'});
 const p=await c.newPage();
 track(p);
 if(process.env.KITE_NO_HMR)await p.routeWebSocket('**/*',()=>{});
 const press=async (s,index=0)=>{
  const el=p.locator(s).nth(index);await el.waitFor({state:'visible'});
  await el.evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
  if(phone)await el.tap();else await el.press('Enter');
 };
 const world=async target=>{
  await p.waitForSelector('html[data-world='+target+']');
  if(!reduce) await p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect?.getTiming().duration!==1080));
  assert.equal(await p.locator('[data-switch]').innerText().then(s=>s.trim()),target==='day'?'Side projects':'Day job');
  assert.deepEqual(await p.evaluate(()=>[document.querySelector('#day').inert,document.querySelector('#projects').inert]),[target==='night',target==='day']);
 };
 const bottom=async ()=>{
  const data=await p.evaluate(()=>{
   const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect();
   const lights=[...document.querySelectorAll('[data-light]')];
   const b=rect('[data-switch]'),buttons=lights.map(e=>e.getBoundingClientRect());
   const valid=lights.every((el,i)=>{
    const r=el.lastElementChild.getBoundingClientRect(),a=buttons[i];
    return r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight&&a.height>=44&&a.width>=44&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   });
   return [valid,b.bottom<=innerHeight,q('[data-switch]').contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),Math.round(buttons[0].top),Math.round(buttons[0].bottom),Math.round(b.bottom)];
  });
  assert.deepEqual(data.slice(0,3),[true,true,true],label+' shoreline '+JSON.stringify(data));
  return data.slice(3);
 };
 try {
  const response=await p.goto(url);assert.equal(response.status(),200);
  await p.waitForSelector('.water.ready');
  await p.evaluate(()=>document.fonts.ready);
  await world('day');
  const intro=await p.locator('.role').innerText();
  assert.equal(intro,'Website & Product-Led Growth Lead at Squirro');
  assert.equal(await p.locator('[data-signature=day] button,[lang=ar],[data-script=ar]').count(),0);
  const main=await p.locator('main').evaluate(m=>m.innerText);
  for(const phrase of ['The website is one part of my job','How conversion grew','sales enablement','product positioning and demos for the website','technical SEO','AI search visibility','marketing strategy','go-to-market strategy','five languages','talk track','SEO consultant','7 competitor homepages','190 live homepages','I choose the architecture','AI agents','campaigns','0.6%','5.1%','qualified leads','590 live pages','2027','6.0s','2.7s'])assert.ok(main.includes(phrase),'missing '+phrase);
  assert.equal(main.match(banned),null);
  assert.deepEqual(await p.locator('[data-light]').evaluateAll(a=>a.map(x=>x.dataset.light)),projectKeys);
  const pause=p.locator('footer [data-pause]');
  assert.equal(await p.locator('.scene [data-pause]').count(),0);
  assert.ok((await pause.boundingBox()).y>=height);
  assert.equal((await pause.innerText()).trim(),reduce?'Start the water':'Stop the water');
  await press('[data-pause]');assert.equal((await pause.innerText()).trim(),reduce?'Stop the water':'Start the water');
  await press('[data-pause]');
  if(reduce){
   assert.equal(await p.locator('[data-script=en] path').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.equal(await p.locator('[data-water] button').isDisabled(),true);
  }
  for(const id of panels)await ink(p,press,id);
  assert.equal(await p.locator('footer [data-history-open]').count(),0);
  for(const key of ['try','answers']){
   const selector='[data-proof='+key+'] ';
   await press(selector+'[data-pick="0"]');
   assert.equal(await p.locator(selector+'[data-line]:visible').getAttribute('data-line'),'0');
   await p.locator(selector+'[data-leaf]:visible img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   assert.equal(await p.locator(selector+'[data-leaf]:visible img').count(),1);
   for(const n of [0,1,1,0,0]){
    await p.locator(selector+'[data-pick][aria-pressed=true]').press(n?'ArrowRight':'ArrowLeft');
    assert.equal(await p.locator(selector+'[data-line]:visible').getAttribute('data-line'),String(n));
    assert.equal(await p.locator(selector+'[data-pick]:focus').getAttribute('data-pick'),String(n));
   }
   await press(selector+'[data-turn]');
   if(key==='answers')assert.match(await p.locator('[data-proof=answers] code').innerText(),/An HR assistant that answers policy/);
   assert.equal(await p.locator(selector+'[data-line]:visible').getAttribute('data-line'),'1');
   await p.locator(selector+'[data-leaf]:visible img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  }
  const lengths=p.locator('[data-proof=length]');
  assert.deepEqual(await lengths.locator('[data-pixels]').allInnerTexts(),['13,080','8,309']);
  await press('[data-proof=length] [data-turn]');
  assert.deepEqual(await lengths.locator('[data-pixels]').allInnerTexts(),[13080,8309].map(n=>(n/height).toFixed(1)));
  await lengths.locator('[data-turn]').press('ArrowLeft');
  assert.deepEqual(await lengths.locator('[data-pixels]').allInnerTexts(),['13,080','8,309']);
  await p.locator('[data-replay]').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  for(let i=0;i<6;i++){
   await p.waitForFunction(()=>document.querySelector('[data-frame]:not([hidden]) img')?.naturalWidth>0);
   await p.locator('[data-frame]:visible img').evaluateAll(images=>Promise.all(images.map(el=>el.decode())));
   assert.equal(await p.locator('[data-frame]:visible').getAttribute('data-frame'),String(i));
   assert.equal(await p.locator('[data-caption]:visible').getAttribute('data-caption'),String(i));
   await press(i%2===0?'.stage':'[data-forward]');
  }
  assert.equal(await p.locator('[data-frame]:visible').getAttribute('data-frame'),'0');
  await press('[data-forward]');await press('[data-back]');
  assert.equal(await p.locator('[data-frame]:visible').getAttribute('data-frame'),'0');
  assert.equal(await p.locator('[data-wall] :is(dialog,select)').count(),0);
  await p.locator('[data-section=blog]').focus();
  for(const next of ['[data-section=podcast]','[data-section=solutions]','[data-section=agents]','.scale a.action']){
   await p.keyboard.press('Tab');
   assert.ok(await p.locator(next).evaluate(el=>el===document.activeElement),'keyboard order '+next);
  }
  for(const [name,n] of [['blog',96],['podcast',24],['agents',12],['solutions',12]]){
   const selector='[data-section='+name+']';
   await press(selector);await p.waitForSelector('[data-gallery]:not([hidden])');
   if(!reduce)await p.waitForTimeout(505);
   const output=p.locator('[data-gallery] output');
   assert.equal(await p.locator(selector).getAttribute('aria-expanded'),'true');
   await p.locator('[data-close]').press('End');
   assert.ok((await output.innerText()).endsWith(n+' of '+n));
   const current=p.locator('[data-gallery] a');
   const old=await current.getAttribute('href');
   assert.match(old,/^https:\/\/squirro.com/);
   assert.equal(await p.locator('[data-gallery] img').evaluate(async img=>{await img.decode();return img.naturalWidth}),1280);
   await press('[data-more]');
   assert.notEqual(await current.getAttribute('href'),old);
   await press('[data-prev]');assert.equal(await current.getAttribute('href'),old);
   if(phone)await press('[data-close]');else await p.keyboard.press('Escape');
   await p.waitForSelector('[data-gallery]',{state:'hidden'});
   assert.equal(await p.locator(selector).evaluate(el=>el===document.activeElement),true);
  }
  console.log(label,'day, notes, before/after, six captures and all four groups passed');
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await press('[data-switch]');await world('night');
  const shore=await bottom();
  for(const id of ['watch'])await ink(p,press,id);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  for (const key of projectKeys) {
   if(key!=='run')await press('[data-light='+key+']');
   if(!reduce)await p.waitForTimeout(210);
   const active=p.locator('[data-exhibit]:not([hidden])');
   assert.equal(await active.getAttribute('data-exhibit'),key);
   assert.equal(await p.locator('[data-light][aria-pressed=true]').getAttribute('data-light'),key);
   assert.equal((await active.innerText()).match(banned),null);
   if(key==='mac'){
    await press('[data-speak]');
    await p.waitForFunction(()=>document.querySelector('[data-feedback]').innerText.includes('That was a tap'));
    await p.waitForSelector('[data-transcript]:not([aria-busy])');
    const brief=await p.locator('[data-transcript]').innerText();
    assert.equal(await p.locator('.line-credit').innerText(),'Lines written by AI');
    assert.ok(brief.length>12);
    assert.match(await p.locator('[data-feedback]').innerText(),/That was a tap/);
    const key=await p.locator('[data-speak]').boundingBox();
    if(phone){
     const cdp=await c.newCDPSession(p);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:key.x+key.width/2,y:key.y+key.height/2}]});
     await p.waitForTimeout(2000);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else {
     await p.locator('[data-speak]').focus();
     await p.keyboard.down('Space');await p.waitForTimeout(2000);await p.keyboard.up('Space');
    }
    await p.waitForTimeout(90);
    const long=await p.locator('[data-transcript]').innerText();
    assert.ok(!long.startsWith(brief));
    assert.equal(await p.locator('[data-feedback]').innerText(),'Try another line.');
   }
   if(key==='platform'){
    const img=p.locator('[data-beacons] img');
    await img.evaluate(el=>el.decode());
    assert.equal(await img.evaluate(el=>el.naturalWidth),720);
    assert.match(await active.textContent(),/several businesses.*voice receptionist.*bookings.*passkeys.*EU.*217 pull requests.*opens every page/s);
   }
   if(key==='trucks'){
    const scope='[data-road]';
    const stage=()=>p.locator(scope).getAttribute('data-stage');
    const screen=p.locator('[data-dispatch]');
    assert.match(await active.innerText(),/marketplace app.*licensed mobile truck mechanics.*drivers and dispatchers around Toronto.*launched and was used for a while.*Expo.*PostGIS.*Stripe Connect.*319 database security assertions/s);
    await active.locator('[data-reflect]').evaluate(el=>el.decode());
    assert.equal(await stage(),'ready');
    await press('[data-dispatch]');
    if(!reduce){
      await p.waitForTimeout(570);
      assert.equal(await stage(),'moving');
      const progress=await p.locator('[data-trip]').getAttribute('stroke-dashoffset');
      assert.ok(Number(progress)<1&&Number(progress)>0);
    }
    await p.waitForSelector('[data-road][data-stage="arrived"]');
    assert.equal(await p.locator('[data-road-status]').innerText(),'Mechanic arrived');
    assert.equal(await p.locator('[data-van]').getAttribute('transform'),'translate(320 174) rotate(0)');
    assert.equal(await p.locator('[data-arrived]').getAttribute('visibility'),'visible');
    await bottom();
    await press('[data-dispatch]');
    assert.equal(await stage(),'ready');
    assert.equal(await p.locator('[data-van]').getAttribute('transform'),'translate(69 174) rotate(0)');
    await press('[data-dispatch]');
    if(!reduce){await press('[data-dispatch]');assert.equal(await stage(),'arrived')}
    await screen.press('Escape');
    assert.equal(await stage(),'ready');
   }
   if(['run','server','platform'].includes(key)){
    const board='[data-sketch='+key+'] ';
    const open=board+'[data-open]';
    await press(open);
    assert.equal(await p.locator(open).getAttribute('aria-expanded'),'true');
    if(key==='run'){
     assert.equal(await p.locator('.weeks i').count(),28);
     await press('[data-run=miss]');
     assert.equal(await p.locator('.weeks .changed').count(),3);
     assert.match(await p.locator('[data-status]').innerText(),/missed/);
     await press('[data-run=more]');
     assert.equal(await p.locator('.weeks .changed').count(),2);
     await press('[data-run=reset]');
     assert.equal(await p.locator('.weeks .changed').count(),0);
    }
    if(key==='server'){
     assert.equal(await p.locator('[data-pull]').count(),2);
     if(!reduce)assert.equal(await p.locator('[data-stream]').getAttribute('aria-busy'),'true');
     await p.waitForSelector('[data-stream]:not([aria-busy])');
     assert.match(await p.locator('[data-stream]').innerText(),/pull their backups/);
     await press('[data-replay-text]');await p.waitForSelector('[data-stream]:not([aria-busy])');
    }
    if(key==='platform'){
     for(const [n,word] of [[2,'two'],[4,'four'],[2,'two']]){
      await press('[data-party="'+n+'"]');
      assert.equal(await p.locator('[data-party][aria-pressed=true]').getAttribute('data-party'),String(n));
      assert.equal(await p.locator('[data-table]:visible').getAttribute('data-table'),String(n));
      await p.locator('[data-table]:visible').evaluate(img=>img.decode());
      assert.equal(await p.locator('[data-confirmation]').innerText(),'“I can seat '+word+' at seven.”');
     }
    }
    await bottom();
    await press(board+'[data-return]');
    assert.equal(await p.locator(open).getAttribute('aria-expanded'),'false');
   }
   if(key==='sites'){
    for(const brand of ['musubi','sky','scg']){
     await press('[data-site='+brand+']');
     const preview=p.locator('[data-site-image]:visible');
     assert.equal(await preview.getAttribute('data-site-image'),brand);
     assert.doesNotMatch(await active.innerText(),/20[12]\d|January|May|December|November|October/i);
     await preview.locator('img').evaluate(img=>img.decode());
     const live=await preview.locator('a').getAttribute('href');assert.match(live,/^https:\/\//);
     const installed=p.url();
     assert.equal(await preview.locator('a img').count(),0);
     if(phone)await preview.locator('img').tap();else await preview.locator('img').click();
     await p.waitForTimeout(130);
     assert.equal(p.url(),installed);
     assert.equal(await preview.locator('a').evaluate(el=>{
      const r=el.getBoundingClientRect();return r.height>=44&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
     }),true,'unreachable live link '+live);
    }
   }
   await bottom();
  }
  await p.goBack();await p.waitForSelector('[data-light=trucks][aria-pressed=true]');
  await p.goForward();await p.waitForSelector('[data-light=sites][aria-pressed=true]');
  await press('.nocturne [data-history-open]:visible');
  await p.locator('#past-designs[open] .shots').waitFor();
  assert.equal(await p.locator('dialog .shots').isVisible(),true);
  await p.waitForFunction(()=>[...document.querySelectorAll('#past-designs img')].every(img=>img.naturalWidth>0&&img.src.includes('r7-kite-v10-')));
  await press('[data-step="-1"]');
  assert.match(await p.locator('#past-designs a').getAttribute('href'),/\/r7\/kite\/v9\//);
  await press('[data-step="1"]');
  await p.keyboard.press('Escape');assert.equal(await p.locator('#past-designs').isVisible(),false);
  await press('[data-switch]');await world('day');await p.waitForURL(url);
  await press('[data-sun]');await world('night');
  if(!reduce)await p.waitForTimeout(190);
  assert.equal(await p.locator('[data-light][aria-pressed=true]').getAttribute('data-light'),'run');
  assert.equal(await p.evaluate(()=>history.state.kiteDepth),1);
  await press('[data-light=server]');
  assert.equal(await p.evaluate(()=>history.state.kiteDepth),2);
  await p.goBack();await p.waitForSelector('[data-light=run][aria-pressed=true]');
  await p.goBack();await world('day');
  await press('[data-return-here] a');await world('night');
  await press('[data-switch]');await world('day');
  await p.waitForFunction(()=>window.scrollY>1000);
  console.log(label,'night, privacy note, van trip, dictation, sites, links, archive, Back and return passed',shore);
  const form=p.locator('form');
  assert.equal(await form.evaluate(el=>el.checkValidity()),false);
  await p.locator('[name=name]').fill('Kite');
  await p.locator('[name=email]').fill('kite@example.org');
  await p.locator('[name=message]').fill('Local test');
  let post;
  await p.route(url+'thanks/',r=>{
   post={method:r.request().method(),...Object.fromEntries(new URLSearchParams(r.request().postData()))};
   return r.fulfill({status:200,body:'Local form capture'});
  });
  await press('form button[type=submit]');await p.waitForURL(url+'thanks/');
  assert.deepEqual(post,{method:'POST','form-name':'contact','bot-field':'',name:'Kite',email:'kite@example.org',message:'Local test'});
  await p.unrouteAll();
  await p.goto(url+'thoughts/');
  for(const href of await p.locator('.posts a').evaluateAll(a=>a.map(el=>el.href))){
   const result=await p.goto(href);assert.equal(result.status(),200);
   const copy=await p.locator('article').innerText();assert.equal(copy.match(banned),null);
  }
  console.log(label,'intercepted form POST, remaining draft passed');
 }catch(e){fails.push(label+' '+e.stack)}finally{await c.close()}
}
try{
 for(const sample of [[360,640,true],[390,664,true],[1440,900,true],[390,844,false],[1440,900,false]]){
 if(process.env.ONLY&&process.env.ONLY!==(sample[2]?'reduce':'motion'))continue;
 await check(...sample);
}
}finally{await browser.close()}
console.log({fails});
if(fails.length)process.exitCode=1;



