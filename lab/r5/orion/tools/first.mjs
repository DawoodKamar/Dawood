import {browserFor,visit,position,dir} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
const sizes=process.argv.slice(3);
for(const spec of sizes.length?sizes:['390x844','1440x900']){
 const [w,h]=spec.split('x').map(Number);
 const {context,p}=await visit(b,w,h);
 console.log(w,await p.evaluate(()=>({width:document.documentElement.scrollWidth,wh:innerHeight,height:document.documentElement.scrollHeight,words:document.querySelector('main').innerText.trim().split(/\s+/).length,boxes:[...document.querySelectorAll('.nameplate,.stage,.quantity,.console,.dock')].map(el=>[el.className.baseVal||el.className,...['left','top','width','height'].map(k=>Math.round(el.getBoundingClientRect()[k]))])})));
 await p.screenshot({path:dir+'/first-'+spec+'.png'});
 if(!sizes.length){
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<H;y+=h*.68){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(150)}
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(1000);
  await p.evaluate(async()=>{await Promise.all([...document.images].map(async img=>{img.loading='eager';await img.decode()}))});
  const pic=await p.screenshot({fullPage:true});
  await sharp(pic).webp({quality:88}).toFile(dir+'/full-'+w+'.webp');
  await sharp(pic).resize({width:w>600?670:320}).webp({quality:88}).toFile(dir+'/small-'+w+'.webp');
 }
 await context.close()
}
await b.close()
