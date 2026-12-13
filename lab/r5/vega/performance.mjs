import {browser,open,load,out,version,slide} from './browser.mjs';
import fs from 'node:fs';
const b=await browser();
const summaries=[];
const requested=process.argv.slice(3);
for(const spec of requested.length?requested:['390@1','390@2','1440@1','390@2rm']){
  const [size,detail]=spec.split('@');
  const w=+size, scale=parseInt(detail),rm=detail.includes('rm');
  const h=w>810?900:844;
  const {p,c,problems}=await open(b,w,h,{deviceScaleFactor:scale,reducedMotion:rm?'reduce':'no-preference'});
  const log={spec,version,problems};
  try{
    await p.addInitScript(()=>{
      window.framesLog=[];
      window.decks=[];
      window.jank=[];
      window.currentProbe='load';
      let before=performance.now(),last='';
      const sample=now=>{
        const deck=document.querySelector('[data-instrument]');
        if(deck){
          const s=deck.style.getPropertyValue('--pos');
          const item=[deck.dataset.print||'still',deck.dataset.total,deck.querySelector('[data-wheel]').getAttribute('aria-valuenow')];
          const state=item.join('-');
          if(last!==state){window.decks.push([Math.round(now),state]);last=state}
          window.framesLog.push([window.currentProbe,now,now-before,s,innerWidth]);
        }
        before=now;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
        new PerformanceObserver(list=>list.getEntries().forEach(entry=>window.jank.push([window.currentProbe,entry.startTime,entry.duration]))).observe({entryTypes:['longtask']});
      }
    });
    await load(p);await p.waitForTimeout(1190);
    log.resources=await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/lab/r5/vega')||r.name.includes('.woff')).map(r=>[new URL(r.name).pathname.split('/').at(-1),Math.round(r.duration),r.transferSize]));
    await p.evaluate(()=>window.currentProbe='drag');
    await slide(p,'[data-wheel]',.95,.05,26,10);
    await p.waitForTimeout(325);
    await slide(p,'[data-wheel]',.05,.94,26,10);
    await p.waitForTimeout(325);
    await p.evaluate(async()=>{
      window.currentProbe='scroll';
      const maxY=document.body.scrollHeight-innerHeight;
      const start=performance.now();
      await new Promise(done=>{
        const scrollFrame=now=>{
          const p=Math.max(0,Math.min(1,(now-start)/4200));
          window.scrollTo({top:p*maxY,behavior:'instant'});
          if(p<1)requestAnimationFrame(scrollFrame);else done();
        };
        requestAnimationFrame(scrollFrame);
      });
    });
    const res=await p.evaluate(()=>({
      frames:window.framesLog,decks:window.decks,jank:window.jank,
      paints:performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)]),
      clips:window.framesLog.filter(row=>row[4]>document.documentElement.clientWidth),
      canvas:Array.from(document.querySelectorAll('canvas'),c=>[c.width,c.height])
    }));
    const round=n=>Math.round(n*100)/100;
    const stats=(key)=>{
      const frames=res.frames.filter(row=>row[0]===key&&row[2]>0).map(row=>row[2]).sort((a,b)=>a-b);
      const quantile=q=>round(frames[Math.floor((frames.length-1)*q)]);
      return {frames:frames.length,median:quantile(.5),p95:quantile(.95),p99:quantile(.99),max:round(frames.at(-1)),slow:frames.filter(t=>t>26).length};
    };
    const start=res.frames.find(row=>row[0]==='load'&&row[3]&&row[3]!=='2');
    const end=res.frames.find(row=>row[3]==='2'&&row[0]==='load');
    Object.assign(log,{load:stats('load'),drag:stats('drag'),scroll:stats('scroll'),firstFull:Math.round(end?.[1]||0),duration:!start?0:Math.round((end?.[1]||0)-(start?.[1]||0)),paints:res.paints,jank:res.jank,clips:res.clips.length,decks:res.decks,canvas:res.canvas});
    console.log(spec,JSON.stringify({load:log.load,drag:log.drag,scroll:log.scroll,full:log.firstFull,duration:log.duration,clips:log.clips,paints:log.paints,problems}));
  }finally{summaries.push(log);await c.close()}
}
await b.close();
fs.writeFileSync(out+'/performance.json',JSON.stringify(summaries,null,2)+'\n');
