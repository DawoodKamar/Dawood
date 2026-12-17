// High-resolution previews for v8. Reuse only the four previously inspected
// lists, their public URLs and page ids. No crawling or invented totals.
import {createRequire} from 'node:module';
import {realpathSync, mkdirSync, readFileSync, existsSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const dir=fileURLToPath(new URL('v8-assets/',import.meta.url));
const out=fileURLToPath(new URL('../../../public/lab/r7/kite/v8/scale/pages/',import.meta.url));
const catalog=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v7/examples.json',import.meta.url)));
// The two sitemap aliases below redirect to their respective canonical paths.
const canonical={
 214:'/squirro-blog/what-is-retrieval-augmented-generation-rag',
 237:'/squirro-blog/ai-safety-guardrails',
};
for(const item of Object.values(catalog).flat()){
 item.path=canonical[item.i]??item.path;
 item.title=item.title.replace(/ +,/g,',');
}
const items=Object.entries(catalog).flatMap(([group,entries])=>
 entries.map(({i,path,title},j)=>({i,path,title,j,group})));
assert.equal(items.length,144);assert.equal(new Set(items.map(p=>p.path)).size,144);
writeFileSync(new URL('../../../src/lab/r7/kite/v8/examples.json',import.meta.url),JSON.stringify(catalog,null,1)+'\n');
mkdirSync(dir,{recursive:true});mkdirSync(out,{recursive:true});
const summary={};
const only=process.env.ONLY?.split(',').map(Number);
const jobs=items.filter(({i})=>(!only||only.includes(i))&&(!existsSync(out+i+'.webp')||process.env.REFRESH));
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1280,height:960},deviceScaleFactor:1});
const hide='#hs-eu-cookie-confirmation,#hs-banner-parent,#hubspot-messages-iframe-container,[id*="cookie-banner"],.cky-consent-container,.leadinModal{display:none!important;visibility:hidden!important}';
const report=[];
let index=0;
async function worker(){
 const page=await context.newPage();
 while(index<jobs.length){
  const {i,path,title,group}=jobs[index++];
  try{
   assert.match(path,/^\/(?:squirro-blog|squirro-podcast|agent-catalog|solutions)\//);
   const response=await page.goto('https://squirro.com'+path,{waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(response?.status(),200);
   assert.equal(new URL(page.url()).pathname.replace(/\/$/,''),path.replace(/\/$/,''));
   await page.addStyleTag({content:hide});
   await page.waitForLoadState('load',{timeout:8500}).catch(()=>{});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(1050);
   const info=await page.evaluate(()=>({
    title:document.title,heading:document.querySelector('h1')?.innerText?.trim(),
    images:[...document.images].filter(img=>{const r=img.getBoundingClientRect();return r.y>0&&r.y<736&&r.width>0&&r.height>16}).map(img=>[img.alt.slice(0,70),Math.floor(img.getBoundingClientRect().y),img.naturalWidth]),
   }));
   assert.ok(info.title.length>1,'missing title');
   const h=(group==='blog'||group==='podcast')?568:732;
   const png=await page.screenshot({type:'png',animations:'disabled',clip:{x:0,y:0,width:1280,height:h},timeout:10000});
   const details=await sharp(png).webp({quality:92,smartSubsample:true}).toFile(out+i+'.webp');
   summary[i]={...info,prior:title,w:details.width,h:details.height,bytes:details.size};
   console.log(i,details.width,details.height,details.size,info.heading?.slice(0,46));
  }catch(e){console.log('issue',i,e.message.split('\n')[0]);report.push(i)}
 }
 await page.close();
}
try{await Promise.all(Array.from({length:Math.min(3,jobs.length)},worker))}
finally{
 await browser.close();
 const at=dir+'manifest.json';
 const past=existsSync(at)?JSON.parse(readFileSync(at)):{};
 writeFileSync(at,JSON.stringify({...past,...summary},null,1)+'\n');
}
console.log('New previews',Object.keys(summary).length,'of',jobs.length,'issues',report);
if(report.length)process.exitCode=1;

