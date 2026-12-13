import fs from 'node:fs';
import {here,version} from './browser.mjs';
const tour=process.argv[3]==='tour';
const states=tour?[
  {id:0,file:'',rate:'First screen',date:'Conversion'},
  {id:1,file:'-archive',rate:'Homepage',date:'December 2024'},
  {id:2,file:'-read-form',rate:'Form',date:'Enlargement'},
  {id:3,file:'-production',rate:'Launch',date:'33 pages'},
  {id:4,file:'-checked',rate:'Check',date:'Five pages'},
  {id:5,file:'-past',rate:'Portal',date:'Three rooms'}
]:[
  {id:0,file:'-dial-0',rate:'0.6%',date:'Q2 2024'},
  {id:1,file:'-dial-1',rate:'2.4%',date:'Q1 2025'},
  {id:2,file:'',rate:'5.1%',date:'Q3 2025'}
];
const selected=tour?0:2;
const imgs=(width,height)=>states.map(s=>`<img data-picture="${s.id}" ${s.id===selected?'':'hidden'} src="screens/${version}/${width}${s.file}.png" width="${width}" height="${height}" alt="Vega ${version} at ${width} by ${height}. ${s.rate} in ${s.date}."/>`).join('\n');
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vega ${version} · Dawood Kamar</title>
<style>
*{box-sizing:border-box}
body,figure{margin:0}
body{font:14px/1.3 var(--font-sans,system-ui);color:var(--foreground,inherit)}
main{display:grid;grid-template-columns:minmax(0,30fr) minmax(0,70fr);gap:14px;align-items:start}
img{display:block;width:100%;height:auto;border-radius:var(--radius,8px);box-shadow:inset 0 0 0 1px var(--border,#ccc)}
[hidden]{display:none}
figcaption{display:flex;justify-content:space-between;margin:9px 0;color:var(--muted,#727476);font-size:13px}
figcaption b{font-weight:560;color:var(--foreground,currentColor)}
nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:18px}
button{display:flex;justify-content:center;align-items:center;gap:5px 8px;flex-wrap:wrap;border:1px solid var(--border,#aaa);border-radius:var(--radius,8px);background:transparent;font:inherit;min-height:44px;padding:6px 4px;color:inherit;cursor:pointer}
button[aria-pressed=true]{background:var(--secondary,#dfe5ec);border-color:var(--foreground,#222);color:var(--secondary-foreground,currentColor)}
button:hover{border-color:var(--foreground,#222)}
button:focus-visible{outline:2px solid var(--ring,#5799ef);outline-offset:2px}
button span{font-size:13px}
${tour?'button{flex-direction:column;gap:3px}button span{color:inherit}':''}
@media(max-width:530px){
 main{grid-template-columns:minmax(0,1fr);gap:8px}
 .phone{width:min(100%,318px);justify-self:center}
 nav{margin-top:0;grid-row:1}
 .large{display:grid;gap:13px}
}
</style>
</head><body>
<main>
 <figure class="phone">${imgs(390,844)}<figcaption><b>Touch</b><span>390 × 844</span></figcaption></figure>
 <div class="large">
   <figure>${imgs(1440,900)}<figcaption><b>Desktop</b><span>1440 × 900</span></figcaption></figure>
   <nav aria-label="${tour?'Compare phone and desktop screens':'Compare the three recorded quarters'}">${states.map(s=>`<button type="button" data-show="${s.id}" aria-pressed="${s.id===selected}"><b>${s.rate}</b><span>${s.date}</span></button>`).join('')}</nav>
 </div>
</main>
<script>
const buttons=Array.from(document.querySelectorAll('[data-show]'));
for(const button of buttons){
 button.addEventListener('click',()=>{
   for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
   for(const image of document.querySelectorAll('[data-picture]'))image.hidden=image.dataset.picture!==button.dataset.show;
 });
}
</script>
</body>
</html>`;
fs.writeFileSync(here+(tour?'/walkthrough.html':'/first-screens.html'),html);
