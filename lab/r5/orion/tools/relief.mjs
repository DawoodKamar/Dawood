import {browserFor,visit,root,version} from './shared.mjs';
import fs from 'node:fs';
const b=await browserFor();
const {p,context}=await visit(b,1440,900,{reducedMotion:'reduce'});
const source=fs.readFileSync('src/lab/r5/orion/v1/pins.js','utf8');
const bed=`
function bed() {
 const digits={
 '6':['01110','10000','10000','11110','10001','10001','01110'],
 '2':['01110','10001','00001','00110','01000','10000','11111'],
 '4':['00010','00110','01010','10010','11111','00010','00010'],
 '5':['11111','10000','10000','11110','00001','10001','01110'],
 '1':['00100','01100','10100','00100','00100','00100','11111']
 };
 const dots=[];
 for(let j=0;j<25;j++)for(let i=0;i<40;i++){
  const x=i-19.5,z=j-12;
  const depth=-x*dz-z*dx,X=x*dx-z*dz+w/2,Y=depth*sy+25;
  const d={i,j,X,Y,depth,heights:[],hot:[],grey:[],key:[]};
  dots.push(d);
  for(const [q,n] of count.entries()){
   const si=Math.floor((i-(q===0?12:4))/3), sj=6-Math.floor((j-2)/3);
   const num=String(n)[Math.floor(si/6)];
   const glyph=digits[num]?.[sj]?.[si%6]==='1';
   const s=x*.48+z*.25;
   const wave=4+sin(.29*x+.34*z)*1.1+cos(.22*x-.66*z)*1.2+sin(.1*X)*.6;
   const plate=2.2+1.7*bell(x/17)*bell(z/10)+.3*(sin(z*.4)+cos(x*.29));
   const crest=3+3*bell((z+.7)/8)+6*bell((x-10)/10)*bell(z/7);
   const peak=2.3+8*bell((x-9)/13)*bell(z/8)+4*bell((x+12)/13)*bell((z+10)/6);
   const arrow=max(Math.abs(z)-1.3,Math.abs(x+3)-13);
   const tip=max(Math.abs(z)-(14-x),Math.abs(z)-6,x-14,9-x-Math.abs(z));
   const line=abs(z)-1.25;
   const band=Math.abs(z+.5)-1;
   const column=i-(39-(n-1)/2);
   const lineKey=abs(z)*40+(39-i)+(z>0?0:40);
   const ax=14-(2-q)*6;
   const aa=abs(z);
   const key= Math.min(Math.hypot(Math.max(0, Math.abs(x-ax+9)-9),z),(Math.abs((x-ax)+aa)*.6 + Math.max(0,aa-7)*1.3));
   const Xp=4.5+q*4.1;
   const ball=abs(Math.hypot(x,z*1.05)-Xp);
   const outline=abs(aa-(ax-x))*.6+max(0,aa-6.5)*2;
   let arrowKey=min(Math.hypot(Math.max(0,Math.abs(x-ax+11)-11),z)*1.3,outline)+.006*(42-i) +.002*z;
   if(q===0)arrowKey=Math.hypot(x+7,z*0.75);
   if(q===1)arrowKey=Math.hypot(x*.8,z);
   const bend=6*Math.sin(x*.22+1.35)*(q+2)/4.;
   const spiral=Math.abs(z-bend);
   const k=STYLE===0?(!glyph?1000:0)+Math.hypot((i-(q===0?12:4))%3-1,(j-2)%3-1)+.1*cos(i*17.9+j*59):
    STYLE===1?arrowKey:STYLE===2?ball+.06*Math.sin(i*.1):STYLE===3?lineKey:STYLE===4?spiral:Math.hypot((x+1)*.86,z);
   const ht=STYLE===0?plate+4.5*glyph:STYLE===1?crest-1.1:STYLE===2?2+5*bell(ball/2.8):STYLE===3?plate+3.3*glyph:STYLE===4?3+5*bell(spiral/4)+2*cos(x*.29):wave*1.6;
   d.heights.push(ht);d.key.push(k);
   d.grey.push((STYLE===0||STYLE===3)&&glyph);
  }
 }
 for(let q=0;q<3;q++){
  dots.sort((a,b)=>a.key[q]-b.key[q]);
  dots.forEach((p,k)=>{
   const hot=k<count[q];
   p.hot.push(hot);
   p.heights[q]+=hot?(STYLE===0?.45:STYLE===3?2:3.1):0;
  });
 }
 return dots.sort((a,b)=>a.depth-b.depth);
}
`.replaceAll('abs(', 'Math.abs(').replaceAll('Math.Math.abs','Math.abs');
for(let style=0;style<6;style++){
 const src = 'const STYLE='+style+';\n'+source.slice(0,source.indexOf('function bed()'))+bed+source.slice(source.indexOf('function shadow('));
 const data=src.replace('const yaw = 0.51','const yaw = '+([.25,.4,.47,.18,.48,.51][style])).replace('sy = 0.59','sy = '+([.72,.61,.6,.74,.59,.59][style])).replace('const sprite = p.isHot ? copper : iron','const sprite = p.isHot ? copper : p.grey[target] ? bright : iron').replace('  const copper = material(true, 0);',`  const copper=material(true,0);
 const bright=material(false,0);
 const top=bright.getContext('2d');
 top.globalCompositeOperation='source-atop';top.fillStyle='#f4f4eecc';top.fillRect(0,0,68,68*sy);`).replaceAll('height * 44','height * (44.16 + (sy-.59)*64)').replace('(0.69 * d','((.10+sy) * d');
 const buf=await p.evaluate(async src=>{
   const mod=await import(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
   const out=document.createElement('canvas');out.width=1500;out.height=390;
   const ctx=out.getContext('2d');ctx.fillStyle='#f6f6f2';ctx.fillRect(0,0,1500,390);
   let data;
   for(let q=0;q<=2;q++){
    const canvas=document.createElement('canvas');document.body.append(canvas);canvas.style.width='510px';
    const board=mod.field(canvas);
    board.draw(q);
    ctx.drawImage(canvas,q*500-5,0,510,390);
    canvas.remove();
   }
   return out.toDataURL().split(',')[1];
 },data);
 fs.writeFileSync(root+'/study/pins-'+style+'.png',Buffer.from(buf,'base64'));
}
await b.close();
