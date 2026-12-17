// Two genuine campaign messages, the old and new primary links, and an
// example of the same agent page as a person and a crawler encounter it.
import {createRequire} from 'node:module';
import {realpathSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const lab=fileURLToPath(new URL('./',import.meta.url));
const originals=lab+'../../r3/research/squirro-wayback/';
const edition=lab+'../../../public/lab/r7/kite/v9/market/';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch();
try{
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  const url='https://squirro.com/agent-catalog/employee-policy-benefits-faq-agent';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(500);
  const source=await page.evaluate(()=>[...document.querySelectorAll('[type="application/ld+json"]')]
    .flatMap(el=>JSON.parse(el.textContent)['@graph']||[]).find(g=>g['@type']==='ItemPage'));
  const excerpt={'@type':source['@type'],description:source.description};
  assert.ok(excerpt.description.startsWith('An HR assistant that answers policy'));
  console.log(url,excerpt);
  writeFileSync(lab+'../../../src/lab/r7/kite/v9/hr.json',JSON.stringify(excerpt,null,2)+'\n');
  const headline=await page.locator('h1').first().boundingBox();
  assert.ok(headline.y>220 && headline.y+headline.height<410,'Inspect the new page layout');
  await page.screenshot({path:lab+'v9-assets/agent-3x.png',scale:'device'});
  await sharp(lab+'v9-assets/agent-3x.png').extract({left:6*3,top:176*3,width:378*3,height:228*3})
    .webp({quality:95}).toFile(edition+'agent.webp');
}finally{await browser.close()}
// Preserve the pixels and exclude unrelated buttons or content at either edge.
for (const [name,path,left,width,height] of [
  ['dec',originals+'home-2024-12.png',1030,186,53],
  ['aug',originals+'home-2026-08.png',676,331,37],
  ['platform',edition+'../../v7/market/try-before.webp',17,242,101],
  ['center',edition+'../../v7/market/try-after.webp',18,264,107],
]) {
  await sharp(path).extract({left,top:0,width,height})
    .webp({lossless:true}).toFile(edition+name+'.webp');
}
