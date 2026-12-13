import {browser,open,load,out,version} from './browser.mjs';
import fs from 'node:fs';
const b=await browser(),logs=[];
for(const dims of [[360,640],[390,844],[412,915],[820,1180],[1024,768],[1440,900]]){
  const [w,h]=dims;
  const {c,p,problems}=await open(b,w,h);
  p.setDefaultTimeout(5000);
  const log={w,h,problems};logs.push(log);
  try{
    await load(p);
    await p.waitForTimeout(950);
    const link=p.locator('a[href="#work"]:visible').first();
    if(w<815)await link.tap();else await link.click();
    await p.waitForTimeout(885);
    const a=p.locator('[data-paper]');
    log.paper=await a.getAttribute('aria-valuenow');
    log.spot=await p.locator('[data-hotspot]').isVisible();
    log.landing=await p.evaluate(()=>({top:document.querySelector('#work').getBoundingClientRect().top,focus:document.activeElement.className,scrollY:scrollY}));
    if(log.paper!=='100'||!log.spot)problems.push('Initial replay not available');
    if(w===390||w===1440)await p.screenshot({path:out+'/'+w+'-landing.png'});
    if(log.spot){
      const tap=w<815?'tap':'click';await p.locator('[data-hotspot]')[tap]();
      await p.waitForTimeout(420);
      log.replay=await p.locator('[data-archive]').getAttribute('data-modal');
      if(log.replay!=='true')problems.push('Demo did not appear');
      await p.keyboard.press('Escape');
    }
  }catch(e){problems.push(e.message)}
  console.log(version,log);
  await c.close()
}
await b.close();fs.writeFileSync(out+'/deep-links.json',JSON.stringify(logs,null,2)+'\n');
if(logs.some(r=>r.problems.length))process.exitCode=1;
