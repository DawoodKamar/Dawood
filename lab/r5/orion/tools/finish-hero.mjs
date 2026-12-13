import {browserFor,visit,dir} from './shared.mjs';
const b=await browserFor();
for(const [w,h] of [[390,844],[375,667],[1440,900]]){
 const {p,context}=await visit(b,w,h,{reducedMotion:'reduce'});
 const variants=[
 `@media(max-width:900px){.identity .bio .role{font-size:clamp(14px,3.85vw,23px);max-width:none;line-height:1.1}.identity .bio{gap:14px}.identity .bio .lead{font-size:clamp(18px,5.12vw,23px);font-weight:630;line-height:1.14}.identity .nameplate{height:15.2vw}.identity .bio{margin-top:0}.nameplate .stud{ry:9.4px}}`,
 `@media(max-width:900px){.identity .bio .role{font-size:clamp(14px,3.85vw,23px);max-width:none;line-height:1.1}.identity .bio{gap:18px}.identity .bio .lead{font-size:clamp(18px,5.68vw,26px);font-weight:740;line-height:1.09;text-align:left;justify-self:start}.identity .bio .role{text-align:left;justify-self:start}.identity .nameplate{height:15.2vw}.identity .bio{margin-top:0;justify-self:stretch}.nameplate .stud{ry:9.4px}.intro{align-content:space-between;padding-top:clamp(22px,4.8svh,60px);padding-bottom:calc(99px + var(--offset))}.stage .gesture{top:6%}}`,
 `@media(max-width:900px){.identity .bio .role{font-size:clamp(14px,3.85vw,23px);max-width:none;line-height:1.1}.identity .bio{gap:17px}.identity .bio .lead{font-size:clamp(18px,5.68vw,26px);font-weight:720;line-height:1.11;text-align:left;justify-self:start}.identity .bio .role{text-align:left;justify-self:start}.identity .nameplate{height:15vw}.identity .bio{margin-top:0;justify-self:stretch}.nameplate .stud{ry:9.5px}.intro{align-content:space-evenly}.stage .gesture{top:6%}.identity .bio .lead{display:none}.quantity{gap:12px}.quantity strong{font-size:64px}.stage{transform:scale(1.05)}.intro{overflow:visible}.scale i:nth-child(5n+1){height:76%}.scale i:nth-child(20n+1){height:89%}}`
 ];
 if(w>900) {
  await p.screenshot({path:dir+'/desk.png'});
  await context.close();
  continue;
 }
 for (const [i,css] of variants.entries()){
  const s=await p.addStyleTag({content:css});
  await p.screenshot({path:dir+'/layout-'+w+'-'+i+'.png'});
  await s.evaluate(e=>e.remove())
 }
 await context.close();
}
await b.close()
