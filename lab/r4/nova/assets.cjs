// Web exports of the four scene plates and the original, dated site captures.
// One-off utility, run from the site root.
const sharp = require('sharp')
const out='public/lab/r4/nova/'
const path = require('node:path')
const src = name=>path.join(__dirname, 'plates',name+'.png')
async function exportPlates(){
 for (const name of ['drums','forest','glass','ridge']) {
  const image=sharp(src(name))
  const {width,height}=await image.metadata()
  for(const w of [width,760]) {
   let plate=image.clone().resize({width:w})
   if(name==='ridge'){
    // Luminance key against the pale sky along the ridge, keeping the snow opaque.
    const {data,info}=await plate.ensureAlpha().raw().toBuffer({resolveWithObject:true})
    const guide=[[0,360],[85,376],[115,372],[125,359],[167,358],[190,332],[245,315],[282,316],[335,300],[410,284],[457,262],[522,186],[552,154],[585,116],[623,128],[680,65],[702,55],[733,75],[746,96],[771,119],[784,151],[800,160],[808,193],[816,200],[819,214],[860,248],[865,260],[912,281],[926,274],[954,283],[1000,302]]
    for(let x=0;x<info.width;x++){
     const u=x/info.width*1000, j=guide.findIndex(g=>g[0]>u)
     const [x1,y1]=guide[j-1],[x2,y2]=guide[j]
     const line=y1+(y2-y1)*(u-x1)/(x2-x1)
     for(let y=0;y<info.height;y++){
      const i=(y*info.width+x)*4,d=y/info.height*563-line
      const matte=Math.max(0, Math.min(1,(d+13)/9))*Math.min(1,Math.max(0, (220-data[i+1])/24, (d+1)/10))
      data[i+3]=Math.round(matte*255)
     }
    }
    plate=sharp(data,{raw:info})
   }
   await plate.webp({quality: w>800 ? 83 : 80}).toFile(out+'gen/'+name+(w>800?'':'-sm')+'.webp')
  }
 }
 for (const name of ['home-2024-12-modal-demo-form','demo-2026-12-live','democenter-2026-12-live']){
  await sharp('lab/r3/research/squirro-wayback/'+name+'.png').webp({quality:90}).toFile(out+name+'.webp')
 }
 for (const size of [640,1100]){
   await sharp('public/portrait.webp').resize(size).webp({quality:90}).toFile(out+'portrait-'+size+'.webp')
 }
}
exportPlates()
