// Render the actual solids offline. First render the entire illustration, then
// each of the leaves in the same light, keeping all their mutual shadows.
// Serve a single WebP texture. The animation itself only needs 2D drawing.
import {pw,here,version} from '../browser.mjs';
import fs from 'node:fs';
import sharp from 'sharp';
const root=here+'/../../../';
const art=root+'public/lab/r5/vega/'+version+'/';
const src=root+'src/lab/r5/vega/'+version+'/';
fs.mkdirSync(art,{recursive:true});
const file=id=>fs.readFileSync(here+'/forge/'+id+'-'+version+'.js','utf8');
const code=file('geometry')+'\n'+file('press');
const base={turn:.5,phase:1.15,lean:-.51,pitch:1.67,yaw:-.21,skew:.07,width:.45,height:.55,thick:.038};
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const p=await b.newPage();
  p.on('console',msg=>{if(msg.type()!=='debug')console.log(msg.type(),msg.text().slice(0,500))});
  p.on('pageerror',e=>console.error(e));
  await p.setContent('<canvas width=1200 height=1200></canvas>');
  await p.addScriptTag({content:code.replaceAll('export ','')+`
    const target=document.querySelector("canvas");
    const plate=press(target,{resolution:1400,retain:true});
    window.study=({params={},one=-1,indexed=false,size=1200,zoom=.86,box=null,getData=false})=>{
      const data=volume(params);
      if(getData)return Array.from(data);
      target.width=box?.[2]||size;target.height=box?.[3]||size;
      plate.draw(data,zoom,one,indexed,box&&[box[0],box[1],size]);
      return target.toDataURL();
    };
  `});
  const picture=async opts=>Buffer.from((await p.evaluate(o=>window.study(o),opts)).split(',')[1],'base64');
  const getData=async params=>p.evaluate(o=>window.study(o),{params,getData:true});
  // One alpha pixel shelf around every glyph prevents bleeding from neighbours.
  const zoom=.864;
  const dim=936;
  const scale=2;
  const params={...base};
  const data=await getData(params);
  const count=data.length/16;
  const coordinates=[];
  for(let i=0;i<count;i++){
    const leaf=data.slice(i*16,i*16+16);
    const c=d=>dim*.5*(1+zoom*leaf[d]);
    const half=d=>dim*.5*zoom*(Math.abs(leaf[3+d])+Math.abs(leaf[6+d])+Math.abs(leaf[9+d]));
    const x=Math.floor(c(0)-half(0))-2,y=Math.floor(c(1)-half(1))-2;
    const w=Math.ceil(c(0)+half(0))-x+2,h=Math.ceil(c(1)+half(1))-y+2;
    coordinates.push({i,x,y,w,h,cx:+c(0).toFixed(1),cy:+c(1).toFixed(1),above:new Int32Array(count)});
  }
  const size=dim*scale;
  const full=await picture({params,size,zoom});
  const ids=await sharp(await picture({params,indexed:true,size:dim,zoom})).ensureAlpha().raw().toBuffer();
  for(const n of [650])await sharp(full).resize(n).webp({quality:85,alphaQuality:91,effort:6}).toFile(art+'forms-'+n+'.webp');
  for(const active of [6,24]){
    const alternative=await picture({params:{...params,active},size:1300,zoom});
    await sharp(alternative).resize(650).webp({quality:81,alphaQuality:89,effort:6}).toFile(art+'forms-'+active+'.webp');
  }
  console.log('plate',count);
  for(const f of coordinates){
    const {i,x,y,w,h}=f;
    const box=[x*scale,y*scale,w*scale,h*scale];
    for(const [name,active] of [['blue',count],['white',0]]){
      const photo=await picture({params:{...params,active},zoom,one:i,size,box});
      f[name]=await sharp(photo).resize(w,h,{kernel:'lanczos3'}).png().toBuffer();
    }
    const pix=await sharp(f.blue).ensureAlpha().raw().toBuffer();
    for(let u=0;u<w;u++){
      for(let v=0;v<h;v++){
        const idx=((u+x)+(v+y)*dim)*4;
        if(pix[(u+v*w)*4+3]<205 || ids[idx+3]<254)continue;
        const j=Math.floor(ids[idx]*count/255);
        if(j<count&&j!==i)f.above[j]++;
      }
    }
  }
  const work=[...coordinates],ordered=[];
  let wrong=0;
  while(work.length){
    const scores=work.map(leaf=>work.reduce((sum,{i})=>sum+leaf.above[i],0));
    const loss=Math.min(...scores);
    const k=scores.indexOf(loss);
    wrong+=loss;
    ordered.unshift(work.splice(k,1)[0]);
  }
  console.log('draw occlusion loss',wrong);
  const montage=ordered.map(f=>({input:f.blue,left:f.x,top:f.y}));
  const blank=(width,height)=>sharp({create:{width,height,channels:4,background:'#00000000'}});
  await blank(dim,dim).composite(montage).png().toFile(here+'/review/assembled-'+version+'.png');
  // Tallest-first shelves use less decoded memory on high density screens.
  const list=[...coordinates].sort((a,b)=>b.h-a.h);
  let x=2,y=2,h=0;
  const width=1376;
  for(const f of list){
    if(x+f.w+2>width){x=2;y+=h+4;h=0}
    f.left=x;f.top=y;
    x+=f.w+4;
    h=Math.max(h,f.h);
  }
  const height=y+h+2;
  console.log('atlas',width,height*2,'bytes decoded',width*height*8);
  const layers=list.flatMap(f=>[{input:f.blue,left:f.left,top:f.top},{input:f.white,left:f.left,top:f.top+height}]);
  await blank(width,height*2).composite(layers).webp({quality:80,alphaQuality:91,effort:6}).toFile(art+'sheets.webp');
  const leaves=ordered.map(f=>[f.i,f.left,f.top,f.w,f.h,f.x,f.y,f.cx,f.cy]);
  fs.writeFileSync(src+'atlas.js','// Generated by the local solid renderer. Each row is one sheet in paint order.\n'+
    '// index, source x/y, width/height, resting x/y, centre x/y.\n'+
    'export const extent='+dim+', whiteOffset='+height+';\nexport const leaves=[\n'+leaves.map(row=>'  ['+row.join(',')+']').join(',\n')+'\n];\n');
  const iris={kind:'iris',count:51,turn:0,skew:.35,radius:.875,width:.233,height:.32,pitch:.76,thick:.021,yaw:0,lean:0,phase:0};
  const door=await picture({params:iris,size:2048,zoom:.94});
  await sharp(door).resize(864).webp({quality:80,alphaQuality:91,effort:6}).toFile(art+'iris.webp');
}finally{await b.close()}
