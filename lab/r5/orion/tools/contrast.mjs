import {browserFor,visit,dir} from './shared.mjs';
import fs from 'node:fs';
import sharp from 'sharp';
const b=await browserFor(), results=[];
const lum=(r,g,b)=>[r,g,b].map(v=>v/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const curve=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
for (const [w,h] of [[360,640],[390,844],[500,900],[768,1024],[900,1100],[901,740],[1080,800],[1440,900],[1920,1080]]){
 const {p,context}=await visit(b,w,h,{reducedMotion:'reduce'},'',80);
 await p.addStyleTag({content:'.dock{display:none!important}'});
 for(const row of ['chemistry','hazmat','workshop']){
  const root='.door[data-door="'+row+'"]';
  await p.locator(root).evaluate(async e=>{e.scrollIntoView({block:'center'});const image=e.querySelector('img');image.loading='eager';await image.decode()});
  await p.waitForTimeout(50);
  const nodes=await p.locator(root).evaluate(e=>['.year','strong'].map(s=>{
     const item=e.querySelector(s); const box=item.getBoundingClientRect(),style=getComputedStyle(item);
     return {s,x:Math.floor(box.x),y:Math.floor(box.y),r:Math.ceil(box.right),b:Math.ceil(box.bottom),color:style.color.match(/\d+/g).slice(0,3).map(Number),size:parseFloat(style.fontSize)};
  }));
  const crop=await p.locator(root).boundingBox();
  const clip={x:0,y:Math.max(0,Math.floor(crop.y)),width:w,height:Math.min(h,Math.ceil(crop.height+1))};
  const pixels=async()=>sharp(await p.screenshot({clip})).removeAlpha().raw().toBuffer();
  const words=await pixels();
  const s=await p.addStyleTag({content:root+' .year,'+root+' strong{color:transparent!important;text-shadow:none!important}'});
  const back=await pixels();
  await s.evaluate(s=>s.remove());
  const ratios=nodes.map(({s,x,y,r,b,color,size})=>{
   const values=[];
   const textL=lum(...color);
   for(let u=x;u<r;u++)for(let v=y;v<b;v++){
    const k=3*(u+(v-clip.y)*w);
    // Evaluate pixels in the strokes, excluding the antialiased edge.
    if(Math.abs(words[k]-color[0])+Math.abs(words[k+1]-color[1])+Math.abs(words[k+2]-color[2])<16){
     values.push(curve(textL,lum(back[k],back[k+1],back[k+2])))
    }
   }
   values.sort((a,b)=>a-b);
   const min=values[0],p1=values[Math.floor(values.length*.01)];
   return {s,size,min:Number(min?.toFixed(2)),p1:Number(p1?.toFixed(2)),passes:min>=(size>=18.66?3:4.5)};
  });
  results.push({w,row,ratios});
  console.log(w,row,ratios.map(v=>v.min),ratios.every(v=>v.passes)?'ok':'check');
 }
 await context.close()
}
fs.writeFileSync(dir+'/photo-contrast.json',JSON.stringify(results,null,2));
await b.close();
