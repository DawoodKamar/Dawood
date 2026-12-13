import sharp from 'sharp';
import {dir,root,version} from './shared.mjs';
for(const w of [390,1440]){
 const image=dir+'/full-'+w+'.webp',meta=await sharp(image).metadata();
 const parts=w===390?5:4;
 const h=Math.ceil(meta.height/parts),width=w===390?289:525;
 const tiles=await Promise.all(Array.from({length:parts},async(_,i)=>({
   input:await sharp(image).extract({left:0,top:i*h,width:w,height:Math.min(h,meta.height-i*h)}).resize(width).png().toBuffer(),
   left:i%(w===390?parts:2)*(width+4),top:w===390?0:Math.floor(i/2)*(Math.ceil(h*width/w)+4)
 })));
 await sharp({create:{width:(w===390?parts:2)*(width+4)-4,height:(w===390?1:2)*(Math.ceil(h*width/w)+4)-4,channels:3,background:'#aaa'}}).composite(tiles).webp({quality:88}).toFile(root+'/study/'+version+'-cuts-'+w+'.webp')
}
