import {pw,here,version} from '../browser.mjs';
import fs from 'node:fs';
import sharp from 'sharp';
const root=here+'/../../../';
const location=here+'/forge/';
const output=root+'public/lab/r5/vega/'+version+'/';
const code=fs.readFileSync(location+'geometry-'+version+'.js','utf8')+'\n'+fs.readFileSync(location+'press-'+version+'.js','utf8');
const options=[
  {turn:.5,phase:1.15,lean:-.51,pitch:1.67,yaw:-.21,skew:.07,width:.45,height:.55,thick:.038},
  {turn:.5,phase:-.49,pitch:1.45,lean:-.36,skew:.14,width:.46,height:.51,thick:.033},
  {turn:1,phase:-.05,pitch:1.48,width:.51,height:.46,lean:-.39,yaw:-.2,skew:.32,thick:.038}
];
const samples=options.flatMap(o=>[6,24,51].map(active=>({...o,active})));
const b=await pw.chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
  const p=await b.newPage();
  p.on('console',msg=>console.log(msg.type(),msg.text().slice(0,500)));
  p.on('pageerror',e=>console.error(e));await p.setContent('<canvas width=1000 height=1000></canvas>');
  await p.addScriptTag({content:code.replaceAll('export ','')+'\nconst target=document.querySelector("canvas");const plate=press(target,{resolution:1250,retain:true});window.study=(params,size=1000,zoom=.86)=>{target.width=target.height=size;plate.draw(volume(params),zoom);return target.toDataURL()};'});
  const picture=async(opts,sz=1000,zoom=.86)=>Buffer.from((await p.evaluate(([o,n,z])=>window.study(o,n,z),[opts,sz,zoom])).split(',')[1],'base64');
  if(!process.argv.includes('save')){
    const layers=[];
    for(const [i,opts] of samples.entries()){
      const buf=await picture(opts);
      layers.push({input:await sharp(buf).resize(480,480).png().toBuffer(),left:i%3*480,top:Math.floor(i/3)*480});
    }
    await sharp({create:{width:1440,height:1440,channels:3,background:'#fbfaf7'}}).composite(layers).png().toFile(here+'/review/edition-'+version+'.png');
    await sharp(here+'/review/edition-'+version+'.png').resize(960).png().toFile(here+'/review/sm-'+version+'.png');
  }
}finally{await b.close()}
