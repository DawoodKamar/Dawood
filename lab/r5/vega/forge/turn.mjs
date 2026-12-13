import {browser,open,here,load,version,visit} from '../browser.mjs';
import sharp from 'sharp';
const b=await browser();
const {c,p,problems}=await open(b,390,844,{deviceScaleFactor:2});
await load(p);await p.waitForTimeout(820);
await visit(p,'[data-lens]',.25);await p.waitForTimeout(650);
await p.evaluate(async version=>{
 const parts=await import('/src/lab/r5/vega/'+version+'/reel.js');
 window.measureScene=parts.makeReel(document.querySelector('[data-lens]'),new AbortController().signal);
},version);
const stages=[];
for(let i=0;i<9;i++){
 await p.evaluate(z=>window.measureScene(z,'2018',true),i/8);
 await p.waitForTimeout(60);
 const raw=await p.locator('[data-lens]').screenshot();
 const image=await sharp(raw).resize(320,320,{fit:'fill'}).png().toBuffer();
 stages.push({input:image,left:320*(i%3),top:320*Math.floor(i/3)});
}
await sharp({create:{width:960,height:960,channels:3,background:'#f8f8f5'}}).composite(stages).jpeg({quality:94}).toFile(here+'/review/turn-'+version+'.jpg');
console.log(problems);
await c.close();await b.close();
