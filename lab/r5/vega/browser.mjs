import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const here=dirname(fileURLToPath(import.meta.url));
const require=createRequire(import.meta.url);
export const pw = require(resolve(dirname(process.execPath),'../lib/node_modules/@playwright/cli/node_modules/playwright-core'));
export const version = process.argv[2] || 'v1';
export const base='http://127.0.0.1:4321';
export const url=base+'/lab/r5/vega/'+version+'/';
export const out=here+'/screens/'+version;
mkdirSync(out,{recursive:true});
export async function browser(){return pw.chromium.launch({args:['--use-gl=angle','--enable-gpu']})}
export async function open(b,w,h,extra={}){
  const c = await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<815,hasTouch:w<815,...extra});
  const p = await c.newPage();
  await p.routeWebSocket(/.*/,()=>{});
  const problems=[];
  p.on('pageerror',e=>problems.push(e.message));
  p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,250))});
  return {c,p,problems};
}
export async function load(p,t=url){
  await p.goto(t,{waitUntil:'load'});
  await p.evaluate(()=>document.fonts.ready);
}
export async function slide(p,sel,from,to,moves=14,delay=16){
  const box=await p.locator(sel).boundingBox();
  const x1=box.x+box.width*from,x2=box.x+box.width*to,y=box.y+box.height*.49;
  if((await p.viewportSize()).width<815){
    const session=await p.context().newCDPSession(p);
    const touch=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
    await touch('touchStart',x1);
    for(let i=1;i<=moves;i++){await touch('touchMove',x1+(x2-x1)*i/moves);await p.waitForTimeout(delay)}
    await touch('touchEnd');await session.detach();
  }else{
    await p.mouse.move(x1,y);await p.mouse.down();
    for(let i=1;i<=moves;i++){await p.mouse.move(x1+(x2-x1)*i/moves,y);await p.waitForTimeout(delay)}
    await p.mouse.up();
  }
}
export async function visit(p,selector,percent=0){
  await p.locator(selector).evaluate((el,pc)=>{
    const box=el.getBoundingClientRect();
    window.scrollTo({top:box.top+scrollY-pc*innerHeight,behavior:'instant'});
  },percent);
}
