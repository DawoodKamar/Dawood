import {browserFor,visit,dir,version} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
const {p,context}=await visit(b,1440,900,{reducedMotion:'reduce',deviceScaleFactor:2});
for(const i of [2,0,1]){
 if(i!==2||version!=='v4') await p.locator('.console label').nth(i).click();
 await p.waitForTimeout(110);
 const img=await p.evaluate(()=>document.querySelector('.stage canvas').toDataURL().split(',')[1]);
 const raw=Buffer.from(img,'base64');
 if(i===2) await sharp(raw).webp({quality:87,alphaQuality:94}).toFile('public/lab/r5/orion/'+version+'/field.webp');
 await sharp(raw).flatten({background:'#f6f6f2'}).resize({width:700}).png().toFile(dir+'/board-'+i+'.png');
}
await context.close();await b.close();
