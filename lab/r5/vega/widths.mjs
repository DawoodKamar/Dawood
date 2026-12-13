import {browser,open,load,out,version} from './browser.mjs';
import fs from 'node:fs';
const sizes=[[360,640],[360,800],[375,667],[390,844],[393,852],[412,915],[430,932],[480,820],[540,720],[600,900],[768,1024],[810,1000],[811,913],[820,1180],[844,390],[900,780],[1024,768],[1090,810],[1091,810],[1194,834],[1280,720],[1366,768],[1440,900],[1536,864],[1680,1050],[1920,1080]];
if(Number(version.slice(1))>=5)sizes.push([640,360],[667,375],[720,360],[740,360],[775,420],[812,375],[852,393],[896,414],[915,412],[932,430],[1024,550],[1080,500],[414,730],[810,1020],[940,1024],[1112,834],[1240,814],[1728,1117]);
if(Number(version.slice(1))>=6)sizes.push([820,844],[811,844],[750,775],[940,960],[865,865],[890,895],[600,670],[540,580],[560,580],[540,360],[568,320],[360,540],[412,590],[520,610],[630,631],[1155,580],[1280,620],[750,685],[960,960],[810,844]);
const b=await browser();
const assessments=[];
for(const [w,h] of sizes){
  const {p,c,problems}=await open(b,w,h,{reducedMotion:'reduce'});
  await load(p);
  const record=await p.evaluate(()=>{
    const report={overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,bodyWidth:document.body.scrollWidth,height:document.body.scrollHeight,window:innerWidth};
    const at=s=>document.querySelector(s);
    const box=(s)=>at(s)?.getBoundingClientRect();
    const text=[];
    const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(tree.nextNode()){
      const n=tree.currentNode;const el=n.parentElement;
      if(!n.nodeValue.trim()||!el||el.closest('script,style,template,astro-dev-toolbar,.sr,[hidden]')||!el.getClientRects().length)continue;
      text.push([parseFloat(getComputedStyle(el).fontSize),n.nodeValue.trim().slice(0,25)]);
    }
    report.minText=Math.min(...text.map(([s])=>s));
    report.tooSmall=text.filter(([s])=>s<13);
    report.targets=Array.from(document.querySelectorAll('a,button,[role=slider],input,textarea')).filter(el=>el.getClientRects().length&&!el.closest('[hidden]')).flatMap(el=>{
      const r=el.getBoundingClientRect(),after=getComputedStyle(el,':after');
      if(r.height>=43.9&&r.width>=43.9||after.content!=='none'&&parseFloat(after.height)>=43.9&&r.width>=43.9)return [];
      return [[el.className,el.innerText.trim().slice(0,30),Math.round(r.width),Math.round(r.height)]];
    });
    report.hero=box('.hero')?.height;
    const dock=box('.dock'),dates=box('.dates');
    report.aboveFold=dates?.bottom<=innerHeight+1&&!(dock.left<dates.right&&dock.right>dates.left&&dock.top<dates.bottom&&dock.bottom>dates.top);
    report.touchOverlap=Array.from(document.querySelectorAll('.hero :is(a,button,.one,.role)')).filter(el=>{
      const b=el.getBoundingClientRect();
      return b.left<dock.right&&b.right>dock.left&&b.bottom>dock.top&&b.top<dock.bottom;
    }).map(el=>el.textContent.trim());
    const role=at('.role');
    report.roleW=role?.scrollWidth-role?.clientWidth;
    report.navGap=box('.dock').left-box('.topline nav').right;
    report.words=at('main').innerText.split(/\s+/).filter(Boolean).length-3;
    report.escaped=[...document.querySelectorAll('main *')].filter(el=>!el.closest('[hidden],.sr,.housing,.stack,.meter,.rotor,.lens,.paper')&&el.getBoundingClientRect().width>1&&(el.getBoundingClientRect().left<-.5||el.getBoundingClientRect().right>document.documentElement.clientWidth+.5)).map(el=>el.className?.baseVal||el.className||el.nodeName);
    return report;
  });
  console.log(w,h,record.overflow,record.minText,record.roleW,record.aboveFold,record.words,record.targets,record.escaped,problems);
  assessments.push({w,h,...record,problems});await c.close()
}
fs.writeFileSync(out+'/widths.json',JSON.stringify(assessments,null,2)+'\n');
await b.close();
