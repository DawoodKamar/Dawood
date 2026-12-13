import sharp from 'sharp'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
export const out = fileURLToPath(new URL('../study/',import.meta.url))
const ids=Array.from(fs.readFileSync('src/lab/versions.ts','utf8').matchAll(/id: '([^']+)'[^\n]*route: '([^']+)'/g),m=>m[1]).slice(0,19)
export async function grid(filename,images,cols,width,height,crop='contain',gap=10) {
 const sheets=[]
 for (let [i,item] of images.entries()){
   let img=sharp(item,{limitInputPixels:false}).resize({width,height,fit:crop,position:'top',background:'#c1c3c4'})
   sheets.push({ input: await img.png().toBuffer(),top: Math.floor(i/cols)*(height+gap),left:(i%cols)*(width+gap) })
 }
 await sharp({create:{width:(width+gap)*cols-gap,height:(height+gap)*Math.ceil(images.length/cols)-gap,channels:3,background:'#939697'}}).composite(sheets).png().toFile(out+filename+'.png')
}
if(process.argv[2]=='all'){
 const paths=(slice,k)=>slice.map(i=>'public/lab/versions/shots/'+i+'-'+k+'.webp')
 for(let [i,s] of [ids.slice(0,10),ids.slice(10)].entries()) await grid('mobile'+i,paths(s,'390'),5,295,638)
 for(let i=0;i<4;i++) await grid('desktop'+i,paths(ids.slice(i*6,i*6+6),'1440'),2,665,416)
 for(let i=0;i<3;i++) await grid('full'+i,paths([ids.slice(0,7),ids.slice(7,12),ids.slice(12)][i],'390-full'),i==1?5:7,i===0?184:212,2020)
 const old='/tmp/claude-1000/jury-ad/'
 await grid('calphone',['cal1-m0','cal1-m1','cal2-m0','cal2-m1','cal3-m2','cal3-m4'].map(x=>old+x+'.png'),3,323,699)
 await grid('caldesk',['cal1-d0','cal1-d1','cal2-d0','cal2-d1','cal3-d0','cal3-d0s'].map(x=>old+x+'.png'),2,695,435)
}
