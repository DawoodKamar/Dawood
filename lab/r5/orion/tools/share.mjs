import {browserFor,visit,version} from './shared.mjs';
const b=await browserFor();
const {p,context}=await visit(b,1200,630,{reducedMotion:'reduce'});
await p.addStyleTag({content:version==='v4'
 ?'.intro{min-height:630px;height:630px;padding:64px 0 68px}.dock,.gesture,.console,.plan{display:none!important}.intro .stage{width:708px}.intro .lead{font-size:42px}.intro .quantity{font-size:20px}.intro .quantity strong{font-size:68px}.intro .credit h1{font-size:33px}.intro .role{font-size:21px}'
 :version==='v1'
 ?'.intro{min-height:630px;height:630px;padding:12px 0 26px}.dock,.gesture{display:none!important}.stage{width:600px;min-width:0}.intro .instrument figcaption{width:530px}.identity .lead{display:none}.role{font-size:27px}'
 :'.intro{min-height:630px;height:630px;padding:30px 0 38px}.intro .nameplate{height:145px}.dock,.gesture,.console,.plan{display:none!important}.intro .stage{width:570px;min-width:0}.intro .identity h1{margin-bottom:0}.intro .lead{font-size:23px}.intro .role{font-size:32px}.intro .quantity{font-size:22px}.intro .quantity strong{font-size:72px}.instrument figcaption{margin-bottom:4vw}'});
await p.waitForTimeout(300);
await p.screenshot({path:'public/lab/r5/orion/'+version+'/social.png'});
await context.close();await b.close();
