import {browserFor,dir,version,addr} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
for(const [w,h]of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce',deviceScaleFactor:2});
 if(w>900)await p.route('**/orion/'+version+'/envelope.webp',r=>r.fulfill({contentType:'image/webp',path:'public/lab/r5/orion/'+version+'/field.webp'}));
 p.on('pageerror',err=>console.log(err.message));
 await p.goto(addr);
 const m=p.locator('.letterbox');
 await m.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(480);
 await p.locator('.letterbox.stamped').waitFor({timeout:3500});
 const get=async()=>Buffer.from(await m.locator('canvas').evaluate(c=>c.toDataURL().split(',')[1]),'base64');
 if(w>900)await sharp(await get()).webp({quality:86,alphaQuality:94}).toFile('public/lab/r5/orion/'+version+'/envelope.webp');
 await p.locator('#contact').evaluate(e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);
 const snap=async (n)=>sharp(await p.screenshot()).resize(w).png().toFile(dir+'/letter-'+w+'-'+n+'.png');
 await snap(0);
 for (const [i,name] of ['name','email','message'].entries()){
   await p.locator('[name='+name+']').fill(['Alex','test@example.org','How did you build the Demo Center?'][i]);
   await p.waitForTimeout(100);
   if((await m.getAttribute('data-valid'))!==String(i+1))throw Error('Unexpected number of raised strokes');
 }
 await p.locator('#contact').evaluate(e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);
 await snap(3);await p.close();
}
await b.close();
