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
   const shape=Math.floor(STYLE/2);
   const row=Math.floor((24-j-(shape===1?3:1))/3);
   const wide=i-(q===0?12:4);
   const si=Math.floor(wide/3);
   const sj=row;
   const num=String(n)[Math.floor(si/6)];
   let glyph=digits[num]?.[sj]?.[si%6]==='1';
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
   const rank=j*40+i;
   const bar= j<2 ? ((i>=7&&i<=32)?((i-7)*2+j):500):1000;
   const central=Math.hypot((i-(q===0?12:4))%3-1,(j-2)%3-1);
   const k=STYLE===0?rank:STYLE===1?bar:STYLE===2?39-i+(24-j)*40:STYLE===3?(!glyph?1000:0)+central+.03*cos(i*17+j*37):STYLE===4?rank:bar;
   const ht=(STYLE===5?wave*.5+1:STYLE===4?4:plate)+ (STYLE===3?2.2:STYLE===4?5.5:3.8)*glyph;
   d.heights.push(ht);d.key.push(k);
   d.grey.push(glyph);
  }
 }
 for(let q=0;q<3;q++){
  dots.sort((a,b)=>a.key[q]-b.key[q]);
  dots.forEach((p,k)=>{
   const hot=k<count[q];
   p.hot.push(hot);
   p.heights[q]+=hot?(STYLE===3?.6:STYLE===4?0:1.35):0;
  });
 }
 return dots.sort((a,b)=>a.depth-b.depth);
}
`.replaceAll('abs(', 'Math.abs(').replaceAll('Math.Math.abs','Math.abs');
for(let style=0;style<6;style++){
 const src = 'const STYLE='+style+';\n'+source.slice(0,source.indexOf('function bed()'))+bed+source.slice(source.indexOf('function shadow('));
 const data=src.replace('const yaw = 0.51','const yaw = '+([.29,.25,.14,.24,.34,.41][style])).replace('sy = 0.59','sy = '+([.71,.76,.79,.79,.67,.66][style])).replace('const sprite = p.isHot ? copper : iron','const sprite = p.isHot ? copper : p.grey[target] ? bright : iron').replace('  const copper = material(true, 0);',`  const copper=material(true,0);
 const bright=material(false,.23);
 const top=bright.getContext('2d');
 top.resetTransform();top.globalCompositeOperation='source-atop';
 const geo=top.createLinearGradient(0,0,68,0);
 for(const [i,cl] of [[0,'#4a4945'],[.12,'#d7d6d2'],[.29,'#ffffff'],[.35,'#d9dad8'],[.56,'#a5a59d'],[.85,'#676761'],[1,'#999a95']]) geo.addColorStop(i,cl);
 top.fillStyle=geo;top.fillRect(0,0,68,1538);
 top.beginPath();top.ellipse(34,2+32*sy,32,32*sy,0,0,Math.PI*2);
 top.fillStyle='#e8e8e4';top.fill();top.strokeStyle='white';top.lineWidth=2;top.stroke();`).replaceAll('height * 44','height * (44.16 + (sy-.59)*64)').replace('(0.69 * d','((.10+sy) * d');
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
 fs.writeFileSync(root+'/study/num-'+style+'.png',Buffer.from(buf,'base64'));
}
await b.close();
