import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
const cli = realpathSync(execFileSync('which',['playwright-cli'],{encoding:'utf8'}).trim());
const {chromium} = createRequire(cli)('playwright-core');
const root='http://127.0.0.1:4321/lab/r7/lark/';
const browser=await chromium.launch();
const routes=['v1','v2','v3'];
const errors=new Set();
const addIssue=(...msg)=>{errors.add(msg.join(' '))};
const widths=[360,375,390,412,430,480,540,600,620,621,650,651,700,701,740,760,761,780,800,820,821,840,850,851,899,900,901,960,1024,1080,1220,1280,1366,1440,1536,1680,1920];
async function measure(page,ed,width,mode='') {
  const r=await page.evaluate(()=>{
    const narrow=[],targets=[],out=[],crowded=[];
    const hasText=el=>[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    const visible=el=>el.getClientRects().length && !el.closest('.sr,.skip') && getComputedStyle(el).visibility!=='hidden';
    const desc=el=>(el.classList?.value||el.nodeName)+':'+String(el.ariaLabel||el.innerText||'').replace(/\s+/g,' ').trim().slice(0,38);
    for(const el of document.querySelectorAll('body *:not(svg *):not(script):not(style):not(source)')){
      if(!visible(el))continue;
      const b=el.getBoundingClientRect();
      if(el.matches('a,button,summary,input,textarea') && (b.width<43.97 || b.height<43.97))targets.push(desc(el)+' '+[b.width,b.height].map(Math.round).join('×'));
      if(b.left< -1||b.right>innerWidth+1)out.push(desc(el)+' '+Math.round(b.left)+' '+Math.round(b.right));
      if(!hasText(el)) continue;
      const fs=parseFloat(getComputedStyle(el).fontSize);
      if(fs<13 || (el.matches('p')&&fs<16&&!el.matches('.quiet,.date,#example,.meta')))narrow.push(desc(el)+' '+fs);
    }
    const header=[...document.querySelectorAll('.topbar a')];
    for(let i=0;i<header.length-1;i++){
      const a=header[i].getBoundingClientRect(),b=header[i+1].getBoundingClientRect();
      if(a.right>b.left) crowded.push(desc(header[i])+' + '+desc(header[i+1]));
    }
    const role=document.querySelector('.role')?.getBoundingClientRect().bottom;
    const lead=document.querySelector('.proof:not([hidden]),.bio,.caption:not([hidden]) p')?.getBoundingClientRect().bottom;
    return {w:document.documentElement.scrollWidth,narrow,targets,out,crowded,role,lead};
  });
  if(r.w>width)addIssue(ed,mode,width,'overflow',r.w);
  if(width===390||width===1440)if(r.role>page.viewportSize().height||r.lead>page.viewportSize().height)addIssue(ed,mode,width,'below fold',r.role,r.lead);
  for(const k of ['narrow','targets','out','crowded'])for(const item of r[k])addIssue(ed,mode,k,item);
}
try{
for(const ed of routes){
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  p.on('pageerror',e=>addIssue(ed,'pageerror',e.message));
  p.on('console',msg=>{if(msg.type()==='error')addIssue(ed,'console',msg.text())});
  await p.goto(root+ed+'/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  for(const width of widths){
    await p.setViewportSize({width,height:width<430?844:width<900?1024:900});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));
    await measure(p,ed,width);
  }
  for(const width of [360,390,768,900,1440,1920]){
    await p.setViewportSize({width,height:width<430?844:900});
    for(const [selector,steps] of ed==='v1'?[['[data-language]',2]]:ed==='v2'?[['.option-key',3]]:[['.change',4]]){
      for(let i=0;i<steps;i++){
        await p.locator(selector).click();
        await p.evaluate(()=>document.fonts.ready);
        await measure(p,ed,width,'intro-'+i);
      }
    }
    await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
    for(const key of ['mac','agents','phone','platform','sites']){
      await p.locator('[data-project-key='+key+']').evaluate(b=>b.click());
      await measure(p,ed,width,key);
    }
    await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=false));
  }
  console.log('Checked',ed, widths.length,'widths, plus introductions and expanded answers at 6 widths.');
  await p.close();
}
} finally {await browser.close()}
if(errors.size){console.log([...errors].slice(0,70).join('\n'));console.log('Issues',errors.size);process.exitCode=1}
else console.log('No overflow, target, type, runtime or opening-screen issues.');
