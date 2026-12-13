// Force layout at every CSS width without reloading the dev server for each
// sample. The independent touch contexts in widths.mjs test real viewport sizes.
import {browser, open, load, out, url} from './browser.mjs';
import {writeFileSync} from 'node:fs';
const b=await browser();
try {
  const {p,problems}=await open(b,1920,1200,{reducedMotion:'reduce'});
  await load(p);
  const spans=await p.evaluate(async target=>{
    const frame=document.createElement('iframe');
    frame.style='position:fixed;inset:0;width:390px;height:844px;border:0';
    const got=new Promise(resolve=>frame.onload=resolve);
    frame.src=target;
    document.body.append(frame);
    await got;
    const doc=frame.contentDocument;
    await doc.fonts.ready;
    const result=[];
    for(const [start,finish,height] of [[360,1920,844],[540,1150,390],[360,1110,1180],[360,811,580],[540,932,320],[360,900,765],[360,920,810],[360,630,540]]) {
      frame.style.height=height+'px';
      const run={start,finish,height,count:0,overflow:[],roleOverflow:[],covered:[],intro:[]};
      const role=doc.querySelector('.role');
      const intro=doc.querySelector('.intro');
      const dock=doc.querySelector('.dock');
      const dates=doc.querySelector('.dates');
      for(let w=start;w<=finish;w++){
        frame.style.width=w+'px';
        const actual=doc.documentElement.clientWidth;
        if(actual!==w)throw new Error('Viewport discrepancy '+w+' vs '+actual);
        if(doc.documentElement.scrollWidth>actual)run.overflow.push(w);
        if(role.scrollWidth>role.clientWidth)run.roleOverflow.push(w);
        const a=dock.getBoundingClientRect(),d=dates.getBoundingClientRect();
        if(a.bottom>d.top&&a.top<d.bottom&&a.left<d.right&&a.right>d.left)run.covered.push(w);
        const t=intro.getBoundingClientRect();
        if(a.bottom>t.top&&a.top<t.bottom&&a.left<t.right&&a.right>t.left)run.intro.push(w);
        run.count++;
      }
      result.push(run);
    }
    frame.remove();
    return result;
  },url);
  const report={spans,problems};
  writeFileSync(out+'/sweep.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
  if(problems.length||spans.some(run=>run.overflow.length||run.roleOverflow.length||run.covered.length||run.intro.length))process.exitCode=1;
} finally {
  await b.close();
}
