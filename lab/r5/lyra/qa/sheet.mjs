import sharp from 'sharp'
const [out,w,h,n,...inputs]=process.argv.slice(2)
const width=Number(w),height=Number(h),cols=Number(n)
const images = await Promise.all(inputs.map(async (input,i)=>({
 input:await sharp(input,{limitInputPixels:false}).resize(width,height,{fit:'contain',background:'#b8b8b8'}).png().toBuffer(), 
 top:Math.floor(i/cols)*(height+6),left:(i%cols)*(width+6)
})))
await sharp({create:{width:cols*(width+6)-6,height:Math.ceil(inputs.length/cols)*(height+6)-6,channels:3,background:'#bbb'}}).composite(images).webp({quality:88}).toFile(out)
