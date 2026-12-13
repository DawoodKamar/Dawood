import sharp from 'sharp';
import fs from 'node:fs';
import {here,browser,version,open,load} from '../browser.mjs';
const {p,c}=await (async()=>{
 const b=await browser();const {p,c}=await open(b,390,844,{reducedMotion:'reduce'});await load(p); return {p,c:[c,b]};
})();
p.on('pageerror',e=>console.error(e.message));
try{
 const src=here+'/../../../src/lab/r5/vega/'+version+'/';
 const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'');
 await p.addScriptTag({content:`(function(){
   ${['band','shape','digits','length','weave'].map(read).join('\n')}
   const scene=document.querySelector('.housing'),canvas=scene.querySelector('canvas');
   const draw=face(canvas.getContext('2d'),shape,{material:scene.querySelector('img')});
   window.showTime=p=>{draw(p);scene.querySelector('[data-tips]')?.setAttribute('d',tips(countAt(p)));scene.style.setProperty('--length',countAt(p)/51)};
 })()`});
 const steps=[0,.24,.5,.75,1,1.25,1.5,1.75,2];
 const layers=[];
 for(const [i,t] of steps.entries()){
   await p.evaluate(v=>window.showTime(v),t);
   const png=await p.locator('.housing').screenshot();
   layers.push({input:await sharp(png).resize(335,296,{fit:'fill'}).png().toBuffer(),left:i%3*335,top:Math.floor(i/3)*296});
 }
 await sharp({create:{width:1005,height:888,channels:3,background:'#f8f8f5'}}).composite(layers).png().toFile(here+'/review/feed-'+version+'.png');
}finally{await c[0].close();await c[1].close()}
