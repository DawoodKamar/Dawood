// Exercise the live lake without screenshot or navigation work during measurements.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
const cli = realpathSync(execFileSync('which', ['playwright-cli'], {encoding:'utf8'}).trim());
const { chromium } = createRequire(cli)('playwright-core');
const browser = await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin = process.argv[2] || 'http://127.0.0.1:4321';
try {
  for (const [width,height,scale] of [[390,844,1],[390,844,3],[1440,900,1]]) {
    const ctx = await browser.newContext({ viewport:{width,height}, deviceScaleFactor:scale, hasTouch:true, isMobile:width<500 });
    const p = await ctx.newPage();
    p.on('pageerror', err => console.error(err));
    if (process.env.KITE_NO_HMR) await p.routeWebSocket('**/*', () => {});
    await p.goto(origin + '/lab/r7/kite/v10/');
    await p.waitForSelector('.water.ready');
    await p.waitForTimeout(2400);
    await p.evaluate(() => {
      window.marks = [];
      function frame(t) { window.marks.push(t); requestAnimationFrame(frame); }
      requestAnimationFrame(frame);
    });
    const stats = async label => {
      const report = await p.evaluate(()=>{
        const times = window.marks.splice(0);
        const frames = times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
        const percentile = q => frames[Math.floor(q*(frames.length-1))]?.toFixed(1);
        const late = times.slice(1).flatMap((t,i)=>t-times[i]>33 ? [Math.round(t-times[0])] : []);
        return { frames:frames.length, median:percentile(.5), p95:percentile(.95), max:percentile(1), late };
      });
      console.log(width+'@'+scale, label, report);
    };
    const water = await p.locator('[data-water]').boundingBox();
    const x = Math.round(water.width*.42);
    const y = Math.round(water.y+water.height*.38);
    await p.waitForTimeout(1000);
    await stats('idle');
    await p.touchscreen.tap(x,y);
    await p.waitForTimeout(1200);
    await stats('first touch');
    const cdp = await ctx.newCDPSession(p);
    for(let i=0;i<26;i++) {
      await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===25?'touchEnd':'touchMove',touchPoints:i===25?[]:[{x:x*.5+x*1.4*i/25,y}]});
    }
    await p.waitForTimeout(800);
    await stats('drag');
    for(const name of ['sunset','sunrise']) {
      const rect = await p.locator('[data-switch]').boundingBox();
      await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
      await p.waitForTimeout(1360);
      await stats(name);
      const actual = await p.locator('html').getAttribute('data-world');
      if (actual !== (name==='sunset'?'night':'day')) throw Error('Missed '+name+' at '+width+'@'+scale);
      console.log(actual);
    }
    if (process.env.KITE_EXTENDED) {
      for(const gesture of ['tap','drag']) {
        const sun = await p.locator('[data-sun]').boundingBox();
        const x = sun.x+sun.width*.5, y = sun.y+sun.height*.5;
        if (gesture==='tap') await p.touchscreen.tap(x,y);
        else {
          for(let i=0;i<17;i++) await cdp.send('Input.dispatchTouchEvent',{
            type:i===0?'touchStart':i===16?'touchEnd':'touchMove',
            touchPoints:i===16?[]:[{x,y:y+6*i}],
          });
        }
        await p.waitForTimeout(1360);
        await stats('sun '+gesture);
        if (await p.locator('html').getAttribute('data-world')!=='night') throw Error('Sun '+gesture+' missed');
        const back = await p.locator('[data-switch]').boundingBox();
        await p.touchscreen.tap(back.x+back.width/2,back.y+back.height/2);
        await p.waitForTimeout(1360);
        await stats('return after '+gesture);
        if (await p.locator('html').getAttribute('data-world')!=='day') throw Error('Return after '+gesture+' missed');
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); }
