import {browser,here,version} from '../browser.mjs';
import fs from 'node:fs';
const src=here+'/../../../src/lab/r5/vega/'+version+'/';
const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'');
let code=read('digits')+'\n'+read('relief');
const gate=process.argv[3]||'normal';
if(gate==='flat')code=code.replace('ink):base;', "ink):'#061470';").replace('rim:edge;', "rim:'#3f6aff';");
if(gate==='solid')code=code.replace('ctx.stroke(path);', 'if(top)ctx.stroke(path);');
if(gate==='lines')code=code.replace("ctx.fill(path,'evenodd');","if(top||i%6===0)ctx.fill(path,'evenodd');");
if(gate==='skip')code=code.replace('const t=i/', 'if(i%4>0&&i<layers-1)continue;const t=i/');
if(gate==='cache')code=code.replace('  for(let i=0;i<layers;i++){',`  const sprite=ctx.sprite||(ctx.sprite=document.createElement('canvas'));
  if(!sprite.dataset.done){sprite.width=width+40;sprite.height=422;const img=sprite.getContext('2d');
  img.translate(sprite.width/2,sprite.height/2);img.fillStyle=base;img.fill(path,'evenodd');
  img.strokeStyle=edge;img.lineWidth=1.5;img.stroke(path);sprite.dataset.done='yes';}
  for(let i=0;i<layers;i++){`).replace("    ctx.fillStyle=top?", "    if(!top){ctx.drawImage(sprite,-sprite.width/2,-sprite.height/2);continue}ctx.fillStyle=top?");
const b=await browser();
try{
  const p=await b.newPage();
  p.on('pageerror',e=>console.log(e.message));
  await p.setContent('<canvas></canvas>');
  await p.addScriptTag({content:code+`
    const tissue=document.querySelector('canvas');
    const ctx=tissue.getContext('2d');
    window.test=async(w)=>{
      const deltas=[],draws=[];
      tissue.width=w;tissue.height=w*dimensions[1]/dimensions[0];
      let last, i=0;
      await new Promise(done=>{
        const tick=t=>{
          const stamp=performance.now();
          imprint(ctx,51,51,{pose:5,throwX:Math.sin(i/12)*.39});
          if(i>6){deltas.push(t-last);draws.push(performance.now()-stamp)}
          last=t;i++;if(i<44)requestAnimationFrame(tick);else done();
        };requestAnimationFrame(tick);
      });
      function stats(a){a.sort((a,b)=>a-b);return [a[0],a[18],a[34],a[36]].map(v=>Math.round(v*10)/10)}
      return {w,draw:stats(draws),frame:stats(deltas)};
    };
  `});
  for(const w of [390,690,790,960,1210])console.log(gate,await p.evaluate(k=>window.test(k),w));
}finally{await b.close()}
