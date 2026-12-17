// Make the four overview sheets and visual review grids from the same set.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {readFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=fileURLToPath(new URL('../../../public/lab/r7/kite/v8/scale/',import.meta.url));
const lab=fileURLToPath(new URL('v8-assets/',import.meta.url));
mkdirSync(lab,{recursive:true});
const catalog=JSON.parse(readFileSync(new URL('../../../src/lab/r7/kite/v8/examples.json',import.meta.url)));
const ids=new Set();
const groups=Object.entries(catalog);
function canvas(width,height){return sharp({create:{width,height,channels:3,background:'#fff'}})}
for(const [id,list] of groups){
 const cols=id==='blog'||id==='podcast'?12:6;
 const sheet=[];const tw=116,th=62,gap=5;
 for(const [n,entry] of list.entries()){
  const {i,path,title}=entry;
  assert.ok(!ids.has(path));
  assert.doesNotMatch(path+' '+title,/customer|case.study|client|standard.chartered|helvetia|revenue|pricing|startup|agency|openai|llama|gemini|chatgpt|gpt-|claude|grok|devood|bank.of.england|award-winning-customer/i);
  assert.ok(path.startsWith('/'+({blog:'squirro-blog',podcast:'squirro-podcast',solutions:'solutions',agents:'agent-catalog'})[id]+'/'));
  ids.add(path);
  const image=sharp(out+'pages/'+i+'.webp');
  const info=await image.metadata();
  assert.equal(info.width,1280);
  const thumb=await image.resize(tw,th,{fit:'cover',position:'centre'}).png().toBuffer();
  sheet.push({input:thumb,left:(tw+gap)*(n%cols),top:(th+gap)*Math.floor(n/cols)});
 }
 const info=await canvas(cols*(tw+gap)-gap,list.length/cols*(th+gap)-gap).composite(sheet).webp({quality:76,smartSubsample:true}).toFile(out+id+'.webp');
 console.log(id,list.length,'examples',info.width,info.height,info.size,'bytes');
}
assert.equal(ids.size,144);
console.log(ids.size,'distinct page paths, 1280px wide');
if(!process.env.INSPECT)process.exit(0);
const pages=Object.values(catalog).flat();
for(let start=0;start<pages.length;start+=24){
 const layers=[];const width=310,step=202;
 for(const [n,{i}] of pages.slice(start,start+24).entries()){
  const left=n%4*width,top=Math.floor(n/4)*step;
  const raw=await sharp(out+'pages/'+i+'.webp').resize(width-6).png().toBuffer();
  layers.push({input:raw,left,top:top+21},{input:Buffer.from('<svg width="70" height="20"><text x="1" y="16" font-size="13" font-weight="bold">'+i+'</text></svg>'),left,top});
 }
 await canvas(width*4,step*6).composite(layers).png().toFile(lab+'inspect-'+start/24+'.png');
}

