import {browserFor,dir,version,addr} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',deviceScaleFactor:2});
await p.route('**/orion/'+version+'/{phone,check}.webp',r=>r.fulfill({contentType:'image/webp',path:'public/lab/r5/orion/'+version+'/field.webp'}));
p.on('pageerror',err=>console.log(err.message));
await p.goto(addr);
for(const [kind,target] of [['check','.tester'],['phone','.voice']]){
 const e=p.locator(target);
 await e.evaluate(el=>el.scrollIntoView({block:'center'}));
 await p.waitForTimeout(680);
 await e.locator('.built').waitFor({timeout:2200});
 const raw=Buffer.from(await e.locator('canvas').evaluate(c=>c.toDataURL().split(',')[1]),'base64');
 await sharp(raw).webp({quality:88,alphaQuality:93}).toFile('public/lab/r5/orion/'+version+'/'+kind+'.webp');
 await e.locator('button').click();await p.waitForTimeout(140);
 await sharp(await e.screenshot()).resize(530).webp({quality:91}).toFile(dir+'/grid-'+kind+'.webp')
}
await b.close();
