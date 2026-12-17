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
const home=origin+'/lab/r7/kite/v6/';
const out=fileURLToPath(new URL('screens/v6/',import.meta.url));
mkdirSync(out,{recursive:true});
const issues=[];
const projects=['run','server','mac','platform','phone','sites'];
const choices=[
 ['stack','Dawood’s clip','13-frame shore  ·  5-frame wheel','Dawood Kamar'],
 ['opera','Lake Zürich','Opera House  ·  selected for v6','-wuppertaler  ·  CC BY 4.0'],
 ['spires','Zürich old town','Limmat from Quaibrücke','Karlheinz Klingbeil  ·  CC BY 4.0']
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
  if(path.startsWith(home)&&!path.includes('/thoughts/')&&!path.endsWith('thanks/'))await p.waitForSelector('.water.ready');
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
  assert.ok((await p.locator('img.picture').evaluate(el=>el.currentSrc)).includes(key+'-'));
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
 await go(home);
 await p.waitForTimeout(1980);
 await shot('day');
 if(thorough){
  await shot('day-full',true);
  await position('#work',44);
  await shot('strategy');
  await press('[aria-controls=campaigns]');
  await p.waitForTimeout(490);
  await position('#work',42);
  await shot('ink');
  await press('[aria-controls=campaigns]');
  await p.waitForTimeout(410);
  await position('#demo',35);
  await shot('demo-center');
  await press('.launch');
  await p.waitForTimeout(580);
  await press('.pick:nth-of-type(2)');
  await p.waitForTimeout(340);
  await position('[data-demo]',52);
  await shot('whiteboard');
  await press('[data-end]');
  await position('.scale',35);
  await shot('scale');
  for(const key of ['one','launch']){
   await press('[data-size='+key+']');
   await p.waitForTimeout(700);
   await shot('scale-'+key);
  }
  await position('#contact',35);
  await shot('letter');
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await p.waitForTimeout(160);
  const sun=await p.locator('[data-sun]').boundingBox();
  const water=await p.locator('[data-water]').boundingBox();
  const x=sun.x+sun.width*.5,y=sun.y+sun.height*.5;
  await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(x,y+(water.y-y)*.68,{steps:12});
  await p.waitForTimeout(140);
  await shot('sunset');
  await p.mouse.up();
 }else await press('[data-switch]');
 await p.waitForSelector('html[data-world=night]');
 await p.waitForTimeout(790);
 await shot('night');
 if(thorough)await shot('night-full',true);
 if(thorough||height===664){
  for(const key of projects.slice(1)){
   await press('[data-light='+key+']');await p.waitForTimeout(385);
   if(key==='mac'){
    await press('[data-speak]');
    await p.waitForSelector('[data-transcript]:not([aria-busy])');
   }
   await shot(key);
   if(key==='sites'&&height===664)for(const brand of ['sky','scg']){
    await press('[data-site='+brand+']');await p.waitForTimeout(210);await shot(brand);
   }
  }
 }
 if(thorough){
  await press('.nocturne [data-history-open]:visible');
  await p.waitForFunction(()=>[...document.querySelectorAll('dialog img')].every(img=>img.naturalWidth));
  await shot('archive');
  await go(home+'thoughts/');
  await shot('thoughts');
  await go(origin+'/lab/r3/cv/');await p.waitForTimeout(840);
  await shot('cv');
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
