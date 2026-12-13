import fs from 'node:fs';
import sharp from 'sharp';
import {here,browser,version} from '../browser.mjs';
const src=here+'/../../../src/lab/r5/vega/'+version+'/';
const pub=here+'/../../../public/lab/r5/vega/'+version+'/';
const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'');
const b=await browser();
try{
  const p=await b.newPage();
  await p.setContent('<canvas width="1155" height="1023"></canvas>');
  await p.addScriptTag({content:read('band')+read('shape')+read('digits')+read('weave')+`
    const canvas=document.querySelector('canvas');
    const draw=face(canvas.getContext('2d'),shape);
    window.paint=i=>{draw(i);return canvas.toDataURL().split(',')[1]};
  `});
  for(const [i,key] of [6,24,51].entries()){
    const buf=Buffer.from(await p.evaluate(i=>window.paint(i),i),'base64');
    await sharp(buf).webp({quality:88,effort:6,alphaQuality:96}).toFile(pub+'ink-'+key+'.webp');
  }
}finally{await b.close()}
