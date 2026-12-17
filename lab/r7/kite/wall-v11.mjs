// v11: the agent catalog strip as one full-width row (the solutions group is gone).
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const pages=fileURLToPath(new URL('../../../public/lab/r7/kite/v8/scale/pages/',import.meta.url));
const out=fileURLToPath(new URL('../../../public/lab/r7/kite/v11/scale/',import.meta.url));
const catalog=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v11/examples.json',import.meta.url)));
assert.deepEqual(Object.keys(catalog),['blog','podcast','agents']);
const list=catalog.agents,cols=12,tw=116,th=62,gap=5;
const sheet=[];
for(const [n,{i,path}] of list.entries()){
 assert.ok(path.startsWith('/agent-catalog/'));
 const thumb=await sharp(pages+i+'.webp').resize(tw,th,{fit:'cover',position:'centre'}).png().toBuffer();
 sheet.push({input:thumb,left:(tw+gap)*(n%cols),top:(th+gap)*Math.floor(n/cols)});
}
const info=await sharp({create:{width:cols*(tw+gap)-gap,height:Math.ceil(list.length/cols)*(th+gap)-gap,channels:3,background:'#fff'}})
 .composite(sheet).webp({quality:76,smartSubsample:true}).toFile(out+'agents.webp');
console.log('agents',list.length,info.width,info.height,info.size,'bytes');
