import sharp from 'sharp';
import fs from 'node:fs';
import {browser,here,version} from '../browser.mjs';
import {project,limit,measure} from '../../../../src/lab/r5/vega/v4/band.js';
const opt=[
  {reach:4.12,width:.82,incline:.03,angle:-.06,pitch:.164,lean:-.07,spread:.046,wrap:.38,swing:.16},
  {reach:4.19,width:.87,incline:-.095,angle:.09,pitch:.175,lean:.05,spread:.06,wrap:.64,swing:.1},
  {reach:4.1,width:.89,incline:-.125,angle:-.012,pitch:.176,lean:.003,spread:.03,wrap:.32,swing:-.08},
  {reach:4.28,width:.875,incline:-.09,angle:.06,pitch:.18,lean:.058,spread:.096,wrap:.47,swing:.06,arc:-.085},
  {reach:4.18,width:.94,incline:.008,angle:.068,pitch:.18,lean:.114,spread:.049,wrap:.66,swing:.152},
  {reach:3.9,width:1.04,incline:-.072,angle:.08,pitch:.19,lean:.095,spread:.127,wrap:.86,swing:.04},
  {reach:4.27,width:.93,incline:.01,angle:-.03,pitch:.169,lean:.055,spread:.149,wrap:.25,swing:.15},
  {reach:4.09,width:.89,incline:-.016,angle:.06,pitch:.17,lean:.066,spread:.12,wrap:.55,swing:.23,wave:.038},
  {reach:4.32,width:.81,incline:-.147,angle:.1,pitch:.155,lean:.22,spread:.073,wrap:.95,swing:.075,arc:-.095}
];
const vec=(a,b)=>a.map((k,i)=>k-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=v=>{const len=Math.hypot(...v);return v.map(x=>x/len)};
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]];
const {sin,cos,abs,pow,PI}=Math;
function tint(t,v,z,n,inside,reach,x,y){
  const sign=inside?-1:1;
  const nx=n[0]*sign,ny=n[1]*sign,nz=n[2]*sign;
  const diffuse=limit(-nx*.55-ny*.43+nz*.69);
  const spec=pow(limit(-nx*.415-ny*.22+nz*.88),13);
  const sky=pow(limit(nx*.89+ny*.26+nz*.362),13);
  const facing=1-Math.abs(nz);
  const rim=pow(facing,3);
  const depth=1-limit(.54-z*.48)*.55;
  const a=(.405+diffuse*.70+.33*sky)*depth;
  const reflected=pow(limit(nx*.44-ny*.18+nz*.85),32);
  let r=10*a+spec*25+rim*81,g=47*a+spec*56+rim*85+sky*24,b=251*a+spec*21+rim*52+sky*46;
  const edge=.5-abs(v);
  const twill=sin(t*761)*sin(v*821)*7.7+sin((t*.23+v)*1075)*5.5;
  const sheen=pow(.5+.5*cos((t+.105*v)*6.9-.18),6)*(1-limit(abs(v)*1.9)*.26);
  const velvet=(.47+.53*Math.pow(1-limit(2*abs(v)),.46));
  r+=9*reflected+15*sheen*velvet;
  g+=15*reflected+23*sheen*velvet;
  b+=18*reflected+51*sheen*velvet;
  const seed=sin(x*317.9+y*145.01)*519.139;
  const grain=12*(seed-Math.floor(seed)-.5);
  const catchlight=pow(limit(nx*.72-ny*.22+nz*.605),8);
  r+=twill+grain+15*catchlight;
  g+=twill+grain+18*catchlight;
  b+=twill+grain+52*catchlight;
  if(edge<.025&&edge>.017){r*=.78;g*=.74;b*=.84}
  if(edge<.009){r+=26;g+=31;b+=25}
  if(edge<.014){r+=20;g+=36;b+=68}
  if(abs(t)>reach-.017){r+=30;g+=70;b+=65}
  const step=t/PI*51, f=Math.abs(step-Math.round(step));
  if(abs(t)>1.38&&f<.071&&edge<((Math.round(step)%5===0)?.14:.085)&&edge>.023){r+=105;g+=106;b+=100}
  if(inside){r*=.52;g*=.59;b*=.85}
  if(edge<.004){r+=68;g+=82;b+=72}
  return [r,g,b].map(x=>limit(x,0,255));
}
function draw(opts,W,H){
  const canvas=Buffer.alloc(W*H*4);
  const depth=new Float32Array(W*H);depth.fill(-10);
  const point=project(opts);
  const [x0,x1,y0,y1]=measure(opts);
  const size=.94*Math.min(W/(x1-x0),H/(y1-y0)),cx=(x0+x1)*.5,cy=(y0+y1)*.5;
  const bound=opts.reach;
  function vertex(t,v){
    const pos=point(t,v),[x,y,z]=pos;
    const e=.0001;
    const tangent=vec(point(t+e,v),pos),side=vec(point(t,v+e),pos);
    const n=norm(cross(tangent,side));
    return [(x-cx)*size+W/2,(y-cy)*size+H/2,z,t,v,...n];
  }
  function triangle(A,B,C){
    const dx=B[0]-A[0],dy=B[1]-A[1],sx=C[0]-A[0],sy=C[1]-A[1];
    const d=dx*sy-dy*sx;
    if(!d)return;
    const l=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),r=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],C[0])));
    const t=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),b=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],C[1])));
    for(let y=t;y<=b;y++){
      for(let x=l;x<=r;x++){
        const X=x+.5-A[0],Y=y+.5-A[1];
        const u=(X*sy-sx*Y)/d,v=(dx*Y-dy*X)/d;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const k=x+y*W;
        const at=i=>A[i]+u*(B[i]-A[i])+v*(C[i]-A[i]);
        const z=at(2);
        if(z<=depth[k])continue;
        depth[k]=z;
        const rgb=tint(at(3),at(4),z,[at(5),at(6),at(7)],d<0,bound,x,y);
        canvas[k*4]=rgb[0];canvas[k*4+1]=rgb[1];canvas[k*4+2]=rgb[2];canvas[k*4+3]=255;
      }
    }
  }
  const across=20,along=720;
  const row=t=>Array.from({length:across+1},(_,j)=>vertex(t,j/across-.5));
  let a=row(-bound);
  for(let i=1;i<=along;i++){
    const b=row(-bound+2*bound*i/along);
    for(let j=0;j<across;j++){
      triangle(a[j],b[j],a[j+1]);triangle(b[j],b[j+1],a[j+1]);
    }
    a=b;
  }
  // Soft contact across the back of the loop. Compare the distance to
  // the front in the on-surface depth buffer using a spiral of taps.
  const taps=Array.from({length:36},(_,i)=>{
    const angle=2.39996*i,r=((i+.5)/36)**1.55*size*.39;
    return [Math.round(r*cos(angle)),Math.round(r*sin(angle)-r*.32)];
  });
  for(let k=0;k<W*H;k++){
    const z=depth[k];
    if(z<-5||z>.68)continue;
    let shadow=0;
    for(const [dx,dy] of taps){
      const u=k%W+dx;
      if(u>=0&&u<W&&depth[k+dy*W+dx]>z+.32)shadow++;
    }
    const f=1-limit(shadow/17)*.54;
    for(let channel=0;channel<3;channel++)canvas[4*k+channel]*=f;
  }
  return {canvas,raw:{width:W,height:H,channels:4},box:{size,cx,cy}};
}
const src=here+'/../../../src/lab/r5/vega/'+version+'/';
const pub=here+'/../../../public/lab/r5/vega/'+version+'/';
const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'');
const code=read('band')+'\n'+read('digits')+'\n'+read('weave');
const layers=[];
const b=await browser();
const p=await b.newPage();
p.on('pageerror',e=>console.log(e.message));
await p.setContent('<canvas width=840 height=740></canvas>');
await p.addScriptTag({content:code+`
  const target=document.querySelector('canvas'),ctx=target.getContext('2d');
  window.printBand=(opts,w,h,f,nums)=>{
    target.width=w;target.height=h;
    face(ctx,opts)(f,nums);
    return target.toDataURL();
  };
`});
try{
  if(process.argv.includes('count')){
    const options=[
      {reach:3.2,width:.92,incline:-.30,angle:.03,pitch:0,lean:0,spread:.0,wrap:0,swing:0},
      {reach:3.2,width:.96,incline:-.17,angle:-.05,pitch:.015,lean:.006,wrap:.26},
      {reach:3.9,width:.95,incline:.08,angle:-.04,pitch:.083,lean:-.09,wrap:.28,swing:.14},
      {reach:3.6,width:.97,incline:-.3,angle:0,pitch:0,lean:.02,wrap:.01},
      {reach:3.17,width:.78,incline:-.29,angle:.04,pitch:0,lean:.0,wrap:.31},
      {reach:3.8,width:.91,incline:-.11,angle:-.06,pitch:0,lean:-.005,wrap:.5,swing:.07},
      {reach:3.55,width:.91,incline:.05,angle:.08,pitch:0,lean:.15,wrap:.76,swing:.06},
      {reach:3.25,width:.8,incline:-.335,angle:-.06,pitch:0,lean:0,wrap:.01},
      {reach:3.3,width:.95,incline:-.105,angle:-.08,pitch:.08,lean:.06,wrap:.42,swing:.12}
    ];
    const choice=process.argv[4]?Number(process.argv[4]):-1;
    for(const [i,opts] of options.entries()){
      if(choice!==-1&&i!==choice)continue;
      const nums=['0/5','1/5','2/5','3/5','4/5','5/5'];
      const W=choice===-1?900:2250,H=W*.76;
      const {canvas,raw}=draw(opts,W,H);
      const ink=Buffer.from((await p.evaluate(([o,w,h,nums])=>window.printBand(o,w,h,5,nums),[opts,W,H,nums])).split(',')[1],'base64');
      const plate=await sharp(canvas,{raw}).composite([{input:ink}]).png().toBuffer();
      layers.push({input:await sharp(plate).resize(350,266,{fit:'fill'}).png().toBuffer(),left:i%3*350,top:Math.floor(i/3)*266});
      if(i===choice){
        fs.writeFileSync(src+'spool.js','// Geometry shared with the release check.\nexport const spool='+JSON.stringify(opts)+';\n');
        await sharp(canvas,{raw}).resize(1000,760).webp({quality:92,effort:6}).toFile(pub+'spool.webp');
      }
    }
    await sharp({create:{width:1050,height:798,channels:3,background:'#f8f8f5'}}).composite(layers).png().toFile(here+'/review/spool-'+version+(choice===-1?'':'-'+choice)+'.png');
    layers.length=0;
  }
  else if(process.argv.includes('save')){
    const choice=Number(process.argv[4]||0);
    const opts=opt[choice];
    const W=2520,H=2232;
    const {canvas,raw}=draw(opts,W,H);
    const write=(buf,file,quality=88)=>sharp(buf).resize(1155,1023,{fit:'fill'}).webp({quality,effort:6,alphaQuality:97}).toFile(pub+file+'.webp');
    const base=await sharp(canvas,{raw}).png().toBuffer();
    await write(base,'band',91);
    const frames=[];
    for(const [i,t] of [0,.25,.5,.75,1,1.25,1.5,1.75,2].entries()){
      const ink=Buffer.from((await p.evaluate(([o,w,h,t])=>window.printBand(o,w,h,t),[opts,W,H,t])).split(',')[1],'base64');
      const plate=await sharp(base).composite([{input:ink}]).png().toBuffer();
      if(Number.isInteger(t))await write(plate,'rate-'+[6,24,51][t]);
      frames.push({input:await sharp(plate).resize(350,310,{fit:'fill'}).png().toBuffer(),left:i%3*350,top:Math.floor(i/3)*310});
    }
    fs.writeFileSync(src+'shape.js','// Geometry shared with the material renderer.\nexport const shape='+JSON.stringify(opts)+';\n');
    await sharp({create:{width:1050,height:930,channels:3,background:'#f8f8f5'}}).composite(frames).png().toFile(here+'/review/threading-'+version+'-'+choice+'.png');
  }
  else for(const [i,opts] of opt.entries()){
    const W=1050,H=930;
    const {canvas,raw}=draw(opts,W,H);
    const ink=Buffer.from((await p.evaluate(([o,w,h])=>window.printBand(o,w,h,2),[opts,W,H])).split(',')[1],'base64');
    const plate=await sharp(canvas,{raw}).composite([{input:ink}]).png().toBuffer();
    layers.push({input:await sharp(plate).resize(350,310,{fit:'fill'}).png().toBuffer(),left:i%3*350,top:Math.floor(i/3)*310});
  }
  if(layers.length)await sharp({create:{width:1050,height:930,channels:3,background:'#f8f8f5'}}).composite(layers).png().toFile(here+'/review/loop-'+version+'.png');
}finally{await b.close()}
