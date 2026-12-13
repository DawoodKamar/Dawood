import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const require=createRequire(import.meta.url)
export const pw=require(path.resolve(path.dirname(process.execPath),'../lib/node_modules/@playwright/cli/node_modules/playwright-core'))
export const out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../screens')
export const url='http://127.0.0.1:4321/lab/r5/lyra/'
export const sleep=(page,ms)=>page.waitForTimeout(ms)
export const sizes=[[390,844],[1440,900]]
export const dir=(v)=>{const dest=path.join(out,v);mkdirSync(dest,{recursive:true});return dest}
export const start=()=>pw.chromium.launch({args:['--enable-gpu','--use-gl=angle']})
export const context=async(browser,w,h,options={})=>{
 const c=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<=600,hasTouch:w<=600,...options})
 const p=await c.newPage()
 // A different studio saving its files can trigger an unrelated Vite
 // navigation during a recording. Keep Vite errors and all page traffic.
 if(process.env.LYRA_FREEZE_HMR==='1'){
   await p.routeWebSocket('ws://127.0.0.1:4321/**',socket=>{
     const server=socket.connectToServer()
     server.onMessage(message=>{
       let kind
       try{kind=JSON.parse(message).type}catch{}
       if(kind==='update'||kind==='full-reload'){console.log('Vite skipped',kind);return}
       socket.send(message)
     })
   })
 }
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 p.on('response',resp=>{if(resp.status()>399)console.log('http',resp.status(),resp.url())})
 return {c,p,errors}
}
export async function open(p,v,y=''){
 await p.goto(url+v+'/'+y,{waitUntil:'load'})
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForFunction(()=>document.documentElement.classList.contains('js'),{timeout:2500})
}
export async function drag(p,target,startX=.77,endX=.12,n=21,ms=15){
 const rect=await p.locator(target).boundingBox()
 const x1=rect.x+rect.width*startX, y=rect.y+rect.height*.58
 const amount=rect.width*(endX-startX)
 const touch=await p.evaluate(()=>navigator.maxTouchPoints>0)
 const cd=touch?await p.context().newCDPSession(p):null
 async function doTouch(type,x){
  return cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:3,radiusY:3,force:.65,id:5}]})
 }
 if(touch)await doTouch('touchStart',x1)
 else {await p.mouse.move(x1,y);await p.mouse.down()}
 for(let i=1;i<=n;i++){
  const x=x1+amount*i/n
  if(touch)await doTouch('touchMove',x)
  else await p.mouse.move(x,y)
  await p.waitForTimeout(ms)
 }
 if(touch){await doTouch('touchEnd');await cd.detach()}
 else await p.mouse.up()
}
export const position=async (p,s,f=.5)=>p.locator(s).evaluate((el,ratio)=>{
 const {top,height}=el.getBoundingClientRect()
 scrollTo(0,top+scrollY+height*ratio-innerHeight*ratio)
},f)
export const tap=async(p,s)=>{
 if(await p.evaluate(()=>navigator.maxTouchPoints>0))return p.locator(s).tap({timeout:3500})
 return p.locator(s).click({timeout:3500})
}
