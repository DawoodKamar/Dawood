// Geometry, key handling and dynamic units. Run alone when measuring frames.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin=process.argv[2]||'http://127.0.0.1:4321';
const url=origin+'/lab/r7/kite/v10/';
const model=readFileSync(new URL('../../../public/lab/r7/kite/v10/pages.svg',import.meta.url),'utf8');
const heights=[...model.matchAll(/<rect width="60" height="([0-9.]+)"/g)].map(m=>Number(m[1]));
assert.ok(Math.abs(heights[1]/heights[0]-8309/13080)<.0000001);
assert.equal(13080-8309,4771);
console.log('Drawn page ratio',heights[1]/heights[0],'recorded ratio',8309/13080);
const issues=[];
try{
 for(const [width,height] of [[360,640],[390,844],[1440,900]]){
  const phone=width<500;
  const c=await b.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?3:1});
  const p=await c.newPage();
  await p.routeWebSocket('**/*',()=>{});
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
  p.setDefaultTimeout(5500);
  await p.goto(url+'?project=trucks');
  await p.waitForSelector('.water.ready');
  await p.locator('[data-road] [data-reflect]').evaluate(img=>img.decode());
  await p.evaluate(()=>document.fonts.ready);
  const key=p.locator('[data-dispatch]');
  const action=el=>phone?el.tap():el.press('Enter');
  const record=await p.evaluate(()=>{
   window.samples=[];
   const board=document.querySelector('[data-road]');
   const van=board.querySelector('[data-van]'),trip=board.querySelector('[data-trip]');
   const sample=t=>{
    if(board.dataset.stage!=='ready'){
     const {e,f}=van.transform.baseVal.getItem(0).matrix;
     window.samples.push({t,e,f,n:Number(trip.getAttribute('stroke-dashoffset'))});
     if(board.dataset.stage==='arrived')return;
    }
    requestAnimationFrame(sample);
   };
   requestAnimationFrame(sample);
   return board.querySelector('[data-ink-copy]').currentSrc;
  });
  await action(key);
  await p.waitForSelector('[data-road][data-stage="arrived"]');
  await p.waitForTimeout(125);
  const after=await p.locator('[data-ink-copy]').evaluate(async img=>{await img.decode();return img.currentSrc});
  assert.ok(after.startsWith('data:image/svg')&&after!==record);
  const samples=await p.evaluate(()=>window.samples);
  assert.ok(samples.length>25);
  assert.ok(Math.min(...samples.map(s=>s.f))<148);
  assert.equal(samples.at(-1).e,320);assert.equal(samples.at(-1).n,0);
  const intervals=samples.slice(1).map((s,i)=>{
    assert.ok(s.e>=samples[i].e-.4,'forward only');
    assert.ok(s.n<=samples[i].n,'continuous route');
    return s.t-samples[i].t;
  }).sort((a,b)=>a-b);
  const at=q=>intervals[Math.floor(q*(intervals.length-1))].toFixed(1);
  console.log(width+'×'+height,intervals.length,'trip intervals',at(.5),'median',at(.95),'p95',at(1),'maximum. Van and reflection arrived.');
  await action(key);await action(key);
  await p.waitForTimeout(310);
  await action(p.locator('[data-light=platform]'));await p.waitForTimeout(310);
  assert.equal(await p.locator('[data-road]').getAttribute('data-stage'),'ready');
  await p.goBack();await p.waitForSelector('[data-light=trucks][aria-pressed=true]');
  assert.equal(await p.locator('[data-road]').getAttribute('data-stage'),'ready');
  await action(p.locator('[data-switch]'));await p.waitForSelector('html[data-world=day]');await p.waitForTimeout(780);
  const measure=p.locator('[data-proof=length]');
  await measure.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await measure.locator('img[src]').evaluate(img=>img.decode());
  const values=()=>measure.locator('[data-pixels]').allInnerTexts();
  assert.deepEqual(await values(),['13,080','8,309']);
  await action(measure.locator('[data-pick="1"]'));
  for(const h of [height,phone?664:768,phone?735:990,height]){
   await p.setViewportSize({width,height:h});
   await p.waitForFunction(x=>document.querySelector('[data-explanation]').textContent.includes(String(x)),h);
   assert.deepEqual(await values(),[13080,8309].map(n=>(n/h).toFixed(1)));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  await measure.locator('[data-turn]').press('ArrowLeft');
  assert.deepEqual(await values(),['13,080','8,309']);
  console.log(width,'live height changes and pixel reset passed');
  await c.close();
 }
}finally{await b.close()}
console.log({issues});
assert.deepEqual(issues,[]);
