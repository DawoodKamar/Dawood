// Author the stationery once. This is the original Sol drawing, not a screenshot
// of a UI. Only the printed leaves and three exact settled frames ship to the site.
import {open} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
const demo=process.argv[2]==='trial'
const root=demo?'lab/r5/sol/v5/measure/stock-test/':'public/lab/r5/sol/v5/'
fs.mkdirSync(root,{recursive:true})
const b=await open()
const p=await b.newPage()
const art=fs.readFileSync('src/lab/r5/sol/v4/paper.js','utf-8')
await p.addScriptTag({content:art.replaceAll('export ','')+';window.stock={sheet,printer};'})
const svg=async(name,url,width,quality,alphaQuality=88)=>{
 const out=await sharp(Buffer.from(url.split(',')[1],'base64')).resize(width).webp({quality,alphaQuality,effort:6,smartSubsample:true}).toFile(root+name+'.webp')
 console.log(name,out.width,out.height,Math.round(out.size/1024)+'KiB')
}
for (const [i,n] of [[0,6],[1,24],[2,51]]){
 const art=await p.evaluate(i=>{
   const canvas=document.createElement('canvas')
   canvas.width=1980;canvas.height=1830
   const print=stock.printer(canvas)
   print.draw(i)
   const plate=document.createElement('canvas')
   plate.width=canvas.width;plate.height=canvas.height
   const c=plate.getContext('2d')
   c.shadowColor='rgba(40,30,34,.20)';c.shadowOffsetX=16;c.shadowOffsetY=36;c.shadowBlur=42
   c.drawImage(canvas,0,0)
   return {img:plate.toDataURL(),leaf:stock.sheet(i,false,2.25).toDataURL()}
 },i)
 await svg('pile-'+n,art.img,n===6?960:n===24?1210:1600,80,85)
 await svg('ink-'+n,art.leaf,670,77,79)
}
for(const ink of [false,true]){
 const tile=await p.evaluate(ink=>stock.sheet(-1,ink,1.3).toDataURL(),ink)
 await svg(ink?'divider':'orange',tile,260,80,78)
}
await b.close()
