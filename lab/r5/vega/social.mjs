import {browser,open,load,here,version} from './browser.mjs';
const b=await browser();
const {p,c,problems}=await open(b,1200,630,{reducedMotion:'reduce'});
await load(p);
await p.addStyleTag({content:`
  .topline,.dock,.finger{display:none}
  .hero{height:630px;padding-block:25px 40px;grid-template-columns:49fr 51fr}
  .hero .identity .signature{font-size:98px}
  .hero .role{font-size:21px}
  .hero .intro{margin-top:42px}
  .hero .opening{font-size:37px}
  .hero .one{font-size:20px}
  .hero .conversion{font-size:20px}
  .dates button{font-size:16px}
  .hero .instrument figcaption{gap:10px;padding-top:12px}
`});
await p.waitForTimeout(110);
await p.screenshot({path:here+'/../../../public/lab/r5/vega/'+version+'/cover.png'});
await c.close();await b.close();
if(problems.length)throw new Error(problems.join(' '));
