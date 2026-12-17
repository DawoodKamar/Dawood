// All three waterfronts, changing mobile chrome, main-thread water and no-JS reading.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import assert from 'node:assert/strict';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const root=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const sizes=[[390,844],[390,664],[390,735],[390,844],[375,667],[360,640],[430,932],[720,760],[721,760],[960,800],[1440,900],[1920,1080],[390,844]];
const issues=[];
try {
 for (const photo of ['opera','stack','oldtown']) {
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce'});
  const p=await c.newPage();await p.routeWebSocket('**/*',()=>{});
  p.on('pageerror',e=>issues.push(e.message));
  await p.goto(root+'?photo='+photo);
  await p.waitForSelector('.water.ready');
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.waitForFunction(([w,h,k])=>{
    const el=document.querySelector('img.picture');
    const plate=document.querySelector('[data-day-plate]');
    return el.complete&&el.currentSrc.includes((k==='oldtown'?'spires':k)+'-')&&el.currentSrc.includes('-phone')===(w<=720)&&
     Math.abs(plate.width-Math.min(w*3,3280))<1&&window.innerHeight===h&&window.innerWidth===w;
   },[width,height,photo],{timeout:4500});
   await p.waitForTimeout(80);
   const day=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect();
    const plate=q('[data-day-plate]'),ctx=plate.getContext('2d');
    const edges=[0,plate.width-2].flatMap(x=>[0,Math.round(plate.height*.26),plate.height-2].map(y=>ctx.getImageData(x,y,1,1).data[3]));
    return {room:Math.round(r('[data-panorama]').top-r('.result').bottom),sun:Math.round(r('[data-water]').top-(r('[data-sun]').top+r('[data-sun]').height/2)),opaque:Math.min(...edges),fit:r('[data-switch]').bottom<=innerHeight+1};
   });
   if(day.room<0||day.sun<20||day.opaque<246||!day.fit)issues.push([photo,width,height,day]);
   await p.locator('[data-switch]').tap();await p.waitForSelector('html[data-world=night]');
   const night=await p.evaluate(()=>{
    const r=s=>document.querySelector(s).getBoundingClientRect();
    const controls=[...document.querySelectorAll('[data-light]'),document.querySelector('[data-switch]')];
    const canTap=controls.every(e=>{
     const rect=e.getBoundingClientRect();
     return rect.top>0&&rect.bottom<=innerHeight&&e.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    });
    const lights=r('.lights'),exit=r('[data-switch]');
    return [Math.round(lights.top),Math.round(lights.bottom),Math.round(exit.bottom),canTap];
   });
   if(!night[3])issues.push([photo,width,height,'unreachable control',night]);
   if(photo==='opera'&&width<500)console.log(width+'×'+height,'day clearance',day.room,'lights',night[0],night[1],'Day job bottom',night[2]);
   await p.locator('[data-switch]').tap();await p.waitForSelector('html[data-world=day]');
   await p.waitForURL(root+'?photo='+photo);
  }
  await c.close();console.log(photo,'resizes passed');
 }
 for(const js of [true,false]){
  const c=await b.newContext({viewport:{width:390,height:664},isMobile:true,hasTouch:true,deviceScaleFactor:3,javaScriptEnabled:js});
  const p=await c.newPage();await p.routeWebSocket('**/*',()=>{});
  p.on('pageerror',e=>issues.push(e.message));
  if(js)await p.addInitScript(()=>{Object.defineProperty(window,'Worker',{value:undefined})});
  await p.goto(root);
  if(js){
   await p.waitForSelector('.water.ready canvas[data-engine=local]');
   await p.bringToFront();
   await p.evaluate(()=>document.fonts.ready);
   const cdp=await c.newCDPSession(p);
   const drag=async (selector,x0,y0,dx,dy)=>{
    const area=await p.locator(selector).boundingBox();
    const x=area.x+area.width*x0,y=area.y+area.height*y0;
    assert.equal(await p.locator(selector).evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[x,y]),true,selector);
    for(let i=0;i<=14;i++)await cdp.send('Input.dispatchTouchEvent',{
     type:i===0?'touchStart':i===14?'touchEnd':'touchMove',touchPoints:i===14?[]:[{x:x+dx*i/13,y:y+dy*i/13}]
    });
   };
   await drag('[data-water] button',.37,.18,112,0);
   await drag('[data-sun]',.5,.5,0,56);
   await p.waitForSelector('html[data-world=night]');
   await p.waitForTimeout(650);
   await p.locator('[data-light=run]').press('ArrowRight');
   await p.waitForSelector('[data-light=server][aria-pressed=true]');
   await p.locator('[data-switch]').tap();await p.waitForSelector('html[data-world=day]');
   console.log('Local canvas, water drag, draggable sunset, arrow navigation and return passed');
  }else{
   assert.equal(await p.locator('article[data-exhibit]:visible').count(),6);
   assert.ok((await p.locator('body').innerText()).includes('How I got here'));
   assert.equal(await p.locator('form:visible').count(),1);
   assert.equal(await p.locator('[data-ink-note] .aside:visible,.annotation:visible').count(),6);
   console.log('No JS, all six notes, six projects and form present');
  }
  await c.close();
 }
}finally{await b.close()}
console.log(JSON.stringify({issues}));
assert.equal(issues.length,0);


