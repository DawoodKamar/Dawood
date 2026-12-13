import {browser,open,out,load,slide,version,url} from './browser.mjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const b=await browser();
for(const size of process.argv.length>3?process.argv.slice(3):[390,1440]){
  const w=Number(size),phone=w<500,h=phone?844:900;
  const dir=out+'/motion';
  fs.mkdirSync(dir,{recursive:true});
  const {c,p,problems}=await open(b,w,h,{recordVideo:{dir,size:{width:w,height:h}}});
  const video=p.video();
  const elapsed=()=>+((performance.now()-ts)/1000).toFixed(2);
  const events=[];
  const log=name=>events.push([name,elapsed()]);
  const wait=t=>p.waitForTimeout(t);
  const press=sel=>phone?p.locator(sel).tap():p.locator(sel).click();
  p.setDefaultTimeout(6000);
  async function scrollTo(sel,frac=0,ms=950) {
    log(sel);
    await p.evaluate(async ([sel,frac,ms])=>{
      const el=document.querySelector(sel);
      if(!el)return;
      const from=scrollY,to=Math.min(document.body.scrollHeight-innerHeight,Math.max(0,from+el.getBoundingClientRect().top-innerHeight*frac));
      const start=performance.now();
      await new Promise(resolve=>{
        const tick=now=>{
          const p=Math.min(1,Math.max(0,(now-start)/ms));
          window.scrollTo(0,from+(to-from)*p*p*(3-2*p));
          if(p<1)requestAnimationFrame(tick);else resolve();
        };requestAnimationFrame(tick);
      });
    },[sel,frac,ms]);
  }
  const ts=performance.now();
  try{
    log('load');await load(p);
    await wait(1270);
    log('turn');await slide(p,'[data-wheel]',.94,.06,22,18);await wait(540);
    await press('[data-count="24"]');await wait(540);
    await press('[data-count="51"]');await wait(620);
    await scrollTo('#work',-.06,1230);await wait(480);
    await slide(p,'[data-paper]',.07,.94,18,18);await wait(400);await press('[data-edge="1"]');await wait(500);
    if(await p.locator('[data-hotspot]').count()){
      log('form');await press('[data-hotspot]');await wait(840);
      if(await p.locator('[data-reader]').count()){
        log('read');await press('[data-files]');await wait(1040);
        await press('[data-reader-demo]');await wait(680);
        await press('[data-reader-demo]');await wait(700);
        await press('[data-close]');await wait(380);
      }
      await press('[data-demo]');await wait(560);
    }
    await scrollTo('.production',phone?.035:.04,1420);await wait(500);
    if(await p.locator('[data-stage]').count()){
      log('inspect');
      await press('.proof button:first-child');await wait(650);
      await press('.proof button:nth-child(3)');await wait(600);
      await slide(p,'.proof',.61,.96,12,16);await wait(530);
    }
    await scrollTo('#release',phone?-.037:.03,1420);await wait(410);
    log('test');await press('[data-run]');
    await p.waitForFunction(()=>!document.querySelector('[data-run]').getAttribute('aria-disabled'));await wait(600);
    if(!phone)await p.mouse.move(300,200);
    if(await p.locator('.wall').count()){
      await scrollTo('[data-lens]',phone?.58:.45,1820);
      log('reel');
      await wait(460);
      await scrollTo('[data-lens]',phone?.094:.11,1370);await wait(570);
    }else{await scrollTo('[data-lens]',phone?.094:.11,1730);await wait(490)}
    log('door');await press('[data-door="workshop"]');
    await p.waitForURL('**/lab/r3/workshop/');await wait(1750);
    log('back');await press('.r3-back[data-back]');await p.waitForURL('**/lab/r5/vega/'+version+'/**');await wait(1420);
    await scrollTo('#contact',.015,1200);await wait(590);
    await p.locator('[name="name"]').focus();await wait(420);log('end');
  }catch(e){console.log('failed',e);problems.push(e.message)}
  await c.close();
  const name=dir+'/'+w;
  fs.renameSync(await video.path(),name+'.webm');
  fs.writeFileSync(name+'-run.json',JSON.stringify({events,problems},null,2));
  console.log(version,w,events,problems);
  execFileSync('ffmpeg',['-threads','2','-loglevel','error','-y','-i',name+'.webm','-vf','fps=4,scale='+(phone?200:396)+':-1,tile=4x4:padding=4:color=gray','-threads','2',name+'-sheet-%02d.jpg']);
}
await b.close();
