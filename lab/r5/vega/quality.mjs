import {browser,open,load,out,version,base,url,visit} from './browser.mjs';
import fs from 'node:fs';
const b=await browser(),checks=[];
for(const [w,h] of [[390,844],[1440,900],[360,640],[844,390]]){
 const {p,c,problems}=await open(b,w,h,{hasTouch:w<1024,isMobile:w<1024});
 const report={w,h,problems};checks.push(report);
 const check=(name,rule)=>{if(!rule)problems.push(name)};
 try{
  await load(p);await p.waitForTimeout(1150);
  for(const s of ['#work','.production','#release','#past','#contact']){
    await visit(p,s);
    await p.waitForTimeout(180);
  }
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(440);
  const cdp=await c.newCDPSession(p);
  await cdp.send('Accessibility.enable');
  const {nodes}=await cdp.send('Accessibility.getFullAXTree');
  const controls=nodes.filter(n=>!n.ignored&&['button','link','slider','textbox','heading'].includes(n.role.value)).map(n=>[n.role.value,n.name.value]);
  report.empty=controls.filter(n=>!n[1]);
  report.controlCount=controls.length;
  report.headings=controls.filter(([r])=>r==='heading');
  check('empty names',!report.empty.length);
  check('form fields',controls.filter(([r])=>r==='textbox').length===3);
  await cdp.detach();
  Object.assign(report,await p.evaluate(()=>{
    const texts=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const pairs=new Map();
    const rgb=c=>c.match(/[0-9.]+/g).slice(0,3).map(Number);
    const lum=t=>{
      const v=rgb(t).map(x=>x/255).map(x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4);
      return v[0]*.2126+v[1]*.7152+v[2]*.0722;
    };
    while(texts.nextNode()){
      const node=texts.currentNode,el=node.parentElement;
      if(!node.textContent.trim()||!el||!el.getClientRects().length||el.closest('.sr,[hidden],script,style,astro-dev-toolbar,.count-window[data-print],.measure-edge'))continue;
      let bg;
      for(let item=el;item;item=item.parentElement){
        const style=getComputedStyle(item);
        if(style.backgroundColor!=='rgba(0, 0, 0, 0)'){bg=style.backgroundColor;break}
      }
      if(!bg)continue;
      const color=getComputedStyle(el).color;
      const a=lum(color),b=lum(bg);
      const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      const key=color+'/'+bg;
      if(!pairs.has(key))pairs.set(key,{color,bg,ratio:Math.floor(ratio*100)/100,sample:node.textContent.trim().slice(0,28)});
    }
    const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);
    const internal=[...document.querySelectorAll('main a[href], .foot a[href], .dock a[href]')].filter(a=>a.href.startsWith(location.origin+'/')&&a.pathname!==location.pathname).map(a=>a.pathname);
    const role=document.querySelector('.role').textContent;
    return {title:document.title,role,words:document.querySelector('main').innerText.split(/\s+/g).filter(Boolean).length-3,images:[...document.images].filter(i=>!i.complete||!i.naturalWidth||!i.hasAttribute('alt')).map(i=>i.currentSrc||i.src),
    contrast:[...pairs.values()].sort((a,b)=>a.ratio-b.ratio),internal:[...new Set(internal)],duplicateIds:[...new Set(ids.filter((id,k)=>ids.indexOf(id)!==k))],
    badAnchors:[...document.links].filter(a=>a.getAttribute('href').startsWith('#')&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
    tokens:document.querySelector('form').dataset.netlify==='true'&&document.querySelector('form').getAttribute('netlify-honeypot')==='bot-field'};
  }));
  check('exact title',report.role==='Website & Product-Led Growth Lead at Squirro'&&report.title.includes(report.role));
  check('word count',report.words<=240);check('broken images',!report.images.length);check('duplicates',!report.duplicateIds.length);
  check('bad links',!report.badAnchors.length);check('netlify',report.tokens);
  check('contrast',report.contrast.every(e=>e.ratio>=4.5));
  if(w===390){
    report.endpoints=[];
    for(const path of [...report.internal,'/lab/r5/vega/'+version+'/thanks/','/lab/r5/vega/'+version+'/cover.png']){
      const res=await p.request.get(base+path);
      report.endpoints.push({path,status:res.status()});check('bad route '+path,res.ok());
    }
  }
 }catch(e){problems.push(e.message)}
 console.log(w,report.words,report.controlCount,report.contrast?.at(0),problems);
 await c.close();
}
await b.close();fs.writeFileSync(out+'/quality.json',JSON.stringify(checks,null,2)+'\n');
if(checks.some(r=>r.problems.length))process.exitCode=1;
