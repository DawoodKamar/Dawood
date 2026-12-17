// V10 checks for positions, ink, slow images, in-place selection and focus.
// Run in lab context after the captures have been made.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const home=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const issues=[];
try{
 for(const [width,height] of [[360,640],[375,667],[390,664],[390,844],[820,780],[1440,900]]){
  const phone=width<500;
  const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?3:1,reducedMotion:'reduce'});
  await p.routeWebSocket('**/*',()=>{});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])});
  const events=[];
  p.on('request',r=>{if(r.url().includes('/scale/pages/'))events.push(r.url())});
  await p.goto(home);await p.waitForSelector('.water.ready');await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('.market .opening').innerText(),'The website is one part of my job. I help decide our marketing strategy, from the message we lead with to the campaigns we run.');
  assert.equal(await p.locator('.conversion h3').innerText(),'How conversion grew');
  const t=await p.locator('.total').evaluate(el=>{
   const figure=document.querySelector('.wall figcaption');
   const r=el.getBoundingClientRect(),head=el.parentElement.getBoundingClientRect();
   return [el.innerText,figure.innerText,parseFloat(getComputedStyle(el).fontSize)/parseFloat(getComputedStyle(figure).fontSize),r.left>=0&&r.right<=innerWidth&&head.height<=r.height+6];
  });
  assert.ok(t[0]==='590'&&t[1].includes('144 examples')&&t[2]>=3&&t[3],t.join(' '));
  for(const id of ['try','answers','length']){
   const proof=p.locator('[data-proof='+id+']');
   const h=[];
   for(const [key,side] of [['ArrowRight',1],['ArrowLeft',0],['ArrowLeft',0],['ArrowRight',1]]){
    await proof.locator('[data-pick][aria-pressed=true]').press(key);
    const state=await proof.evaluate(el=>[...el.querySelectorAll('[data-pick]')].map(btn=>{
     const rect=btn.getBoundingClientRect();
     const style=getComputedStyle(btn);
     return [btn.getAttribute('aria-pressed'),getComputedStyle(btn.querySelector('path')).opacity,style.backgroundColor,rect.width>=44&&rect.height>=44];
    }));
    assert.deepEqual(state[side],['true','1','rgba(0, 0, 0, 0)',true]);
    assert.deepEqual(state[1-side],['false','0','rgba(0, 0, 0, 0)',true]);
    h.push((await proof.locator('[data-turn]').boundingBox()).height);
   }
   if(id==='length'){
    const texts=await proof.locator('[data-pixels]').allInnerTexts();
    assert.deepEqual(texts,[13080,8309].map(length=>(length/height).toFixed(1)));
    await proof.locator('[data-turn]').press('Enter');
    assert.deepEqual(await proof.locator('[data-pixels]').allInnerTexts(),['13,080','8,309']);
   }
   if(id==='answers'||id==='length')assert.ok(Math.max(...h)-Math.min(...h)<2,'proof height '+h);
  }
  await p.locator('.scale').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  await p.waitForSelector('[data-section=blog] img[src]');
  assert.equal(events.length,0);
  let resume;
  const delayed=new Promise(r=>resume=r);
  await p.route('**/scale/pages/209.webp',async route=>{await delayed;await route.continue()});
  const blog=p.locator('[data-section=blog]');
  const action=async el=>phone?el.tap():el.click();
  await action(blog.locator('.group-name'));
  await p.waitForSelector('[data-gallery] .paper[aria-busy=true]');
  assert.equal(await p.locator('[data-gallery] .paper').evaluate(el=>getComputedStyle(el).backgroundImage.includes('blog.webp')),true);
  await action(p.locator('[data-more]'));
  await p.waitForFunction(()=>document.querySelector('[data-gallery] img').currentSrc.endsWith('/210.webp')&&document.querySelector('[data-gallery] img').naturalWidth===1280);
  resume();
  await p.waitForTimeout(100);
  assert.equal(await p.locator('[data-gallery] output').innerText(),'Blog · 2 of 96');
  await p.locator('[data-prev]').press('PageDown');assert.match(await p.locator('[data-gallery] output').innerText(),/14 of 96/);
  await p.keyboard.press('Home');assert.match(await p.locator('[data-gallery] output').innerText(),/ 1 of 96/);
  await p.keyboard.press('Escape');
  assert.equal(await blog.evaluate(el=>el===document.activeElement),true);
  const rows=[];
  for(const section of ['blog','podcast','solutions','agents']){
   const g=p.locator('[data-section='+section+']');
   await g.scrollIntoViewIfNeeded();
   const im=g.locator('img');
   await im.evaluate(img=>img.decode());
   const rect=await im.boundingBox();
   const point={position:{x:rect.width*.72,y:rect.height*.72}};
   if(phone)await im.tap(point);else await im.click(point);
   await p.waitForSelector('[data-section='+section+'][aria-expanded=true]');
   await p.waitForSelector('[data-gallery] .paper:not([aria-busy]) img');
   const geometry=await g.evaluate(g=>{
    const panel=document.querySelector('[data-gallery]');
    const img=panel.querySelector('img');
    const next=panel.getBoundingClientRect(),r=g.getBoundingClientRect();
    const active=Number(panel.querySelector('output').textContent.split(' · ')[1].split(' ')[0]);
    const hit=[...panel.querySelectorAll('button,a')].every(el=>{
     const b=el.getBoundingClientRect();
     return b.height>=44&&b.width>=44&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    });
    return [next.y>r.bottom&&next.bottom<=innerHeight&&r.y>=0,active>1,hit,g.nextElementSibling===panel,img.naturalWidth>=innerWidth*0.7,!!document.querySelector('dialog[open],.wall select')];
   });
   assert.deepEqual(geometry,[true,true,true,true,true,false],section+' '+width+' '+geometry);
   rows.push(await p.locator('[data-gallery] output').innerText());
  }
  await action(p.locator('[data-close]'));
  await p.waitForSelector('[data-gallery]',{state:'hidden'});
  assert.equal(await p.locator('[data-section=agents]').evaluate(el=>el===document.activeElement),true);
  await p.keyboard.press('Tab');
  assert.equal(await p.locator('.scale .action').evaluate(el=>el===document.activeElement),true);
  assert.equal(p.url(),home);
  assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  console.log(width+'×'+height,'ink and arrow state, total '+t[2].toFixed(2)+'x sample type, delayed first image, in-place picks '+rows.join(', ')+', Neo next');
  await p.close();
 }
 console.log({issues});
 assert.deepEqual(issues,[]);
}finally{await b.close()}



