// Sample behind laid-out text, including captions on the lake and phone keys.
// Text paint is suppressed only in the test page. Report the fifth percentile
// and minimum contrast against the underlying rendered photograph.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import sharp from 'sharp';
const cli=realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright-core');
const browser=await chromium.launch();
const base=(process.argv[2] || 'http://127.0.0.1:4321')+'/lab/r7/kite/';
const lin=Array.from({length:256},(_,i)=>{const v=i/255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const y=(r,g,b)=>lin[r]*.2126+lin[g]*.7152+lin[b]*.0722;
const failures=new Set();
let total=0;
async function inspect(p,name) {
  const rows=await p.evaluate(async()=>{
    await document.fonts.ready;
    const nodes=[];
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for(let text; (text=walker.nextNode());) {
      const el=text.parentElement;
      if(!text.nodeValue.trim() || !el || el.closest('[inert],.visually-hidden,.skip-link,script,style,svg,astro-dev-toolbar,noscript'))continue;
      const css=getComputedStyle(el);
      if(!el.getClientRects().length||css.visibility!=='visible')continue;
      const range=document.createRange();range.selectNodeContents(text);
      const size=parseFloat(css.fontSize);
      const rgb=css.color.match(/[0-9.]+/g).slice(0,3).map(Number);
      for(const r of range.getClientRects())if(r.width>3&&r.height>3) nodes.push({s:text.nodeValue.trim().slice(0,35),fg:rgb,large:size>=24||size>=18.66&&parseInt(css.fontWeight)>=700,x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height,tilt:el.matches('.greeting,.keys *')});
    }
    return nodes;
  });
  const image=await p.screenshot({fullPage:true,style:'*:not(svg) { -webkit-text-fill-color:transparent !important; text-decoration-color:transparent !important; text-shadow:none !important; }'});
  const {data,info}=await sharp(image).removeAlpha().raw().toBuffer({resolveWithObject:true});
  for(const r of rows) {
    const ratios=[];
    const fg=y(...r.fg);
    const pad=r.tilt?.22:.13;
    for(let j=Math.max(0,Math.ceil(r.y+r.h*pad));j<Math.min(info.height,r.y+r.h*(1-pad));j+=2) {
      for(let x=Math.max(0,Math.ceil(r.x+r.w*pad*.6));x<Math.min(info.width,r.x+r.w*(1-pad*.6));x+=2) {
        const i=(j*info.width+x)*3;
        const bg=y(data[i],data[i+1],data[i+2]);
        ratios.push((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05));
      }
    }
    if(!ratios.length)continue;
    total++;
    ratios.sort((a,b)=>a-b);
    const low=ratios[Math.floor(.05*ratios.length)];
    if(low<(r.large?3:4.5))failures.add([name,r.s,'min',ratios[0].toFixed(2),'fifth',low.toFixed(2)].join(' '));
  }
}
try {
  for(const [width,height] of [[360,640],[360,844],[375,667],[390,664],[390,735],[390,844],[768,900],[1440,900]]) {
    const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
    const p=await ctx.newPage();
    if(process.env.KITE_NO_HMR) await p.routeWebSocket('**/*',()=>{});
    for(const home of ['v10']) {
      const name=home+' '+width+'×'+height;
      await p.goto(base+home+'/');
      await p.evaluate(()=>document.querySelectorAll('[data-ink-note] button').forEach(el=>el.click()));
      await inspect(p,name);
      await p.locator('[data-pencil]').first().click();
      await p.locator('[data-forward]').click();
      await p.locator('[data-proof=answers] [data-pick="1"]').click();
      await inspect(p,name+' notes and replay');
      await p.locator('[data-section=blog] .group-name').click();
      await p.waitForSelector('[data-gallery]:not([hidden]) .paper:not([aria-busy]) img');
      await inspect(p,name+' page preview');
      await p.locator('[data-close]').click();
      await p.locator('[data-switch]').first().click();
      await p.waitForSelector('html[data-world=night]');
      for(const key of ['run','server','mac','platform','trucks','sites']) {
        await p.locator(('[data-light=')+key+']').click();
        await inspect(p,name+' '+key);
        const view=p.locator('[data-exhibit='+key+']');
        if(key==='trucks'){
          await view.locator('[data-dispatch]').click();
          await inspect(p,name+' truck arrived');
        }
        if(await view.locator('[data-open]').count()){
          await view.locator('[data-open]').click();
          if(key==='platform')await p.locator('[data-party="4"]').click();
          if(key==='run')await p.locator('[data-run=miss]').click();
          await inspect(p,name+' '+key+' opened');
        }
      }
      await p.goto(base+home+'/cv/');
      await inspect(p,name+' cv');
    }
    await ctx.close();
  }
} finally { await browser.close(); }
console.log({total,failures:[...failures]});
if(failures.size)process.exitCode=1;


