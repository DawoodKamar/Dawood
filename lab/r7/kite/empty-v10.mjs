// Render the actual v10 page with the empty published collection. The
// short-lived local fixture is removed even when the test fails.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,unlinkSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const dir=fileURLToPath(new URL('../../../src/pages/lab/r7/kite/v10/',import.meta.url));
const out=fileURLToPath(new URL('screens/v10/',import.meta.url));
const file=dir+'test-empty-posts.astro';
const source=readFileSync(dir+'index.astro','utf8').replace('posts={await getPosts()}','posts={[]}');
const origin=process.argv[2]||'http://127.0.0.1:4321';
const path=origin+'/lab/r7/kite/v10/test-empty-posts/';
const browser=await chromium.launch();
writeFileSync(file,source,{flag:'wx'});
try{
 for(const [width,height] of [[390,664],[360,640],[390,844],[1440,900]]){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?3:1,reducedMotion:'reduce'});
  await p.routeWebSocket('**/*',()=>{});
  p.setDefaultTimeout(5700);
  let response;
  for(let retry=0;retry<8;retry++){
   response=await p.goto(path);
   if(response.status()!==404)break;
   await p.waitForTimeout(320);
  }
  assert.equal(response.status(),200);
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForSelector('html[data-world=day]');
  assert.equal(await p.locator('.posts,.draft').count(),0);
  assert.equal(await p.locator('#thoughts').count(),1);
  assert.equal(await p.locator('#contact #thoughts').count(),1);
  const link=p.locator('#day a[href="#thoughts"]');
  if(mobile)await link.tap();else await link.press('Enter');
  await p.waitForURL(path+'#thoughts');
  const note=p.locator('#thoughts');
  await p.waitForFunction(()=>document.querySelector('#thoughts').getBoundingClientRect().bottom<=innerHeight);
  const rect=await note.boundingBox();
  assert.match(await note.innerText(),/working on my first piece/i);
  assert.ok(rect.y>=0&&rect.height<132&&rect.y+rect.height<height,'compact note on screen');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  await p.locator('#contact').evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-42,behavior:'instant'}));
  await p.screenshot({path:out+'published-contact-'+width+'x'+height+'.png',scale:'css'});
  console.log(width,height,'anchor in contact, no drafts or duplicate heading, note height',Math.round(rect.height));
  await p.close();
 }
}finally{unlinkSync(file);await browser.close()}


