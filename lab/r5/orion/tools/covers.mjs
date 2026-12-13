import {browserFor,visit,root,version} from './shared.mjs';
import sharp from 'sharp';
const b=await browserFor();
const {p,context}=await visit(b,390,844,{reducedMotion:'reduce'});
await p.evaluate(()=>{
 const h=document.querySelector('.intro h1');h.innerHTML='<span class="snap"><img alt="" src="/lab/r4/nova/portrait-640.webp"/></span><span><b>Dawood Kamar</b><span class="title">Website &amp; Product-Led Growth Lead at Squirro</span></span>';
 document.querySelector('.bio .role').remove();
});
await p.addStyleTag({content:`
 .intro{padding-block:4.4svh calc(97px + var(--offset));grid-template-rows:auto auto 1fr auto}
 .identity h1{display:flex;align-items:center;gap:15px;font-size:21px;letter-spacing:-.04em;line-height:1.22}
 .snap{display:block;width:65px;flex-shrink:0;aspect-ratio:1;overflow:hidden;position:relative;background:#dfdfd9;border-radius:50%}
 .snap img{position:absolute;left:-5%;width:110%;max-width:none;height:auto;top:5%}
 .title{display:block;font-size:16px;font-weight:575;max-width:20em;line-height:1.17;margin-top:3px;letter-spacing:-.023em;text-wrap:balance}
 .bio{margin-top:0;padding-top:0;justify-self:stretch}
 .lead{font-size:22px;line-height:1.12;font-weight:650;letter-spacing:-.035em;margin:0}
 .stage{height:min(76.46vw,44svh)}
 .stage canvas,.stage .poster{height:107%;width:107%;inset:-3.5%}
 .stage .gesture{top:3%}
 .quantity strong{font-size:clamp(52px,14vw,68px)}
 .instrument figcaption{gap:23px}
 .console label b{font-size:26px}
`});
const styles=[
 `.intro{grid-template-areas:"name" "stage" "bio" "figure";grid-template-rows:auto 1fr auto auto}.bio{margin-bottom:42px}.lead{font-size:22.5px}`,
 `.intro{grid-template-rows:auto auto 1fr auto}.bio{padding-top:34px}.lead{font-size:30.25px;font-weight:750;letter-spacing:-.045em;line-height:1.02}.lead br{display:none}.lead a{margin-block:-9px}.slide{margin-top:16px}`,
 `.intro{grid-template-rows:auto auto 1fr auto}.bio{margin-top:38px}.lead{font-size:22.5px;font-weight:685;letter-spacing:-.04em}.snap{width:76px}.quantity strong{font-size:59px}.stage{width:100vw;height:auto}.stage .gesture{top:0}`,
 `.intro{grid-template-areas:"stage" "name" "bio" "figure";grid-template-rows:auto auto 1fr auto;padding-top:1svh}.stage .gesture{top:6%}.identity h1{margin-top:12px}.snap,.identity h1 b{display:none}.identity .title{font-size:15.5px;max-width:none;margin-top:0;font-weight:700}.lead{font-size:31px;line-height:1.05;font-weight:750;letter-spacing:-.045em}.lead br{display:none}`,
 `.intro{grid-template-areas:"name" "stage" "bio" "figure";grid-template-rows:auto 1fr auto auto}.bio{margin-bottom:32px}.snap,.identity h1 b{display:none}.identity .title{font-size:15.5px;max-width:none;margin-top:0;font-weight:680}.lead{font-size:29px;line-height:1.05;font-weight:755;letter-spacing:-.041em}.lead br{display:none}`,
 `.intro{grid-template-areas:"name" "bio" "stage" "figure";grid-template-rows:auto auto 1fr auto}.snap,.identity h1 b{display:none}.identity .title{font-size:15.5px;max-width:none;margin-top:0;font-weight:640}.lead{margin-top:26px;font-size:35px;line-height:1.03;font-weight:750;letter-spacing:-.043em}.lead br{display:none}`
];
const pieces=[];
for(const [i,css]of styles.entries()){
 const s=await p.addStyleTag({content:css});
 await p.evaluate(i=>{
 const lead=document.querySelector('.lead');
 lead.innerHTML=[1,3,4,5].includes(i)?'I build <a href="#">squirro.com</a> and its demos. I own the conversion rate.':'I build <a href="#">squirro.com</a> and its demos.<br/>I own the conversion rate.';
 },i);
 await p.waitForTimeout(300);
 const part=await sharp(await p.screenshot()).resize(300).png().toBuffer();
 pieces.push({input:part,left:i%3*305,top:Math.floor(i/3)*655});
 await s.evaluate(e=>e.remove());
}
await sharp({create:{width:910,height:1305,channels:3,background:'#bbb'}}).composite(pieces).webp({quality:94}).toFile(root+'/study/covers.webp');
await context.close();await b.close()
