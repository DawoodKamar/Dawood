import {browserFor,visit,root,version} from './shared.mjs';
import fs from 'node:fs';
import sharp from 'sharp';
const b=await browserFor();
const {p,context}=await visit(b,390,844,{reducedMotion:'reduce'});
const source=fs.readFileSync('src/lab/r5/orion/v3/pins.js','utf8');
const face=`
const caps={
 D:['111110','111111','110011','110011','110011','110011','111111','111110'],
 A:['01110','11111','11011','11011','11111','11111','11011','11011'],
 W:['1100011','1100011','1101011','1101011','1111111','1111111','0110110','0110110'],
 O:['01110','11111','11011','11011','11011','11011','11111','01110'],
 K:['11011','11011','11110','11100','11100','11110','11011','11011'],
 M:['1100011','1110111','1111111','1111111','1101011','1100011','1100011','1100011'],
 R:['11110','11111','11011','11011','11110','11110','11011','11011']
};
function raised(n,i,j){
 const bottom=j<14;
 const row=(bottom?13:23)-j;
 let index=i-(bottom?2:1);
 for(const c of bottom?'KAMAR':'DAWOOD'){
   const a=caps[c];if(index<0)return false;
   if(index<a[0].length) return a[row]?.[index]==='1';
   index-=a[0].length+1;
 }
 return false;
}
`;
const modes=[
 [.344,.724,23.5,4.1,3.8],
 [.19,.792,23.5,4.8,3.6],
 [.208,.827,24,4.85,3.48],
 [.19,.88,24.15,3.6,3.1],
 [-.12,.84,23.5,4.6,3.4],
 [.145,.915,24.35,4.4,3.7]
];
const result=await p.evaluate(async ({raw,face,modes})=>{
 const views=[];
 for(const [rot,sy,origin,height,base]of modes){
   const code=raw.replace("from './metal.js'","from '/src/lab/r5/orion/v3/metal.js'").replace("import { raised } from './figures.js';",face).replace('const yaw = 0.344','const yaw = '+rot).replace('sy = 0.724','sy = '+sy).replace('const origin = 23.5','const origin = '+origin).replace('7.7+.2*cos',height+'+.2*cos').replace('j<3 && i>=Math.floor(20-n/6) && i<Math.floor(20-n/6)+n/3', '(i===35||i===37)&&(j===7||j===10||j===13)||j<3 && i>=Math.floor(20-(n-6)/6) && i<Math.floor(20-(n-6)/6)+(n-6)/3').replace('3.8+.45*cos(.29*x+.14*z)+.37*sin(.43*z+.054*x)+.44*sin(.31*x-.32*z)',base+'+.07*cos(.29*x+.14*z)+.12*sin(.43*z+.054*x)+.12*sin(.31*x-.32*z)').replace('4.52+.5*cos(.24*x)', base+'+.85+.15*cos(.24*x)').replace("from '/src/", "from '"+location.origin+"/src/");
   const blob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   const {field}=await import(blob);const c=document.createElement('canvas');
   c.style.cssText='position:absolute;width:495px;height:380px';
   document.body.append(c);
   const f=field(c);
   f.draw();
   views.push(c.toDataURL().split(',')[1]);c.remove();URL.revokeObjectURL(blob);
 }
 return views;
},{raw:source,face,modes});
const pics=await Promise.all(result.map(async (src,i)=>({input:await sharp(Buffer.from(src,'base64')).resize(435).png().toBuffer(),left:i%3*439,top:Math.floor(i/3)*343})));
await sharp({create:{width:1315,height:685,channels:3,background:'#f6f6f2'}}).composite(pics).webp({quality:94}).toFile(root+'/study/marked.webp');
await context.close();await b.close()
