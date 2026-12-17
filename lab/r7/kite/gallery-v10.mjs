// Check the actual previews through each of the four in-place groups, including
// the photos and the direct routes that survive a reload or a trip to the CV.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin=process.argv[2]||'http://127.0.0.1:4321';
const home=origin+'/lab/r7/kite/v10/';
const catalog=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v8/examples.json',import.meta.url)));
const captures=JSON.parse(readFileSync(new URL('../../r8/wren/raw/index.json',import.meta.url)));
const issues=[];
try {
 const p=await b.newPage({viewport:{width:360,height:640},isMobile:true,deviceScaleFactor:3,hasTouch:true,reducedMotion:'reduce'});
 if(process.env.KITE_NO_HMR)await p.routeWebSocket('**/*',()=>{});
 p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())});
 p.on('pageerror',e=>issues.push(e.message));
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
 p.setDefaultTimeout(6000);
 await p.goto(home);
 await p.waitForSelector('.water.ready');
 const seen=new Set();
 for(const [key,entries] of Object.entries(catalog)){
  const group=p.locator('[data-section='+key+']');
  await group.scrollIntoViewIfNeeded();
  await group.locator('img[src]').evaluate(img=>img.decode());
  await group.locator('.group-name').tap();
  await p.waitForSelector('[data-gallery]:not([hidden])');
  assert.equal(await group.getAttribute('aria-expanded'),'true');
  for(const [i,page] of entries.entries()){
   if(i)await p.locator('[data-more]').tap();
   await p.waitForSelector('[data-gallery] .paper:not([aria-busy]) img');
   const r=await p.evaluate(async()=>{
    const link=document.querySelector('[data-gallery] .visit');
    const img=document.querySelector('[data-gallery] img');
    await img.decode();
    const controls=[...document.querySelectorAll('[data-gallery] :is(button,a)')];
    const hits=controls.every(c=>{
     const r=c.getBoundingClientRect();
     return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&r.width>=44&&r.height>=44&&c.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
    return {hits,path:link.pathname,id:img.src.split('/').at(-1),title:img.alt,host:link.hostname,px:img.naturalWidth};
   });
   assert.equal(r.path,page.path);
   assert.equal(r.host,'squirro.com');
   assert.equal(r.id,page.i+'.webp');
   assert.equal(r.title,page.title);
   assert.equal(r.px,1280);
   assert.equal(r.hits,true,key+' control placement '+page.i);
   assert.equal(seen.has(r.path),false);
   seen.add(r.path);
   const original=Object.entries(captures).find(([,e])=>e.i===page.i);
   assert.equal(original[1].status,200);
   const afterRedirect={214:'/squirro-blog/what-is-retrieval-augmented-generation-rag',237:'/squirro-blog/ai-safety-guardrails'};
   assert.equal(afterRedirect[page.i]??new URL(original[0]).pathname,r.path);
  }
  await p.locator('[data-close]').tap();
  console.log(key,entries.length,'previews decoded, links match source paths, controls reachable');
 }
 console.log(seen.size,'unique examples');
 for(const [photo,project] of [['opera','run'],['stack','server'],['oldtown','sites']]){
  await p.goto(home+'?photo='+photo+'&view=night&project='+project);
  const check=async ()=>{
   await p.waitForSelector('html[data-world=night] [data-exhibit='+project+']:not([hidden])');
   assert.equal(await p.locator('html').getAttribute('data-photo'),photo);
   const src=await p.locator('img.picture').evaluate(async el=>{await el.decode();return el.currentSrc});
   assert.ok(src.includes((photo==='oldtown'?'spires':photo)+'-phone.webp'));
  };
  await check();await p.reload();await check();
  await p.locator('#projects a[href$="/cv/"]').tap();
  await p.waitForURL(home+'cv/');
  await p.goBack();await check();
  if(project==='sites')await p.locator('[data-site-image]:visible img').evaluate(img=>img.decode());
  await p.locator('[data-switch]').tap();await p.waitForSelector('html[data-world=day]');
  assert.equal(p.url(),home+'?photo='+photo);
  console.log(photo,project,'direct link, reload, CV, Back, day return passed');
 }
 assert.deepEqual(issues,[]);
 console.log({issues});
}finally{await b.close()}




