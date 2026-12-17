// Adapted from Wren’s build-mosaic script. Explicit, inspected examples only.
// The group sizes are the number of real captures here, never site totals.
import sharp from 'sharp';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const raw='lab/r8/wren/raw/';
const out='public/lab/r7/kite/v7/scale/';
mkdirSync(out+'pages/',{recursive:true});
const index=new Map(Object.entries(JSON.parse(readFileSync(raw+'index.json'))).map(([url,entry])=>[entry.i,{url,...entry}]));
const groups=[
 ['blog','squirro-blog',12,[
  209,210,214,216,217,218,219,220,221,222,223,224,
  225,226,228,229,230,231,232,233,234,235,236,237,
  239,240,241,243,244,246,248,250,251,255,256,258,
  260,261,262,263,264,265,266,267,268,271,272,273,
  274,276,277,279,280,281,282,283,284,285,286,287,
  288,289,291,292,293,296,297,298,299,300,301,302,
  311,314,315,320,321,323,324,325,326,327,328,329,
  334,336,339,343,344,345,347,365,368,370,381,387
 ]],
 ['podcast','squirro-podcast',12,[398,399,400,401,402,403,404,405,408,409,410,411,412,415,417,418,419,420,465,467,468,469,470,472]],
 ['solutions','solutions',6,[189,190,192,193,194,195,196,197,199,202,204,205]],
 ['agents','agent-catalog',6,[10,12,14,16,18,22,24,25,27,29,31,33]],
];
const catalog={},checked=new Set();
for(const [id,section,cols,list] of groups) {
 const sheet=[],pages=[];
 const tw=116,th=62,pad=5;
 for(const [j,i] of list.entries()) {
  const page=index.get(i);
  assert.ok(page?.ok&&page.status===200,i+' missing');
  const path=new URL(page.url).pathname;
  assert.ok(path.startsWith('/'+section+'/'),path);
  assert.doesNotMatch(page.title+' '+path,/customer|case.study|client|standard.chartered|helvetia|revenue|pricing|startup|agency|openai|llama|gemini|chatgpt|gpt-|claude|grok|devood|bank.of.england|award-winning-customer/i);
  assert.ok(!checked.has(path));checked.add(path);
  // Top edge includes only the menu. Crop off the bottom logo and sharing strips.
  const height=section.startsWith('squirro-')?284:366;
  const top=0;
  const crop=sharp(raw+'pages/'+page.file).extract({left:0,top,width:640,height});
  await crop.clone().webp({quality:87,smartSubsample:true}).toFile(out+'pages/'+i+'.webp');
  const tile=await crop.clone().resize(tw,th,{fit:'cover',position:'centre'}).png().toBuffer();
  sheet.push({input:tile,left:(tw+pad)*(j%cols),top:(th+pad)*Math.floor(j/cols)});
  pages.push({i,path,title:page.title.replace(/\s*\| Squirro$/,'').replace(/[–—]/g,',')});
 }
 catalog[id]=pages;
 assert.equal(list.length%cols,0);
 const stats=await sharp({create:{width:(tw+pad)*cols-pad,height:(th+pad)*list.length/cols-pad,channels:3,background:'#fff'}}).composite(sheet).webp({quality:76,smartSubsample:true}).toFile(out+id+'.webp');
 console.log(id,list.length,stats.width,stats.height,stats.size);
}
writeFileSync('src/lab/r7/kite/v7/examples.json',JSON.stringify(catalog,null,1)+'\n');
console.log(checked.size,'unique public pages');
