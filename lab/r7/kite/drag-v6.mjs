// Repeat a drag with a phase readout so individual delays are attributable.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import assert from 'node:assert/strict';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const site=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/'+(process.env.KITE_REF||'v6')+'/';
try{
 const c=await browser.newContext({viewport:{width:1440,height:900},isMobile:false,hasTouch:true});
 const p=await c.newPage();
 const cdp=await c.newCDPSession(p);
 await p.routeWebSocket('**/*',()=>{});
 await p.goto(site);
 await p.waitForSelector('.water.ready');
 if(process.env.KITE_TEST_CSS)await p.addStyleTag({content:process.env.KITE_TEST_CSS});
 await p.waitForTimeout(2000);
 await p.evaluate(()=>{
  const clip=document.querySelector('.nocturne').getAnimations()[0];
  window.samples=[];window.slow=[];
  const frame=t=>{samples.push({t,where:Math.round(100*clip.currentTime/1080),world:document.documentElement.dataset.world});requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  for (const type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type)){
   new PerformanceObserver(list=>list.getEntries().forEach(e=>slow.push({type:e.entryType,duration:Math.round(e.duration),scripts:e.scripts?.map(s=>s.sourceFunctionName)}))).observe({type})
  }
 });
 for(let i=0;i<Number(process.env.KITE_RUNS||7);i++){
  const sun=await p.locator('[data-sun]').boundingBox();
  const x=sun.x+sun.width/2,y=sun.y+sun.height/2;
  await p.evaluate(()=>{samples.length=0;slow.length=0});
  for(let n=0;n<17;n++)await cdp.send('Input.dispatchTouchEvent',{type:n===0?'touchStart':n===16?'touchEnd':'touchMove',touchPoints:n===16?[]:[{x,y:y+6*n}]});
  await p.waitForTimeout(1300);
  const times=await p.evaluate(()=>{
   const diffs=samples.slice(1).map(({t,where,world},j)=>({duration:Number((t-samples[j].t).toFixed(1)),where,world})).sort((a,b)=>a.duration-b.duration);
   return {n:diffs.length,p95:diffs[Math.floor(.95*(diffs.length-1))].duration,max:diffs.at(-1).duration,late:diffs.filter(e=>e.duration>25),slow};
  });
  assert.equal(await p.locator('html').getAttribute('data-world'),'night');
  console.log('Pass',i+1,JSON.stringify(times));
  await p.locator('[data-switch]').tap();
  await p.waitForTimeout(1170);
 }
 await c.close();
}finally{await browser.close()}
