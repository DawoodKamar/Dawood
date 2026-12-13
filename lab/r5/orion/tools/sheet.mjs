import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
const dir = path.resolve("lab/r5/orion/study"), jury="/tmp/claude-1000/jury-ux", early = "public/lab/versions/shots";
const sheet = async (files,name,w,h,cols=files.length)=>{
 const composites=[];
 for(const [i,f] of files.entries()){
   const left=i%cols*(w+6),top=Math.floor(i/cols)*(h+6);
   const input=await sharp(f,{limitInputPixels:false}).resize({width:w,height:h,fit:'contain',background:'#cccccc'}).png().toBuffer();
   composites.push({input,top,left});
 }
 await sharp({create:{width:cols*(w+6)-6,height:Math.ceil(files.length/cols)*(h+6)-6,channels:3,background:'#aaa'}}).composite(composites).webp({quality:88}).toFile(path.join(dir,name+'.webp'));
}
const flags=process.argv.slice(2);
if(flags[0]==='orion'){
 const all=[1,2,3,4].map(i=>early+'/r5-orion-v'+i);
 await sheet(all.map(p=>p+'-390.webp'),'orion-phones',390,844);
 await sheet(all.map(p=>p+'-1440.webp'),'orion-desktops',720,450,2);
} else if(flags[0]==='study'){
 const old=['r4-rogue','r4-ember','r4-relic','r3-uniform','r4-nova','r4-atlas','r4-zulu','r3-whiskey'];
 await sheet(old.map(x=>early+'/'+x+'-390.webp'),'before',310,671,4);
 await sheet(['r4-rogue','r4-ember','r4-relic','r3-uniform','r4-nova','r4-atlas'].map(x=>early+'/'+x+'-390-full.webp'),'full',220,2520);
 await sheet(['r4/nova/gen/glass','r4/nova/gen/drums','r3/workshop/photo/hero','r3/workshop/photo/close','r3/workshop/photo/open-doors','r4/nova/portrait-640','r4/relic/flask','r4/relic/helmet','r4/relic/wrench','r4/nova/home-2024-12-modal-demo-form','r4/nova/demo-2026-12-live','r4/nova/democenter-2026-12-live'].map(x=>'public/lab/'+x+'.webp'),'art',425,280,3);
 await sheet([1,2,3].flatMap(i=>[jury+'/cal'+i+'-d1.png',early+'/'+old[i-1]+'-1440.webp']),'desktop',730,457,2);
} else {
 for (const v of flags) {
 const ours=early+'/r5-orion-'+v, same=early+'/r4-rogue';
 await sheet([same+'-390.webp',ours+'-390.webp',...([1,2,3].map(i=>jury+'/cal'+i+'-p1.png'))],v+'-comp',314,680);
 await sheet([same+'-1440.webp',ours+'-1440.webp',...[1,3].map(i=>jury+'/cal'+i+'-d1.png'), '/tmp/claude-1000/jury-ad/cal3-d0s.png',early+'/r5-orion-v1-1440.webp'],v+'-desktop',730,457,2);
 }
}
