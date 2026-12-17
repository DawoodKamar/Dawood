// Download the credited originals. Abort on a changed source. No synthesis.
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const photos=JSON.parse(readFileSync(new URL('v6-assets/photos.json',import.meta.url)));
const dir=new URL('../../../public/lab/r7/kite/v6/photos/',import.meta.url);
const crops={
  opera:{wide:[0,256,4032,2016],phone:[1040,220,2472,2224],saturation:.86},
  spires:{wide:[0,0,14199,6352],phone:[2860,150,9088,6201],saturation:.64},
};
for (const {id,url,sha256} of photos){
 const input=execFileSync('curl',['-fLsS','--retry','2',url],{maxBuffer:80*1024*1024});
 assert.equal(createHash('sha256').update(input).digest('hex'),sha256,id+' changed, confirm source and license');
 const {saturation}=crops[id];
 for(const size of ['phone','wide']){
  const [left,top,width,height]=crops[id][size];
  const meta=await sharp(input).extract({left,top,width,height}).resize(size==='phone'?1600:3520).modulate({saturation})
    .webp({quality:88,smartSubsample:true}).toFile(new URL(id+'-'+size+'.webp',dir).pathname);
  console.log(id,size,meta.width,meta.height);
 }
}
