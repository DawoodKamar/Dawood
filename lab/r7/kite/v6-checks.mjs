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
const url=origin+'/lab/r7/kite/v6/';
const fails=[];
const banned=/—|[\u0600-\u06ff]|\b(Devood|agency|startup|co-founder|clients?|revenue|pricing|hand-coded|Parakeet|Claude|OpenAI|Gemini|Ollama|ChatGPT|Grok|Head of Web)\b/ig;
const projectKeys=['run','server','mac','platform','phone','sites'];
const panels=['campaigns','testing','seller','release','checks','tickets','earlier'];
function track(p) {
 p.setDefaultTimeout(5000);
 p.on('pageerror',err=>fails.push(err.message));
 p.on('console',msg=>{if(msg.type()==='error')fails.push(msg.text())});
 p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
}
async function ink(p,press,id) {
 const button='[aria-controls='+id+']',note='#'+id;
 if(id==='campaigns')await p.locator(button).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().bottom+scrollY-innerHeight+8,behavior:'instant'}));
 await press(button);
 assert.equal(await p.locator(button).getAttribute('aria-expanded'),'true',id);
 await p.locator(note).waitFor({state:'visible'});
 assert.equal(await p.locator(note).evaluate(el=>!el.inert&&el.innerText.length>30),true,id);
 if(id==='campaigns')await p.waitForFunction(()=>{
  const button=document.querySelector('[aria-controls=campaigns]').getBoundingClientRect();
  return button.top>=0&&button.bottom<innerHeight-128;
 });
 if(id==='earlier') assert.deepEqual(await p.locator('#earlier a').evaluateAll(a=>a.map(x=>x.pathname)),['/lab/r3/chemistry/','/lab/r3/hazmat/','/lab/r3/workshop/']);
 await p.locator(button).press('Escape');
 assert.equal(await p.locator(button).getAttribute('aria-expanded'),'false',id);
 assert.equal(await p.locator(note).evaluate(el=>el.inert),true,id);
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
  for(const phrase of ['marketing, sales, sales enablement and product','product-led growth','campaigns','0.6%','5.1%','qualified leads','590 live pages','2027','6.0s','2.7s'])assert.ok(main.includes(phrase),'missing '+phrase);
  assert.equal(main.match(banned),null);
  assert.deepEqual(await p.locator('[data-light]').evaluateAll(a=>a.map(x=>x.dataset.light)),projectKeys);
  const pause=p.locator('[data-pause]');
  assert.equal((await pause.innerText()).trim(),reduce?'Play water':'Pause water');
  await press('[data-pause]');assert.equal((await pause.innerText()).trim(),reduce?'Pause water':'Play water');
  await press('[data-pause]');
  if(reduce){
   assert.equal(await p.locator('[data-script=en] path').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.equal(await p.locator('[data-water] button').isDisabled(),true);
  }
  for(const id of panels)await ink(p,press,id);
  await press('.launch');
  assert.equal(await p.locator('.pick').first().evaluate(el=>el===document.activeElement),true);
  const answers=['Train-the-trainer','How-to videos','Update the CRM'];
  for(const i of [0,1,2]){
   await press('.pick',i);
   const answer=await p.locator('.reading:visible').innerText();
   assert.ok(answer.includes(answers[i])&&answer.includes(i===2?'Not on the note':'Lea Vogel'),answer);
   assert.equal(await p.locator('.pick[aria-pressed=true]').count(),1);
  }
  await p.locator('.pick').last().press('Escape');
  assert.equal(await p.locator('.launch').evaluate(el=>el===document.activeElement),true);
  await press('.launch');await press('[data-end]');
  const scales=['one','launch','whole'];
  const depths=[];
  for(const key of scales){
   await press('[data-size='+key+']');
   if(!reduce)await p.waitForTimeout(680);
   assert.equal(await p.locator('[data-cover]:visible').getAttribute('data-cover'),key);
   const target=await p.locator('.pile').getAttribute('href');
   assert.equal(target,await p.locator('[data-size-note]:visible a').getAttribute('href'));
   assert.equal(await p.locator('[data-cover]:visible img').evaluate(el=>el.complete&&el.naturalWidth>0),true);
   assert.equal(await p.locator('[data-cover]:visible').evaluate(el=>{
    const b=el.getBoundingClientRect();return el.closest('a').contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   }),true,key+' cover unreachable');
   depths.push(await p.locator('.edge').evaluate(el=>el.offsetHeight));
  }
  assert.ok(depths[2]>depths[1]&&depths[1]>depths[0],depths);
  console.log(label,'day, seven ink notes, demo, stack passed',depths);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await press('[data-switch]');await world('night');
  const shore=await bottom();
  for(const id of ['rooms','watch'])await ink(p,press,id);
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
    if(!reduce)assert.equal(await p.locator('[data-transcript]').getAttribute('aria-busy'),'true');
    await p.waitForSelector('[data-transcript]:not([aria-busy])');
    assert.equal(await p.locator('[data-transcript]').innerText(),'I had a list. Most engineers have one.');
    assert.equal(await p.locator('[data-key-text]').innerText(),'Try it again');
   }
   if(key==='sites'){
    for(const brand of ['musubi','sky','scg']){
     await press('[data-site='+brand+']');
     const preview=p.locator('[data-site-image]:visible');
     assert.equal(await preview.getAttribute('data-site-image'),brand);
     assert.doesNotMatch(await active.innerText(),/20[12]\d|January|May|December|November|October/i);
     assert.equal(await preview.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
     const live=await preview.locator('a').getAttribute('href');assert.match(live,/^https:\/\//);
     assert.equal(await preview.locator('a').evaluate(el=>[el.firstElementChild,el.lastElementChild].every(n=>{
      const r=n.getBoundingClientRect();return r.height>20&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
     })),true,'unreachable live link '+live);
    }
   }
   await bottom();
  }
  await p.goBack();await p.waitForSelector('[data-light=phone][aria-pressed=true]');
  await p.goForward();await p.waitForSelector('[data-light=sites][aria-pressed=true]');
  await press('.nocturne [data-history-open]:visible');
  await p.locator('dialog[open]').waitFor();
  assert.equal(await p.locator('dialog .shots').isVisible(),true);
  await p.waitForFunction(()=>[...document.querySelectorAll('dialog img')].every(img=>img.naturalWidth>0&&img.src.includes('r7-kite-v6-')));
  await press('[data-step="-1"]');
  assert.match(await p.locator('dialog a').getAttribute('href'),/\/v5\//);
  await press('[data-step="1"]');
  await p.keyboard.press('Escape');assert.equal(await p.locator('dialog').isVisible(),false);
  await press('[data-switch]');await world('day');await p.waitForURL(url);
  await press('[data-sun]');await world('night');
  if(!reduce)await p.waitForTimeout(190);
  assert.equal(await p.locator('[data-light][aria-pressed=true]').getAttribute('data-light'),'run');
  await p.goBack();await world('day');
  await press('[data-return-here] a');await world('night');
  await press('[data-switch]');await world('day');
  await p.waitForFunction(()=>window.scrollY>1000);
  console.log(label,'night, two ink notes, dictation, sites, links, archive, Back and return passed',shore);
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
  console.log(label,'intercepted form POST, both drafts passed');
 }catch(e){fails.push(label+' '+e.stack)}finally{await c.close()}
}
try{
 for(const sample of [[390,664,true],[1440,900,true],[390,844,false],[1440,900,false]])await check(...sample);
}finally{await browser.close()}
console.log({fails});
if(fails.length)process.exitCode=1;
