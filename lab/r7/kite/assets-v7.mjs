// Generate the view and the three dated pairs from uncensored local originals.
// Only fixed crops are published. No crop contains a customer mark.
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const out='public/lab/r7/kite/v7/';
const dir='lab/r7/kite/v7-assets/';
mkdirSync(dir,{recursive:true});
const [opera]=JSON.parse(readFileSync('lab/r7/kite/v6-assets/photos.json'));
const src=existsSync(dir+'opera.jpg')?readFileSync(dir+'opera.jpg'):execFileSync('curl',['-fLsS','--retry','2',opera.url],{maxBuffer:4000000});
assert.equal(createHash('sha256').update(src).digest('hex'),opera.sha256);
for (const [name,left,top,width,height,size,q] of [
 ['opera-wide',684,466,3072,1664,3072,84],
 ['opera-phone',1040,220,2472,2224,1400,76],
]){
 const image=await sharp(src).extract({left,top,width,height}).resize(size).modulate({saturation:.86}).webp({quality:q,smartSubsample:true}).toFile(out+'photos/'+name+'.webp');
 console.log(name,image.width,image.height,image.size);
}
const historyDir='lab/r3/research/squirro-wayback/';
const studies=[
 ['goal-before','home-2024-03',974,0,376,84],
 ['goal-after','home-2024-12',986,54,360,74],
 ['proof-before','home-2024-12-modal-demo-form',496,410,448,208],
 ['proof-after','demo-2026-12-live',863,384,474,226],
 ['try-before','home-2024-12',496,593,450,101],
 ['try-after','home-2026-12-live',486,369,470,107]
];
for (const [id,file,left,top,width,height] of studies) {
 await sharp(historyDir+file+'.png').extract({left,top,width,height}).webp({lossless:true}).toFile(out+'market/'+id+'.webp');
}
// Close-ups of the same sample question and its source. Select only the
// working area of the captures, excluding unrelated menus and model labels.
const replay=[
 ['center',14,171,334,236],
 ['intro',23,303,344,304],
 ['04',4,108,382,172],
 ['03',3,92,384,113],
 ['02',8,448,279,77],
 ['06',3,99,384,81]
];
for(const [i,[file,x,y,w,h]] of replay.entries()){
 await sharp('lab/r8/wren/raw/demo/phone-'+file+'.png').extract({left:x*2,top:y*2,width:w*2,height:h*2}).webp({quality:95,smartSubsample:true}).toFile(out+'demo/'+i+'.webp');
}
// The desktop capture fits the whole highlighted sentence on one line.
await sharp('lab/r8/wren/raw/demo/desk-06.png')
 .extract({left:1295,top:551,width:477,height:36})
 .webp({lossless:true}).toFile(out+'demo/source.webp');
