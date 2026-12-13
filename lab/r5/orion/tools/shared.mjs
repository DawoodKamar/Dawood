import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url);
export const {chromium}=require(path.resolve(path.dirname(process.execPath),'../lib/node_modules/@playwright/cli/node_modules/playwright-core'));
export const version=process.argv[2]||'v1', addr='http://127.0.0.1:4321/lab/r5/orion/'+version+'/', root=path.resolve('lab/r5/orion'), dir=root+'/screens/'+version;
fs.mkdirSync(dir,{recursive:true});
export async function browserFor() {return await chromium.launch({args:['--use-gl=angle','--enable-gpu']})}
export async function visit(b,w=390,h=844,extra={},suffix='',wait=1150) {
 const context=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<700,hasTouch:w<700,...extra});
 const p=await context.newPage();
 // Other studios are editing Astro routes on the same dev server. Suppress
 // Vite's development reload channel during the long, multi-route checks.
 if(process.env.ORION_STABLE==='1') await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:4321\//,()=>{});
 const errors=[];
 p.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)});
 p.on('console',m=>{if (['error','warning'].includes(m.type())){console.log(m.type(),m.text().slice(0,320));if(m.type()==='error')errors.push(m.text())}});
 await p.goto(addr+suffix,{waitUntil:'load'});
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(wait);
 return {context,p,errors};
}
export const position=async (p,target,block='center')=>{
 await p.locator(target).first().evaluate((e,block)=>e.scrollIntoView({block,behavior:'instant'}),block);
 await p.waitForTimeout(860);
}
