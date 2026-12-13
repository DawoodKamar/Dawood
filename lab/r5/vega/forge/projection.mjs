import {browser,here,version} from '../browser.mjs';
import fs from 'node:fs';import sharp from 'sharp';
const src=here+'/../../../src/lab/r5/vega/'+version+'/';
const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'');
const code=read('digits')+'\n'+read('relief');
const b=await browser();
try{
  const p=await b.newPage();
  p.on('pageerror',e=>console.log(e.message));
  await p.setContent('<canvas width="1628" height="1384"></canvas>');
  await p.addScriptTag({content:code+`
    const tissue=document.querySelector('canvas');
    const ctx=tissue.getContext('2d');
    window.take=(n,m,opts)=>{imprint(ctx,n,m,opts);return tissue.toDataURL()};
  `});
  const shot=async(n,opts={},m=n)=>Buffer.from((await p.evaluate(([i,m,opts])=>window.take(i,m,opts),[n,m,opts])).split(',')[1],'base64');
  const widths=356,heights=303;
  const samples=[];
  const poses=process.argv.includes('save')?[5]:[0,1,2,3,4,5];
  for(const [r,pose] of poses.entries()){
    for(const [i,n] of [6,24,51].entries()){
      const photo=await shot(n,{pose});
      const img=await sharp(photo).resize(widths,heights).png().toBuffer();
      samples.push({input:img,left:i*widths,top:r*heights});
      if(process.argv.includes('save')){
        await sharp(photo).resize(932).webp({quality:89,alphaQuality:92,effort:6}).toFile(here+'/../../../public/lab/r5/vega/'+version+'/relief-'+n+'.webp');
      }
    }
  }
  if(process.argv.includes('save')){
    await sharp(await shot('O',{pose:6,x:-4,y:20.5},14)).extract({left:240,top:118,width:1148,height:1148}).resize(940).webp({quality:89,alphaQuality:94,effort:6}).toFile(here+'/../../../public/lab/r5/vega/'+version+'/iris.webp');
    await sharp(await shot(33,{pose:5})).resize(932).webp({quality:89,alphaQuality:92,effort:6}).toFile(here+'/../../../public/lab/r5/vega/'+version+'/relief-33.webp');
  }
  await sharp({create:{width:widths*3,height:poses.length*heights,channels:3,background:'#f7f7f2'}}).composite(samples).png().toFile(here+'/review/projection-'+version+'.png');
}finally{await b.close()}
