// A complete day scroll on the local site under CPU throttling. Keep the
// large previews out of the waterfall until a specific page is selected.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const home=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
try {
 for(const [width,height,scale] of [[390,664,3],[1440,900,1]]){
  const p=await browser.newPage({isMobile:width<500,hasTouch:width<500,viewport:{width,height},deviceScaleFactor:scale});
  await p.routeWebSocket('**/*',()=>{});
  const previews=[];
  p.on('request',r=>{if(r.url().includes('/scale/pages/'))previews.push(r.url())});
  const cdp=await p.context().newCDPSession(p);
  await p.goto(home);await p.waitForSelector('.water.ready');await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(2190);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const result=await p.evaluate(async()=>{
   const tasks=[],shifts=[],times=[];
   new PerformanceObserver(items=>items.getEntries().forEach(e=>tasks.push(e.duration))).observe({type:'longtask'});
   new PerformanceObserver(items=>items.getEntries().filter(e=>!e.hadRecentInput).forEach(e=>shifts.push(e.value))).observe({type:'layout-shift'});
   const height=document.documentElement.scrollHeight;
   await new Promise(resolve=>{
    let n=0;
    const scroll=t=>{
     times.push(t);
     const y=Math.round(n*(height-innerHeight)/220);
     scrollTo({top:y,behavior:'instant'});
     if(n++>=220)resolve();else requestAnimationFrame(scroll);
    };
    requestAnimationFrame(scroll);
   });
   await new Promise(r=>setTimeout(r,250));
   const diffs=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
   const pct=q=>Number(diffs[Math.floor((diffs.length-1)*q)].toFixed(1));
   const seen=[...document.querySelectorAll('.wall .pages img, [data-proof] [data-leaf]:not([hidden]) img,[data-proof=length] img,[data-frame="0"] img')];
   return {height,end:document.documentElement.scrollHeight,images:seen.length,missing:seen.filter(img=>!img.naturalWidth).length,shifts,tasks,frames:diffs.length,median:pct(.5),p95:pct(.95),max:pct(1)};
  });
  console.log(width+'×'+height+' @'+scale+' 4x CPU throttling',JSON.stringify(result),previews.length,'individual previews requested on scroll');
  assert.equal(result.missing,0);assert.equal(result.height,result.end);assert.equal(previews.length,0);
  await p.close();
 }
}finally{await browser.close()}


