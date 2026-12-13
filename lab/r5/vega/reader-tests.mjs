import {browser, open, load, visit, out} from './browser.mjs';
import {writeFileSync} from 'node:fs';
const b=await browser(),runs=[];
try {
  for(const [w,h,reduced] of [[390,844,false],[360,640,true],[568,320,false],[820,844,true],[1440,900,false],[1920,1080,true]]){
    const touch=w<1024;
    const {p,c,problems}=await open(b,w,h,{hasTouch:touch,isMobile:touch,reducedMotion:reduced?'reduce':'no-preference'});
    const test=(flag,why)=>{if(!flag)problems.push(why)};
    const run={w,h,problems,proofs:[]};runs.push(run);
    const tap=async selector=>p.locator(selector)[touch?'tap':'click']();
    const pause=()=>p.waitForTimeout(reduced?35:350);
    p.setDefaultTimeout(4400);
    try {
      await load(p);await visit(p,'#work');await pause();
      for(const state of ['form','dec','may']){
        if(state==='form')await tap('[data-demo]');
        else await tap('[data-edge="'+(state==='dec'?1:0)+'"]');
        await pause();
        const link=p.locator('[data-files]');
        await link.scrollIntoViewIfNeeded();
        const start=await p.evaluate(()=>scrollY);
        if(state==='dec'){await link.focus();await p.keyboard.press('Enter')}
        else await tap('[data-files]');
        await p.locator('[data-reader][open] img').evaluate(img=>img.decode());
        await pause();
        const detail=await p.evaluate(()=>{
          const view=document.querySelector('.reader-view');
          const image=view.querySelector('img');
          return {image:image.getAttribute('src'),title:document.querySelector('#reader-title').innerText.replace(/\s+/g,' '),
            source:image.naturalWidth,width:image.offsetWidth,height:image.offsetHeight,
            x:view.scrollLeft,y:view.scrollTop,overflow:document.documentElement.scrollWidth-innerWidth,
            fit:!document.querySelector('[data-fit]').hidden,focus:document.activeElement.className,
            bar:[...document.querySelectorAll('.reader-bar button:not([hidden])')].map(b=>[b.offsetWidth,b.offsetHeight])}
        });
        run.proofs.push({state,detail});
        test(detail.title==={form:'December 2024 Form screenshot',dec:'December 2024 Homepage screenshot',may:'May 2024 Homepage screenshot'}[state],'Wrong title');
        test(detail.source===1440&&!detail.overflow,'Full file and no overflow');
        test(detail.bar.every(([x,y])=>x>=44&&y>=44),'Small reader target');
        test(detail.focus==='reader-view','Initial reader focus');
        if(state==='form'||w===390)await p.screenshot({path:out+'/'+w+'-read-'+state+'.png'});
        if(detail.fit){
          await tap('[data-fit]');
          const inside=await p.locator('.reader-view').evaluate(v=>v.scrollWidth<=v.clientWidth+1&&v.scrollHeight<=v.clientHeight+1);
          test(inside,'Fit region');
          if(w===390&&state==='form')await p.screenshot({path:out+'/390-read-fit.png'});
          await tap('[data-fit]');
          test(await p.locator('.reader-view img').evaluate(e=>e.offsetWidth)===detail.width,'Detail scale');
        }
        if(state==='dec'){
          await tap('[data-reader-demo]');
          await p.locator('.reader-view img').evaluate(img=>img.decode());
          test((await p.locator('.reader-view img').getAttribute('src')).includes('modal-demo-form'),'Detail replay');
          await tap('[data-reader-demo]');
          test(!(await p.locator('.reader-view img').getAttribute('src')).includes('modal-demo-form'),'Detail close');
          await tap('[data-close]');
        }
        else await p.keyboard.press('Escape');
        await p.waitForTimeout(95);
        const returned=await p.evaluate(()=>({y:scrollY,focus:document.activeElement.hasAttribute('data-files'),
          replay:document.querySelector('[data-archive]').dataset.modal==='true',open:!!document.querySelector('dialog[open]')}));
        test(Math.abs(returned.y-start)<2&&returned.focus&&!returned.open,'Return to trigger');
        test(returned.replay===(state==='form'),'Keep replay on return');
        run.proofs.at(-1).return={start,...returned};
        if(state==='form'){await p.keyboard.press('Escape');await pause()}
      }
    } catch(e){problems.push(e.message)}
    finally{await c.close()}
    console.log(w,h,problems,run.proofs.map(({detail})=>[detail.width,detail.height,detail.x,detail.y]));
  }
}finally{await b.close()}
writeFileSync(out+'/reader.json',JSON.stringify(runs,null,2));
if(runs.some(r=>r.problems.length))process.exitCode=1;
