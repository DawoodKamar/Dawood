// Some screencast drivers omit compositor-only frames. Capture the browser
// surface at wall-clock intervals, without the timing probe used in juror.mjs.
import {pw,base,folder,goto,sizes} from './browser.mjs'
import {execFileSync} from 'node:child_process'
import sharp from 'sharp'
const [v='v5',id='workshop',width='390',way='link']=process.argv.slice(2)
const w=+width,mob=w===390,h=mob?844:900
const b=await pw.chromium.launch(),out=folder(v+'/motion'),url=base+'/lab/r5/sol/'+v+'/'
const p=await b.newPage(sizes(w,h))
const video=out+id+'-'+width
const c=await p.context().newCDPSession(p),fps=25
const sleep=ms=>p.waitForTimeout(ms)
const errors=[]
p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
await goto(p,url,1330)
const plate=p.locator('a[data-door="'+id+'"]')
await plate.evaluate(n=>n.scrollIntoView({block:'center'}));await sleep(570)
const before=await p.evaluate(()=>scrollY)
const frames=[]
let end=false
const start=performance.now()
const now=()=>performance.now()-start
const recording=(async()=>{
  while(!end&&now()<8500){
    const t=now()
    const {data}=await c.send('Page.captureScreenshot',{format:'jpeg',quality:92,fromSurface:true})
    frames.push({t:(t+now())*.5,image:Buffer.from(data,'base64')})
    const wait=1000/fps-(now()-t)
    if(wait>1)await sleep(wait)
  }
})()
let press,entered,back,land,after
try{
 await sleep(200)
 press=now()
 await plate[mob?'tap':'click']()
 await p.waitForURL('**/lab/r3/'+id+'/')
 await p.waitForFunction(()=>!document.getElementById('sol-transfer'))
 entered=now()
 await sleep(800)
 back=now()
 if(way==='link')await p.locator('[data-back]').first()[mob?'tap':'click']()
 if(way==='escape')await p.keyboard.press('Escape')
 if(way==='history')await p.goBack()
 await p.waitForURL(url+'**')
 await p.waitForFunction(()=>['sol5','sol7'].includes(document.body.dataset.page)&&!document.getElementById('sol-transfer'))
 land=now()
 await sleep(610)
 after=await p.evaluate(()=>({y:scrollY,focus:document.activeElement?.dataset.door,today:document.querySelector('.door[data-today]')?.dataset.door}))
}finally{end=true;await recording;await b.close()}
if(errors.length||before!==after.y||after.focus!==id||after.today!==id)throw new Error(JSON.stringify({after,before,errors}))
const closest=t=>frames.reduce((r,f)=>Math.abs(t-f.t)<Math.abs(t-r.t)?f:r).image
const sequence=Array.from({length:Math.ceil(frames.at(-1).t*fps/1000)},(_,i)=>closest(i*1000/fps))
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','-','-pix_fmt','yuv420p','-an','-c:v','libvpx-vp9','-threads','3','-deadline','good','-cpu-used','5','-crf','28','-b:v','0',video+'.webm'],{input:Buffer.concat(sequence)})
const targets=[press-60,press+117,press+183,press+260,press+440,entered-324,entered-191,entered-95,entered+150,back-10,back+140,back+218,back+353,back+527,land-170,land-118,land-70,land+385]
const cols=mob?6:4,cw=mob?168:340,ch=Math.round(cw*h/w)
if(!mob)targets.splice(9,0,entered+280,entered+550)
const shots=await Promise.all(targets.map(async(t,i)=>({input:await sharp(closest(t)).resize(cw,ch).png().toBuffer(),left:i%cols*(cw+4),top:Math.floor(i/cols)*(ch+4)})))
await sharp({create:{width:cols*(cw+4)-4,height:Math.ceil(shots.length/cols)*(ch+4)-4,channels:3,background:'#ddd9cd'}}).composite(shots).webp({quality:84}).toFile(video+'.webp')
console.log(id,w,way,'surface frames',frames.length,'out',Math.round(entered-press),'back',Math.round(land-back),'landed',before,after)
