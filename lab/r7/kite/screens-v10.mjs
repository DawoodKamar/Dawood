// Rebuild the review sheets at CSS resolution with high-density phone rendering.
import { createRequire } from 'node:module';
import { realpathSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const { chromium }=createRequire(cli)('playwright-core');
const browser=await chromium.launch({args:['--use-gl=angle','--enable-gpu']});
const origin=process.argv[2]||'http://127.0.0.1:4321';
const home=origin+'/lab/r7/kite/v10/';
const out=fileURLToPath(new URL('screens/v10/',import.meta.url));
mkdirSync(out,{recursive:true});
const issues=[];
const projects=['run','server','mac','platform','trucks','sites'];
const choices=[
 ['stack','Dawood’s clip','13-frame shore  ·  5-frame wheel','Dawood Kamar'],
 ['opera','Lake Zürich','Opera House  ·  selected for v10','-wuppertaler  ·  CC BY 4.0'],
 ['oldtown','Zürich old town','Limmat from Quaibrücke','Karlheinz Klingbeil  ·  CC BY 4.0']
];
async function openPage(width,height,reduce=false){
 const mobile=width<500;
 const c=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1,reducedMotion:reduce?'reduce':'no-preference'});
 const p=await c.newPage();
 p.setDefaultTimeout(8500);
 p.on('pageerror',e=>issues.push(e.message));
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
 await p.routeWebSocket('**/*',()=>{});
 const go=async path=>{
  const response=await p.goto(path);
  assert.equal(response.status(),200,path);
  await p.evaluate(()=>document.fonts.ready);
  if(new URL(path).pathname===new URL(home).pathname)await p.waitForSelector('.water.ready');
 };
 const shot=(file,fullPage=false)=>p.screenshot({path:out+file+'-'+width+'x'+height+'.png',scale:'css',fullPage});
 const press=async s=>{ const el=p.locator(s).first();if(mobile)await el.tap();else await el.click() };
 const position=async(s,top=34)=>{
  await p.locator(s).first().evaluate((el,d)=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top-d,behavior:'instant'}),top);
  await p.waitForTimeout(180);
 };
 return {p,c,go,shot,press,position};
}
async function landscapes(width,height){
 const phone=width<500;
 const {p,c,go}=await openPage(width,height,true);
 const space=phone?12:24,top=phone?108:146;
 const layers=[];
 for(const [i,[key,title,detail,credit]] of choices.entries()){
  await go(home+'?photo='+key);
  await p.waitForTimeout(360);
  assert.ok((await p.locator('img.picture').evaluate(el=>el.currentSrc)).includes((key==='oldtown'?'spires':key)+'-'));
  assert.equal(await p.locator('[data-license]').isVisible(),key!=='stack');
  const label='<svg width="'+width+'" height="'+top+'" xmlns="http://www.w3.org/2000/svg"><g font-family="DejaVu Sans" fill="#0b263e"><text x="24" y="'+top*.335+'" font-size="'+(phone?22:30)+'" font-weight="bold">'+title+'</text><text x="24" y="'+top*.595+'" font-size="'+(phone?16:22)+'">'+detail+'</text><text x="24" y="'+top*.835+'" font-size="'+(phone?14:18)+'" fill="#44627a">'+credit+'</text></g></svg>';
  const left=space+i*(width+space);
  layers.push({input:Buffer.from(label),top:0,left},{input:await p.screenshot({scale:'css'}),top,left});
 }
 await sharp({create:{width:width*3+space*4,height:height+top+space,channels:3,background:'#e6eef6'}}).composite(layers).png().toFile(out+'lake-comparison-'+(phone?'phone':'desktop')+'.png');
 console.log('Side-by-side views',width,height);
 await c.close();
}
async function review(width,height){
 const {p,c,go,shot,press,position}=await openPage(width,height);
 const thorough=height===844||width===1440;
 const compact=height===640;
 const wait=(ms=460)=>p.waitForTimeout(ms);
 const ready=async selector=>{
  await p.waitForFunction(s=>{const images=[...document.querySelectorAll(s)];return images.length>0&&images.every(el=>el.naturalWidth>0)},selector);
  await p.locator(selector).evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
 };
 if(process.env.MAC_ONLY){
   await go(home+'?project=mac');
   await wait(1200);
   await press('[data-speak]');await wait(440);await shot('mac');
   await p.locator('[data-speak]').press('Space',{delay:1300});
   await p.locator('[data-speak]').blur();await wait(260);await shot('mac-held');
   console.log('Checked Mac',width,height);
   await c.close();
   return;
 }
 await go(home);
 await wait(2160);
 await shot('day');
 if(thorough){
  for(const s of ['[data-proof=try]','[data-proof=answers]','[data-proof=length]','[data-replay]','.wall']){
   await position(s,55);
  }
  await ready('[data-leaf] img,.measure img,[data-frame="0"] img,.wall [data-deferred]');
  await position('#day',0);
  await shot('day-full',true);
  await position('#work',44);
  await shot('strategy');
  await press('[aria-controls=strategy]');await wait(490);await position('#work',42);await shot('benchmark');
  await press('[aria-controls=strategy]');await wait(410);
  await press('[aria-controls=seo]');await wait(490);
  await position('#work',42);
  await shot('ink');
  await press('[aria-controls=seo]');await wait(410);
  for(const id of ['try','answers','length']){
   const group='[data-proof='+id+']';
   await position('.decision:has('+group+')',44);
   await shot(id+(id==='answers'?'-page':id==='length'?'-pixels':'-after'));
   await press(group+' [data-turn]');await wait(760);await shot(id+(id==='answers'?'-source':id==='length'?'-screens':'-before'));
   await press(group+' [data-turn]');await wait(390);
  }
  await position('.conversion',45);
  await shot('result');
  await position('#demo',35);
  await shot('demo-center');
  if(width<500)await position('[data-replay]',55);
  for(let i=0;i<6;i++){
    await ready('[data-frame="'+i+'"] img');await wait(690);
    await shot('demo-'+(i+1));
    await press('[data-forward]');
  }
  await position('.scale',35);await shot('scale');
  for(const key of ['blog','solutions','agents','podcast']){
    await position('.scale',35);
    await press('[data-section='+key+'] .group-name');
    await p.waitForSelector('[data-gallery]:not([hidden])');
    await ready('[data-gallery] img');
    await wait(700);await shot('scale-'+key);
    await press('[data-close]');
  }
  await position('.scale',35);
  await press('[data-section=blog] img');
  await p.waitForSelector('[data-gallery]:not([hidden])');
  await ready('[data-gallery] img');
  await wait(690);await shot('scale-tile');
  await press('[data-close]');
  await position('.craft',45);
  await press('[aria-controls=checks]');await wait(620);
  await shot('approval');
  await press('[aria-controls=checks]');await wait(360);
  await position('.path',40);
  await press('[aria-controls=earlier]');await wait(730);await shot('earlier');
  await press('[aria-controls=earlier]');await wait(390);
  await position('#contact',35);await shot('letter');
  await position('footer',44);
  await press('footer [data-pause]');await shot('water-still');
  await press('footer [data-pause]');await shot('water-running');
  await position('#day',0);
  const sun=await p.locator('[data-sun]').boundingBox();
  const water=await p.locator('[data-water]').boundingBox();
  const x=sun.x+sun.width*.5,y=sun.y+sun.height*.5;
  await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(x,y+(water.y-y)*.68,{steps:12});
  await wait(140);
  await shot('sunset');
  await p.mouse.up();
 }else await press('[data-switch]');
 await p.waitForSelector('html[data-world=night]');
 await wait(790);
 await shot('night');
 if(thorough)await shot('night-full',true);
 if(thorough||compact||[664,667,932].includes(height)){
  for(const key of projects){
   if(key!=='run'){await press('[data-light='+key+']');await wait(340)}
   if(key==='mac'){
    await press('[data-speak]');
    await p.waitForSelector('[data-transcript]:not([aria-busy])');
   }
   if(key==='platform')await ready('[data-beacons] img');
   if(key==='trucks')await ready('[data-road] img[data-reflect]');
   if(key==='sites')await ready('[data-site-image]:not([hidden]) img');
   if(key!=='run')await shot(key);
   if(key==='trucks'){
    await press('[data-dispatch]');
    await wait(685);
    await shot('trucks-driving');
    await p.waitForSelector('[data-road][data-stage="arrived"]');
    await wait(360);
    await shot('trucks-arrived');
    await press('[data-dispatch]');
   }
   if(key==='mac'){
    await p.locator('[data-speak]').press('Space',{delay:1300});
    await p.locator('[data-speak]').blur();await wait(125);await shot('mac-held');
   }
   if(['run','server','platform'].includes(key)){
    const board='[data-sketch='+key+'] ';
    await press(board+'[data-open]');
    if(key==='run'){
     await press('[data-run=miss]');await wait();await shot('run-miss');
     await press('[data-run=more]');await wait();
    }
    if(key==='server')await p.waitForSelector('[data-stream]:not([aria-busy])');
    if(key==='platform'){
     await ready('[data-table]');await wait(450);await shot('platform-two');
     await press('[data-party="4"]');await wait(460);
    }
    await wait(170);
    await shot(key+'-open');
    await press(board+'[data-return]');
   }
   if(key==='sites'&&(compact||height===664))for(const brand of ['sky','scg']){
    await press('[data-site='+brand+']');await ready('[data-site-image='+brand+'] img');await wait(210);await shot(brand);
   }
  }
 }
 if(thorough){
  await position('footer');await shot('water-night');await position('#day',0);await wait(220);
  await press('.nocturne [data-history-open]:visible');
  await ready('#past-designs[open] img');await wait(220);
  await shot('archive');
  await go(home+'thoughts/');await shot('thoughts');
  if(await p.locator('.posts a').count()){
   await go(await p.locator('.posts a').first().evaluate(a=>a.href));await shot('article');
  }
  await go(home+'cv/');await wait(820);await shot('cv');await shot('cv-full',true);
  if(width>1000)await p.pdf({path:out+'cv-print.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
 }
 console.log('Reviewed',width,height);
 await c.close();
}
try{
 if(!process.env.NO_SHEETS)for(const size of [[390,844],[1440,900]])await landscapes(...size);
 const sizes=[[360,640],[375,667],[390,664],[390,844],[430,932],[1440,900]];
 if(!process.env.SHEETS_ONLY)for(const size of sizes){
  if(process.env.HEIGHTS&&!process.env.HEIGHTS.split(',').includes(String(size[1])))continue;
  await review(...size);
 }
}finally{await browser.close()}
console.log({issues});
assert.equal(issues.length,0);




