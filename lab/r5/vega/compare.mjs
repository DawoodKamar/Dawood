// Comparison sheets for the private design review. The real-site captures
// are the jury's originals, with no colour adjustments or retouching.
import {here,version} from './browser.mjs';
import sharp from 'sharp';
import {readdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=here+'/review/';
const library=here+'/../../../public/lab/versions/shots/';
const jury=process.env.JURY_CAPTURES || readdirSync(tmpdir()).map(d=>join(tmpdir(),d)+'/').find(d=>existsSync(d+'jury-ad/cal1-m0.png'));
if(!jury)throw new Error('Set JURY_CAPTURES to the directory containing the jury capture folders.');
const versions=['v1','v2','v3','v4','v5','v6'].slice(0,parseInt(version.slice(1)));
const inputs=(phone)=>{
  const w=phone?390:1440;
  const v=versions.map(id=>['Vega '+id,here+'/screens/'+id+'/'+w+'.png']);
  const past=[['Uniform','r3-uniform'],['Whiskey','r3-whiskey'],['Ember','r4-ember'],['Rogue','r4-rogue'],['Relic','r4-relic'],['Nova','r4-nova']].map(([label,id])=>[label,library+id+'-'+w+'.webp']);
  const calibration=[
    ['Yehor Herasymenko',jury+'jury-ad/cal1-'+(phone?'m0':'d0')+'.png'],
    ['Carter Ogunsola',jury+(phone?'jury-ux/cal2-p1.png':'jury-dev/cal2d-i2.png')],
    ['Garcy Studio',jury+'jury-ad/cal3-'+(phone?'m0':'d0')+'.png'],
    ['Artemii Lebedev',jury+'jury-ux/cal3-'+(phone?'p1':'d1')+'.png']
  ];
  return {past,calibration,v};
};
async function board(phone,items,tag,col=phone?4:2){
  const gap=14,cap=32,w=phone?270:642,h=phone?585:401;
  const width=(w+gap)*col+gap,height=(h+cap+gap)*Math.ceil(items.length/col)+gap;
  const layers=[];
  for(const [i,[name,path]] of items.entries()){
    const left=gap+(i%col)*(w+gap), y=gap+Math.floor(i/col)*(h+cap+gap);
    const svg=Buffer.from(`<svg width="${w}" height="${cap}" xmlns="http://www.w3.org/2000/svg"><text x="0" y="21" font-family="DejaVu Sans" font-size="15" font-weight="bold" fill="#ffffff">${name}</text></svg>`);
    layers.push({input:svg,left,top:y});
    const input=await sharp(path).resize(w,h,{fit:'contain',background:'#232329'}).png().toBuffer();
    layers.push({input,left,top:y+cap});
  }
  await sharp({create:{width,height,channels:3,background:'#232329'}}).composite(layers).jpeg({quality:91,mozjpeg:true}).toFile(dir+version+'-'+tag+(phone?'-phone':'-desktop')+'.jpg');
}
for(const phone of [true,false]){
  const {past,calibration,v}=inputs(phone);
  const examples=version==='v6'?
    [['Vega v6 · Q2 2024',here+'/screens/v6/'+(phone?390:1440)+'-dial-0.png'],['Vega v6 · Q3 2025',v.at(-1)[1]]]
    :v.slice(-2);
  await board(phone,[...examples,...past],'previous');
  await board(phone,[...examples,...calibration],'jury',phone?3:2);
  if(v.length>=3)await board(phone,v.length%2===0?v:[...v,calibration[0]],'progress',phone?(v.length>=5?3:4):2);
}
