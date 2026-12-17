// The single-screen 365481c9 form in the public March 2025 capture.
// Keep the complete field set next to an actual-size detail of its last pair.
import sharp from 'sharp';
const input='lab/r3/research/squirro-wayback/demo-2025-03.png';
for(const [name,left,top,width,height] of [
 ['form',963,146,426,754],
 ['questions',969,708,257,192]
]){
 const image=await sharp(input).extract({left,top,width,height}).webp({lossless:true}).toFile('public/lab/r7/kite/v8/market/'+name+'.webp');
 console.log(name,image.width,image.height,image.size);
}
