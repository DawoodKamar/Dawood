import {browserFor,visit,position} from './shared.mjs';
const b=await browserFor(),{p,context}=await visit(b);
p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
await p.evaluate(()=>{
 for(const name of ['pointerdown','pointerup','pointermove','pointercancel','gotpointercapture','lostpointercapture'])document.addEventListener(name,e=>{
  console.log([name,e.target.nodeName,e.target.className,e.clientX,document.querySelector('.proof').dataset.side,document.querySelector('.proof').style.getPropertyValue('--cover')].join(','));
 },{capture:true});
});
await position(p,'.proof');await p.waitForTimeout(1500);
const c=await context.newCDPSession(p);
const {x,y,width:w,height:h}=await p.locator('.prints').boundingBox();
const send=(type,t)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+w*(.2+.6*t),y:y+h*.5,id:1,radiusX:3,radiusY:3}]});
await send('touchStart',0);
for(let i=1;i<=14;i++){await send('touchMove',i/14);await p.waitForTimeout(18)}
await send('touchEnd',1);await c.detach();
await p.waitForTimeout(800);console.log('Final',await p.locator('.proof').getAttribute('data-side'));
await b.close()
