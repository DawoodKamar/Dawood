import {browserFor,visit,dir,root} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
const conditions=[
 '',
 `.intro{grid-template-rows:auto auto 1fr auto;align-content:start;padding-block:4.4svh calc(97px + var(--offset))}.nameplate{height:17vw}.nameplate .stud{ry:8.5px}.bio{padding-top:12px;gap:3.4svh}.stage{width:105vw;min-width:0}.stage .gesture{left:8.4%;top:7.7%}.intro{overflow:visible}body{overflow-x:clip}.console .thumb i{border-width:1px}.readout{gap:16px}.instrument figcaption{gap:22px}.quantity{gap:11px}`,
 `.intro{grid-template-rows:auto auto 1fr auto;align-content:start;padding-block:4.5svh calc(94px + var(--offset))}.nameplate{height:16.2vw}.nameplate .stud{ry:9px}.bio{padding-top:10px;gap:3svh}.stage{width:108vw;min-width:0}.stage .gesture{left:9%;top:6%}.intro{overflow:visible}body{overflow-x:clip}.lead{font-size:21px;font-weight:640}.lead a{margin-block:-13px}.readout{gap:16px}.instrument figcaption{gap:28px}.quantity{gap:12px}.quantity strong{font-size:57px}.plan{border:none}.console{--pin:32px}.scale{height:24px}.scale i{width:1px}`,
 `.intro{grid-template-rows:auto auto 1fr auto;align-content:start;padding-block:5.2svh calc(104px + var(--offset))}.nameplate{height:18.2vw}.nameplate .stud{ry:7.9px}.bio{padding-top:10px;gap:2.7svh}.stage{width:101vw}.stage .gesture{left:6%;top:6%}.intro{overflow:visible}body{overflow-x:clip}.lead{font-size:20.4px;font-weight:565}.readout{gap:16px}.instrument figcaption{gap:25px}.quantity{gap:12px}.quantity strong{font-size:53px}.console{--pin:32px}.scale{height:24px}.scale i{width:1px}.console label b{font-size:28px}.quantity .pin{display:none}`
];
const {p,context}=await visit(b,390,844,{reducedMotion:'reduce'});
const pieces=[];
for(const [i,css]of conditions.entries()){
 const style=await p.addStyleTag({content:css||'body{}'});await p.waitForTimeout(220);
 pieces.push({input:await p.screenshot(),left:i*395,top:0});await style.evaluate(e=>e.remove());
}
await sharp({create:{width:1575,height:844,channels:3,background:'#aaa'}}).composite(pieces).webp({quality:90}).toFile(root+'/study/press.webp');
for(const side of [0,1]){
 await p.locator('.compare button').nth(side).click();
 await p.locator('.proof').screenshot({path:dir+'/print-'+side+'.png'});
}
await p.locator('.ring').screenshot({path:dir+'/ring.png'});
await context.close();await b.close();
