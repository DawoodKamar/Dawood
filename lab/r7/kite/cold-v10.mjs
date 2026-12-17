// Start every sun drag in a fresh context, while the pen is still writing.
// Use the same Chromium flags and CDP touches as frames-v10.mjs.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import assert from 'node:assert/strict';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const site=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const runs=Number(process.env.KITE_RUNS||3);
const list=[];
for(let i=0;i<Number(process.env.KITE_PHONE_RUNS||1);i++)list.push([390,664,3,'touch'],[375,667,3,'touch']);
for(let i=0;i<runs;i++)list.push([1440,900,1,'touch'],[1440,900,1,'mouse']);
try {
  for(const [width,height,deviceScaleFactor,gesture] of list) {
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor,hasTouch:gesture==='touch',isMobile:width<500});
    const p=await ctx.newPage();
    const cdp=await ctx.newCDPSession(p);
    p.on('pageerror',e=>{throw e});
    if(process.env.KITE_NO_HMR)await p.routeWebSocket('**/*',()=>{});
    await p.goto(site,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.water.ready');
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(275);
    const sun=await p.locator('[data-sun]').boundingBox();
    const x=sun.x+sun.width/2,y=sun.y+sun.height/2;
    const water=await p.locator('[data-water]').boundingBox();
    const distance=Math.max(18,(water.y-y)*.85);
    if(gesture==='mouse') await p.mouse.move(x,y);
    const start=await p.evaluate(()=>{
      window.framesLog=[];window.longTasks=[];
      new PerformanceObserver(list=>{
        window.longTasks.push(...list.getEntries().map(entry=>Math.round(entry.duration)))
      }).observe({type:'longtask'});
      function record(t){window.framesLog.push(t);requestAnimationFrame(record)}
      requestAnimationFrame(record);
      return Math.round(performance.now());
    });
    const stats=async label=>{
      const numbers=await p.evaluate(()=>{
        const ts=window.framesLog.splice(0);
        const deltas=ts.slice(1).map((t,i)=>t-ts[i]);
        const late=deltas.flatMap((d,i)=>d>25?[Math.round(ts[i+1]-ts[0])]:[]);
        deltas.sort((a,b)=>a-b);
        const at=pct=>Number(deltas[Math.floor((deltas.length-1)*pct)].toFixed(1));
        return {n:deltas.length,median:at(.5),p95:at(.95),max:at(1),late,longTasks:window.longTasks.splice(0)};
      });
      console.log(width+'×'+height,gesture,'at',start+'ms',label,JSON.stringify(numbers));
    };
    if(gesture==='touch'){
      for(let i=0;i<=16;i++)await cdp.send('Input.dispatchTouchEvent',{
        type:i===0?'touchStart':i===16?'touchEnd':'touchMove',touchPoints:i===16?[]:[{x,y:y+distance*i/15}],
      });
    }else {
      await p.mouse.down();
      await p.mouse.move(x,y+distance,{steps:16});
      await p.mouse.up();
    }
    await p.waitForTimeout(1210);
    await stats('drag');
    assert.equal(await p.locator('html').getAttribute('data-world'),'night');
    const next=await p.locator('[data-switch]').boundingBox();
    await (gesture==='mouse'?p.mouse.click(next.x+25,next.y+20):p.touchscreen.tap(next.x+25,next.y+20));
    await p.waitForTimeout(1230);
    await stats('return');
    assert.equal(await p.locator('html').getAttribute('data-world'),'day');
    await ctx.close();
  }
}finally{await browser.close()}

