import {pw} from './browser.mjs'
const [route,sel,...ws]=process.argv.slice(2)
const b=await pw.chromium.launch({args:['--enable-gpu','--use-gl=angle']})
for(const ww of ws){
 const [w,h]=ww.split('x').map(Number)
 const c=await b.newContext({viewport:{width:w,height:h||844},isMobile:w<630,hasTouch:w<630})
 const p=await c.newPage()
 p.on('pageerror',err=>console.error(err))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto('http://127.0.0.1:4321'+route,{waitUntil:'load'})
 await p.evaluate(()=>document.fonts.ready)
 console.log(ww,await p.evaluate(s=>{
 const m=n=>Math.round(n)
 let nodes=[...document.querySelectorAll(s)]
 return [document.documentElement.scrollHeight,innerWidth,document.body.scrollWidth,nodes.map(n=>{
 const {top,left,width,height}=n.getBoundingClientRect()
 return [n.className||n.localName,...[left,top,width,height].map(m)]})]},sel))
 await c.close()
}
await b.close()
