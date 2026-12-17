// v14 strips for the new Neo groups. Tiles stay 116x62 like the blog and podcast sheets.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const pages=fileURLToPath(new URL('../../../public/lab/r7/kite/v14/scale/pages/',import.meta.url));
const out=fileURLToPath(new URL('../../../public/lab/r7/kite/v14/scale/',import.meta.url));
const catalog=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v14/examples.json',import.meta.url)));
const tw=116,th=62,gap=5;
for(const [id,cols] of [['products',12],['teams',4],['industries',4]]){
 const list=catalog[id];assert.equal(list.length%cols,0);
 const sheet=[];
 for(const [n,{i,path}] of list.entries()){
  assert.doesNotMatch(path,/agent-catalog|data-classification/);
  const thumb=await sharp(pages+i+'.webp').resize(tw,th,{fit:'cover',position:'top'}).png().toBuffer();
  sheet.push({input:thumb,left:(tw+gap)*(n%cols),top:(th+gap)*Math.floor(n/cols)});
 }
 const info=await sharp({create:{width:cols*(tw+gap)-gap,height:list.length/cols*(th+gap)-gap,channels:3,background:'#fff'}})
  .composite(sheet).webp({quality:80,smartSubsample:true}).toFile(out+id+'.webp');
 console.log(id,list.length,info.width,info.height,info.size);
}
