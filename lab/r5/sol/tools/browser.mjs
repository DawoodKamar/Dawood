import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const require=createRequire(import.meta.url)
export const pw=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/@playwright/cli/node_modules/playwright-core')
export const base='http://127.0.0.1:4321'
export const path=fileURLToPath(new URL('../',import.meta.url))
export const folder=s=>{const p=path+s+'/';mkdirSync(p,{recursive:true});return p}
export const open=()=>pw.chromium.launch({args:['--use-gl=angle','--enable-gpu','--enable-unsafe-swiftshader']})
export const sizes=(width,height,options={})=>({viewport:{width,height},isMobile:width<769,hasTouch:width<769,deviceScaleFactor:1,...options})
export const snap=async (p,out)=>p.screenshot({path:out})
export async function goto(p,url,wait=650){
 if(!p.solClean){
  // Keep concurrent studios' dev reloads out of local capture sessions.
  await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:4321\//,socket=>{socket.send(JSON.stringify({type:'connected'}))})
  p.solClean=true
 }
 await p.goto(url,{waitUntil:'load',timeout:30000});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(wait)
}
