// Assemble the review contact sheets from the actual, unscaled phone cuts
// after screens-v10.mjs has visited all six viewport sizes.
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
const dir=fileURLToPath(new URL('screens/v10/',import.meta.url));
const source=(file,size='390x844')=>dir+file+'-'+size+'.png';
const pad=12;
const sheet=(width,height,background='#eaf1f7')=>sharp({create:{width,height,channels:3,background}});
const capture=async(file,top,height)=>sharp(source(file)).extract({left:0,width:390,top,height}).png().toBuffer();
const sections=[['try',254,497],['answers',303,651],['length',277,617]];
const market=[];
let y=pad;
for(const [key,split,limit] of sections){
 const h=limit-split;
 const left=key==='answers'?'answers-page':key==='length'?'length-pixels':key+'-before';
 const right=key==='answers'?'answers-source':key==='length'?'length-screens':key+'-after';
 const row=[
  await capture(left,26,split-26),
  await capture(left,split,h),
  await capture(right,split,h)
 ];
 const height=Math.max(h,split-26)+12;
 market.push({input:await sheet(1170,height,'#fff').composite(row.map((input,i)=>({input,left:i*390,top:6}))).png().toBuffer(),left:pad,top:y});
 y+=height+pad;
}
await sheet(1170+pad*2,y).composite(market).png().toFile(dir+'three-decisions.png');
const tour=[];
for(let i=0;i<6;i++)tour.push({input:await capture('demo-'+(i+1),35,428),left:pad+(i%3)*(390+pad),top:pad+Math.floor(i/3)*(428+pad)});
await sheet(3*390+4*pad,2*428+3*pad).composite(tour).png().toFile(dir+'demo-strip.png');
for(const [out,files] of [
 ['night-shore',['night','server','mac','platform','trucks','sites']],
 ['night-interactions',['run-open','server-open','mac-held','platform-open','trucks-arrived','sky']],
 ['trucks-exhibit',['trucks','trucks-driving','trucks-arrived']],
 ['platform-exhibit',['platform','platform-two','platform-open']]
]){
 const shots=files.map((name,i)=>({input:source(name,'360x640'),left:pad+i%3*(360+pad),top:pad+Math.floor(i/3)*(640+pad)}));
 await sheet(360*3+pad*4,(640+pad)*Math.ceil(files.length/3)+pad,'#d2dde7').composite(shots).png().toFile(dir+out+'-360x640.png');
}




