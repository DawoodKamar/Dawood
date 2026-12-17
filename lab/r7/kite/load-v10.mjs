// BrowserContext includes worker requests. Report uncompressed application
// bodies separately from the raw dev server with its instrumentation and maps.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin=process.argv[2]||'http://127.0.0.1:4321';
const edition=process.env.EDITION||'v10';
try{
 const p=await b.newPage({viewport:{width:390,height:664},deviceScaleFactor:3,hasTouch:true,isMobile:true});
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 const results={},source={},pending=[],spent={},errors=[];
 const expense=(type,path,buf,textual)=>{
  const n=textual?Buffer.byteLength(buf.toString().replace(/^(?:\/\/[#@]|\/\*#) sourceMappingURL=.*$/gm,'')):buf.length;
  (spent[type]??=[]).push([path,n]);
 };
 cdp.on('Network.requestWillBeSent',({requestId,initiator})=>{source[requestId]=initiator.stack?.callFrames?.[0]?.url?.split('/').at(-1)||initiator.type});
 p.context().on('response',r=>{
  const path=new URL(r.url()).pathname;
  const type=r.request().resourceType();
  if(type==='fetch'||!/^\/(?:(?:src\/(?:pages\/)?)?lab\/|favicon\.svg)/.test(path))return;
  pending.push(r.body().then(body=>expense(type,path,body,r.headers()['content-type']?.match(/(script|css|html)/))).catch(err=>errors.push([path,err.message])));
 });
 cdp.on('Network.responseReceived',({requestId,response,type})=>{
  if(response.url.startsWith('data:'))return;
  results[requestId]={type,path:new URL(response.url).pathname,size:0};
 });
 cdp.on('Network.loadingFinished',({requestId,encodedDataLength})=>{if(results[requestId])results[requestId].size=encodedDataLength});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin+'/lab/r7/kite/'+edition+'/');
 await p.waitForSelector('.water.ready');await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(2200);
 await Promise.all(pending);
 const report=await p.evaluate(()=>{
  const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  const texts=[];let n;
  while(n=walker.nextNode()){
   const elem=n.parentElement;
   if(!n.nodeValue.trim()||!elem.getClientRects().length||elem.closest('script,style,svg,noscript,[inert],[hidden],.visually-hidden,dialog:not([open]),[data-scene=night],#projects'))continue;
   if(!elem.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
   texts.push(n.nodeValue.trim());
  }
  return {width:innerWidth,height:innerHeight,scrollY,visibleDayWords:texts.join(' ').split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length,engine:document.querySelector('[data-water] canvas').dataset.engine,
   deferredImagesRequested:[...document.querySelectorAll('img[data-deferred][src]')].map(x=>x.src),
   coldImages:[...document.images].filter(img=>img.currentSrc.startsWith('http')).map(img=>img.currentSrc),
   inlineReflections:[...document.images].filter(img=>img.currentSrc.startsWith('data:')).length,
   loadedWorkerScripts:performance.getEntriesByType('resource').filter(x=>x.name.includes('worker')).map(x=>x.name)};
 });
 console.log(report);
 console.log('Worker sessions',p.workers().map(w=>w.url()));
 if(p.workers().length&&!spent.script?.some(([file])=>file.includes('water.worker.ts'))){
  // Some Chromium versions do not send the worker body to page.request.
  for(const w of p.workers()){
   const r=await fetch(w.url());
   assert.equal(r.status,200);
   expense('script',new URL(w.url()).pathname,Buffer.from(await r.arrayBuffer()),true);
  }
 }
 if(!spent.image?.some(([file])=>file==='/favicon.svg')){
  const r=await fetch(origin+'/favicon.svg');
  expense('image','/favicon.svg',Buffer.from(await r.arrayBuffer()),false);
 }
 const groups={};
 for(const {type,path,size} of Object.values(results)){
  groups[type]=(groups[type]||0)+size;
  if(type==='Image'||type==='Font'||type==='Document')console.log(type,path,size);
 }
 console.log('Raw dev server, encoded by CDP page',groups,'total',Object.values(groups).reduce((a,b)=>a+b,0));
 for(const [k,item] of Object.entries(results))if(item.type==='Fetch')console.log('fetch',item.path,item.size,'initiator',source[k]);
 const assets={};
 for(const [type,items] of Object.entries(spent)){
  assets[type]=items.reduce((n,[,v])=>n+v,0);
  for(const [path,n] of items)console.log(type,n,path);
 }
 const total=Object.values(assets).reduce((a,b)=>a+b,0);
 console.log('Portfolio bytes without dev tool requests or inline source maps',assets,total);
 assert.deepEqual(errors,[]);
 if(edition==='v10'){
  assert.deepEqual(report.deferredImagesRequested,[]);
  assert.equal(report.coldImages.length,2);
  assert.equal(report.scrollY,0);
  assert.ok(total<900000,'cold app body budget');
 }
}finally{await b.close()}


