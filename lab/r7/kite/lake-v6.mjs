// Rebuild from the supplied clip with ffmpeg, sharp and explicit registration.
// Run from the repository root. No generative restoration or upsampling.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,mkdirSync,unlinkSync} from 'node:fs';
import sharp from 'sharp';
const source='public/bgvd-compressed.mp4';
const old='public/lab/r7/kite/v4/lake.webp';
const folder='lab/r7/kite/v6-assets/';
const screen='lab/r7/kite/screens/v6/';
const dest='public/lab/r7/kite/v6/photos/';
for(const path of [screen,dest,folder])mkdirSync(path,{recursive:true});
const ff=(vf,file)=>execFileSync('ffmpeg',['-v','error','-i',source,'-vf',vf,'-fps_mode','passthrough','-f','rawvideo','-y',file]);
const w=1504,h=232,stride=w*h;
if(!existsSync(folder+'roi.raw'))ff('crop=1504:232:80:510,format=gray',folder+'roi.raw');
const mono=readFileSync(folder+'roi.raw');
const n=mono.length/stride;
const frame=i=>mono.subarray(i*stride,(i+1)*stride);
const previous=await sharp(old).extract({left:80,top:510,width:w,height:h}).greyscale().raw().toBuffer();
const dif=(a,b)=>{let err=0;for(let j=w*60;j<w*183;j+=9)err+=Math.abs(a[j]-b[j]);return err};
// Fixed shoreline only, with extra weight on the Ferris wheel. Score real
// edge strength separately from eight-pixel codec boundaries in flat areas.
const quality=Array.from({length:n},(_,i)=>{
  const g=frame(i);let energy=0,wheel=0,lap=0,line=0,inside=0;
  for(let x=15;x<w-15;x++){
    for(let y=42;y<130+x*.045;y++){
      const k=x+y*w;
      const gx=g[k+1]-g[k-1],gy=g[k+w]-g[k-w];
      const grad=gx*gx+gy*gy;
      if(x>1250&&x<1360&&y>85)wheel+=grad;
      energy+=grad;
      lap+=Math.abs(4*g[k]-g[k+1]-g[k-1]-g[k+w]-g[k-w]);
      if(y<102&&x>635){
        if(!(x%8))line+=Math.abs(g[k]-g[k-1]);
        else inside+=Math.abs(g[k]-g[k-1]);
      }
    }
  }
  return {i,energy,wheel,lap,blocks:line-inside/7,error:dif(previous,g)};
});
const mean=k=>quality.reduce((s,z)=>s+z[k],0)/n;
for(const k of ['energy','wheel','lap','blocks']){
 const m=mean(k),sd=Math.sqrt(quality.reduce((s,z)=>s+(z[k]-m)**2,0)/n);
 for(const q of quality)q[k+'Z']=(q[k]-m)/sd;
}
for(const q of quality)q.score=q.energyZ*.35+q.wheelZ*.45+q.lapZ*.15-q.blocksZ*.05;
quality.sort((a,b)=>b.score-a.score);
const v4=quality.slice().sort((a,b)=>a.error-b.error)[0].i;
const primary=quality[0].i,reference=frame(primary);
console.log('Frames',n,'closest to v4',v4,'reference',primary,'top',quality.slice(0,15).map(q=>q.i));
const patches=[[245,53],[410,76],[576,90],[795,119],[925,135],[1050,128],[1190,129],[1294,136],[1360,135],[1446,136]];
// Search each patch for a minimum of clipped squared difference, then refine
// the match to a fraction of a pixel. Exclude the clouds and moving water.
function offset(g,x,y){
 function error(dx,dy,step){
   let loss=0;
   for(let j=-26;j<=26;j+=step){
     let ix=(y+j)*w+x-43;
     for(let k=-43;k<=43;k+=step,ix+=step){
       const d=g[ix+dy*w+dx]-reference[ix];loss+=Math.min(1820,d*d);
     }
   }
   return loss;
 }
 let X=0,Y=0,score=Infinity;
 for(let dy=-18;dy<=18;dy+=2)for(let dx=-20;dx<=20;dx+=2){
   const e=error(dx,dy,4);if(e<score){X=dx;Y=dy;score=e}
 }
 const a=X,b=Y;score=Infinity;
 for(let dy=b-2;dy<=b+2;dy++)for(let dx=a-2;dx<=a+2;dx++){
   const e=error(dx,dy,1);if(e<score){X=dx;Y=dy;score=e}
 }
 const refine=(lo,hi)=>Math.min(.5,Math.max(-.5,(lo-hi)/(2*(lo+hi-2*score)||1)));
 const dx=X+refine(error(X-1,Y,1),error(X+1,Y,1));
 const dy=Y+refine(error(X,Y-1,1),error(X,Y+1,1));
 return {x:x+80,y:y+510,dx,dy,loss:Math.sqrt(score/(53*87))};
}
// Least-squares similarity (shift, small roll and scale) with robust trimming.
function register(g){
 const points=patches.map(p=>offset(g,...p));
 let use=points;
 let a,b,tx,ty;
 function fit(){
   const avg=k=>use.reduce((s,p)=>s+p[k],0)/use.length;
   const x=avg('x'),y=avg('y'),dx=avg('dx'),dy=avg('dy');
   let den=0,xx=0,xy=0;
   for(const p of use){
    const u=p.x-x,v=p.y-y;den+=u*u+v*v;
    xx+=u*(p.dx-dx)+v*(p.dy-dy);xy+=u*(p.dy-dy)-v*(p.dx-dx);
   }
   a=xx/den;b=xy/den;tx=dx-a*x+b*y;ty=dy-b*x-a*y;
   for(const p of points)p.residual=Math.hypot(p.dx-(a*p.x-b*p.y+tx),p.dy-(b*p.x+a*p.y+ty));
 }
 for(let i=0;i<3;i++){
   fit();
   const sorted=[...use].sort((a,b)=>a.residual-b.residual);
   if(sorted.at(-1).residual<.38)break;
   use=sorted.slice(0,-1);
 }
 fit();
 const rms=Math.sqrt(use.reduce((s,p)=>s+p.residual**2,0)/use.length);
 const ferris=points[7].residual;
 return {a,b,tx,ty,rms,ferris,matched:use.length};
}
const chosen=[];
for(const q of quality){
  if(chosen.some(c=>Math.abs(c.i-q.i)<5))continue;
  const r=register(frame(q.i));
  if(r.rms>.60||r.ferris>.65)continue;
  chosen.push({i:q.i,score:q.score,...r});
  if(chosen.length>=13)break;
}
// The wheel is rotating. Keep a separate tightly spaced burst for it.
for (const i of [primary-2,primary-1,primary+1,primary+2]) {
 if(!chosen.some(f=>f.i===i))chosen.push({i,local:true,...register(frame(i))});
}
chosen.sort((a,b)=>a.i-b.i);
console.log('Selected',chosen.map(k=>[k.i,k.rms.toFixed(2),k.ferris.toFixed(2)]));
writeFileSync(folder+'alignment.json',JSON.stringify({n,primary,v4,chosen},null,2));
if(chosen.length<4)throw Error('No reliable registration');
const target=folder+'selected.raw';
ff('select='+chosen.map(c=>'eq(n\\,'+c.i+')').join('+')+',format=rgb24',target);
const colors=readFileSync(target),W=1920,H=1080,size=W*H*3;
const src=chosen.map((c,i)=>({...c,pixels:colors.subarray(i*size,(i+1)*size)}));
if(colors.length!==src.length*size)throw Error('Incomplete frame read');
const rgb=src.find(f=>f.i===primary).pixels;
const merged=Buffer.from(rgb);
// A trimmed mean, dropping the two extremes for each channel. Blend back
// to one intact frame below the waterline so moving ripples keep their form.
const lo=new Float64Array(3),hi=new Float64Array(3),sum=new Float64Array(3);
const skyline=src.filter(f=>!f.local),wheel=src.filter(f=>Math.abs(f.i-primary)<=2);
for(let y=30;y<H-30;y++)for(let x=30;x<W-30;x++){
 const nearby=x>1321&&x<1427&&y>594&&y<702;
 const frames=nearby?wheel:skyline;
 const weight=Math.min(1,Math.max(0,(641+x*.051-y)/14),Math.max(0,(1580-x)/56),(x-30)/30,(y-30)/50);
 if(!weight)continue;
 lo.fill(255);hi.fill(0);sum.fill(0);
 for(const s of frames){
  const u=x+s.tx+s.a*x-s.b*y,v=y+s.ty+s.b*x+s.a*y;
  const X=Math.floor(u),Y=Math.floor(v),fx=u-X,fy=v-Y;
  const k=(Y*W+X)*3,g=s.pixels;
  for(let channel=0;channel<3;channel++){
   const j=k+channel;
   const value=(g[j]*(1-fx)+g[j+3]*fx)*(1-fy)+(g[j+3*W]*(1-fx)+g[j+3*W+3]*fx)*fy;
   lo[channel]=Math.min(lo[channel],value);hi[channel]=Math.max(hi[channel],value);sum[channel]+=value;
  }
 }
 const k=(y*W+x)*3;
 for(let i=0;i<3;i++){
   const average=(sum[i]-lo[i]-hi[i])/(frames.length-2);
   merged[k+i]=Math.round(rgb[k+i]*(1-weight)+average*weight);
 }
}
const raw={width:W,height:H,channels:3};
const original=sharp(merged,{raw});
const clean=await original.clone().sharpen({sigma:1.04,m1:.4,m2:1.37,x1:2,y2:9,y3:8}).raw().toBuffer();
await sharp(clean,{raw}).webp({quality:95,smartSubsample:true}).toFile(dest+'stack-1920.webp');
await sharp(clean,{raw}).extract({left:450,top:183,width:1280,height:858}).webp({quality:96,smartSubsample:true}).toFile(dest+'stack-phone.webp');
const before=await sharp(old).greyscale().raw().toBuffer();
const after=await sharp(dest+'stack-1920.webp').greyscale().raw().toBuffer();
function energy(g) {
 let grad=0,count=0;
 for(let y=590;y<691;y++)for(let x=1110;x<1510;x++){
   const i=y*W+x;
   grad+=(g[i-1]-g[i+1])**2+(g[i-W]-g[i+W])**2;count++;
 }
 return Math.sqrt(grad/count);
}
console.log('Edge RMS, fixed 400 × 101 patch',energy(before),energy(after));
const crop={left:1000,top:555,width:550,height:160};
for(const [file,tag] of [[old,'before'],[dest+'stack-1920.webp','stack']]) {
 for(const scale of [1,2])await sharp(file).extract(crop).resize(550*scale,160*scale,{kernel:'nearest'}).png().toFile(screen+'shore-'+tag+'-'+scale+'x.png');
}
for (const scale of [1,2]) {
 const images=['before','stack'].map((tag,i)=>({input:screen+'shore-'+tag+'-'+scale+'x.png',left:0,top:166*scale*i}));
 await sharp({create:{width:550*scale,height:326*scale,channels:3,background:'#fff'}})
  .composite(images).png().toFile(screen+'shore-'+scale+'00-percent.png');
}
unlinkSync(folder+'roi.raw');
unlinkSync(target);
