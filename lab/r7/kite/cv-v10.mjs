// A4 output from a narrow and a wide viewport, plus the responsive joins.
import {createRequire} from 'node:module';
import {execFileSync as exec} from 'node:child_process';
import {realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(realpathSync(exec('which',['playwright-cli'],{encoding:'utf8'}).trim()))('playwright-core');
const b=await chromium.launch();
const home=(process.argv[2]||'http://127.0.0.1:4321')+'/lab/r7/kite/v10/';
const out=fileURLToPath(new URL('screens/v10/',import.meta.url));
const issues=[];
try {
 for(const mobile of [true,false]){
  const p=await b.newPage({viewport:{width:mobile?390:1440,height:mobile?844:900},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?3:1});
  await p.routeWebSocket('**/*',()=>{});
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
  const res=await p.goto(home+'cv/');assert.equal(res.status(),200);
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('header img').evaluate(el=>el.decode());
  const widths=mobile?[360,365,375,385,390,414,430,480,500,512,513,560,601,640,720]:[721,768,800,820,831,832,833,834,856,920,960,1024,1100,1240,1366,1440,1920];
  for(const width of widths){
    const height=width===360?640:width===375?667:mobile?844:900;
    await p.setViewportSize({width,height});
    const errors=await p.evaluate(async()=>{
      await document.fonts.ready;
      const rect=el=>el.getBoundingClientRect();
      const el=s=>document.querySelector(s);
      const boxes=s=>[...document.querySelectorAll(s)].map(rect);
      const ink=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};
      const errs=[];
      if(document.documentElement.scrollWidth>innerWidth)errs.push('horizontal overflow');
      if(ink(el('h1')).right>=rect(el('header img')).left)errs.push('name touches portrait');
      if(ink(el('h1')).bottom>=ink(el('.role')).top)errs.push('name touches title');
      if(ink(el('.role')).bottom>=ink(el('.lead')).top)errs.push('title touches lead');
      if(el('.identity > a.paper').getClientRects().length)errs.push('print link visible');
      if(el('.path,ol,ol.path,[aria-label="My path to Squirro"]'))errs.push('timeline remains');
      if(!el('header + section'))errs.push('Squirro does not follow header');
      const work=el('header + section');
      if(rect(work).top-rect(el('header')).bottom<22||rect(work).top-rect(el('header')).bottom>70)errs.push('gap before Squirro');
      const nav=boxes('nav a,nav button');
      if(nav[0].right>=nav[1].left||nav[0].top!==nav[1].top)errs.push('header controls wrap');
      for(const s of ['nav a','button','.identity a:not(.paper)','footer a']){
        if(boxes(s).some(r=>r.height<44||r.width<44))errs.push(s+' small target');
      }
      for(const a of document.querySelectorAll('.label h2')){
        const head=ink(a),body=rect(a.closest('section').querySelector('.evidence'));
        if(head.right>body.left&&head.bottom>=body.top)errs.push(a.innerText+' crosses into evidence');
      }
      return errs;
    });
    if(errors.length)issues.push([width,errors]);
    if([360,390,1440].includes(width))for(const entire of [false,true]){
      await p.screenshot({scale:'css',fullPage:entire,path:out+(entire?'cv-full-':'cv-')+width+'x'+height+'.png'});
    }
  }
  console.log('Verified',widths.length,'sizes from',widths[0],'to',widths.at(-1));
  await p.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:900});
  await p.emulateMedia({media:'print'});
  await p.evaluate(()=>document.fonts.ready);
  const pdf=await p.pdf({path:mobile?undefined:out+'cv-print.pdf',format:'A4',printBackground:!mobile,preferCSSPageSize:true});
  const info=exec('pdfinfo',['-'],{input:pdf,encoding:'utf8'});
  const text=exec('pdftotext',['-','-'],{input:pdf,encoding:'utf8'}).replace(/\s+/g,' ');
  assert.match(info,/Pages:\s+1\b/);assert.match(info,/\(A4\)/);
  for(const s of ['Website & Product-Led Growth Lead at Squirro','My freelance work','outside designer','AI evaluation sets','SEO consultant','sales enablement','talk track','11-competitor benchmark','7 competitor homepages','190 live homepages','14 agent pages','category positioning','technical SEO and AI search visibility'])assert.ok(text.toLowerCase().includes(s.toLowerCase()),s);
  assert.doesNotMatch(text,/Print or save|Back to the lake|Fleet software|Chemistry degree/);
  console.log(mobile?'390×844, default paper':'1440×900, print backgrounds',info.match(/Page size:\s+.*$/m)[0], 'one page');
  await p.close();
 }
 exec('pdftoppm',['-png','-singlefile','-scale-to','1240',out+'cv-print.pdf',out+'cv-print']);
}finally{await b.close()}
console.log(issues);
assert.deepEqual(issues,[]);


