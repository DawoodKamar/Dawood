// Count actual worker frames or canvas writes. A label alone cannot prove
// the lake has stopped. The test instrumentation only exists in this browser.
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const url=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const issues=[];
try{
 for(const [width,height,mode,local] of [[360,640,false,false],[390,664,true,false],[390,844,false,true],[1440,900,false,false],[1440,900,true,true]]){
  const touch=width<500;
  const c=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?3:1,reducedMotion:mode?'reduce':'no-preference'});
  const p=await c.newPage();
  await p.routeWebSocket('**/*',()=>{});
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
  p.setDefaultTimeout(5500);
  await p.addInitScript(local=>{
   window.paints=0;
   if(local) window.Worker=undefined;
   else{
    const post=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(message,...rest){
     if(message?.tick)window.paints++;
     return post.call(this,message,...rest);
    };
   }
   const paint=CanvasRenderingContext2D.prototype.putImageData;
   CanvasRenderingContext2D.prototype.putImageData=function(...args){
    if(this.canvas.matches?.('[data-water] canvas'))window.paints++;
    return paint.apply(this,args);
   };
  },local);
  const pause=p.locator('footer [data-pause]');
  const to=async top=>{await p.evaluate(top=>scrollTo({top:top?0:document.documentElement.scrollHeight,behavior:'instant'}),top);await p.waitForTimeout(210)};
  const measure=async moving=>{
   await p.waitForTimeout(110);
   const before=await p.evaluate(()=>window.paints);
   await p.waitForTimeout(340);
   const count=await p.evaluate(()=>window.paints)-before;
   if(moving)assert.ok(count>=3,width+' expected movement, got '+count);
   else assert.equal(count,0,width+' still water');
   return count;
  };
  const action=async el=>touch?el.tap():el.press('Enter');
  const flip=async stopped=>{
   assert.equal(await pause.innerText(),stopped?'Start the water':'Stop the water');
   await action(pause);
   assert.equal(await pause.innerText(),stopped?'Stop the water':'Start the water');
   assert.equal(await p.locator('[data-water] button').isDisabled(),!stopped);
   if(!touch)assert.ok(await pause.evaluate(el=>document.activeElement===el));
  };
  await p.goto(url);
  await p.waitForSelector('.water.ready');
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('[data-water] canvas').getAttribute('data-engine'),local?'local':'worker');
  assert.equal(await p.locator('[data-pause]').count(),1);
  assert.equal(await p.locator('.scene [data-pause], .scene .pause').count(),0);
  assert.ok((await pause.boundingBox()).y>height);
  assert.equal(await p.locator('[data-water] button').isDisabled(),mode);
  await p.waitForTimeout(500);
  const active=await measure(!mode);
  await to(false);
  if(!touch){
   await p.locator('footer .footlinks a').focus();
   await p.keyboard.press('Shift+Tab');
   assert.ok(await pause.evaluate(el=>el===document.activeElement));
  }
  const away=await measure(false);
  await flip(mode);
  await measure(false);
  await to(true);
  const toggled=await measure(mode);
  await action(p.locator('[data-switch]'));
  await p.waitForSelector('html[data-world=night]');
  if(!mode)await p.waitForTimeout(1000);
  assert.equal(await p.locator('.scene [data-pause]').count(),0);
  assert.ok((await pause.boundingBox()).y>height);
  const night=await measure(mode);
  await to(false);
  await measure(false);
  await flip(!mode);
  await to(true);
  const restored=await measure(!mode);
  // Escape resets the active trip before a second Escape returns to the lake.
  await action(p.locator('[data-light=trucks]'));
  await p.waitForTimeout(275);
  const send=p.locator('[data-dispatch]');
  await action(send);
  await send.press('Escape');
  await p.waitForTimeout(180);
  assert.equal(await p.locator('html').getAttribute('data-world'),'night');
  assert.equal(await p.locator('[data-road]').getAttribute('data-stage'),'ready');
  await send.press('Escape');
  await p.waitForSelector('html[data-world=day]');
  if(!mode)await p.waitForTimeout(790);
  // Run a transition while the visitor scrolls past the lake.
  await action(p.locator('[data-switch]'));
  await to(false);
  await measure(false);
  await p.waitForSelector('html[data-world=night]');
  await to(true);
  if(!mode)await p.waitForTimeout(730);
  await p.emulateMedia({reducedMotion:mode?'no-preference':'reduce'});
  const changed=await measure(mode);
  await p.emulateMedia({reducedMotion:mode?'reduce':'no-preference'});
  await measure(!mode);
  console.log(width+'×'+height,local?'local':'worker',mode?'reduced':'standard',{active,away,toggled,night,restored,changed});
  await c.close();
 }
}finally{await b.close()}
console.log({issues});
assert.deepEqual(issues,[]);

