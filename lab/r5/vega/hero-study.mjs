import sharp from 'sharp';
import {browser,open,load,here,version} from './browser.mjs';
const b=await browser();
const {p,c}=await open(b,390,844,{reducedMotion:'reduce'});
await load(p);
const options=[
  '',
  '.hero .opening{font-size:26px;text-wrap:initial}.finger{display:none}.wheel{width:110%}',
  '.hero .opening{font-size:26px;text-wrap:initial}.finger,.hero .one{display:none}.wheel{width:110%}.hero{padding-top:28px}.intro{text-align:left}',
  '.hero .opening{font-size:26px;text-wrap:initial}.finger,.hero .one{display:none}.wheel{width:111%}.hero{padding-top:28px}.identity .role{font-size:16px}.intro{order:3;text-align:center}.instrument figcaption{order:4}.conversion{font-size:17px}.hero .opening{font-size:24px}.dates button b{font-size:24px}.instrument figcaption{margin-top:-27px}',
  '.hero .opening{font-size:26px;text-wrap:initial}.finger,.hero .one{display:none}.wheel{width:110%}.hero{padding-top:26px}.identity{width:100%;display:block}.identity h1{width:77%}.hero .role{margin-top:12px}.intro{margin-bottom:-15px}.signature{gap:7px}',
  '.hero .opening{font-size:26px;text-wrap:initial}.finger,.hero .one{display:none}.wheel{width:110%}.hero{padding-top:26px}.identity{width:100%;display:block}.identity h1{width:95%}.hero .role{margin-top:12px}.signature{gap:7px}.instrument figcaption{gap:11px}.intro{text-align:left}.hero{justify-content:space-between;gap:2px}.dates button{padding-bottom:8px}.conversion{font-size:17px}.wheel{width:103%}'
];
const layers=[];
const scripts=[
  null,
  ['I build <a>squirro.com</a>.<br>I own the conversion rate.'],
  ['I build <a>squirro.com</a> and<br>own its conversion rate.'],
  ['I build <a>squirro.com</a> and own the conversion rate.'],
  ['I build <a>squirro.com</a>.<br>I own its conversion rate.'],
  ['I build <a>squirro.com</a>.<br>I own its conversion rate.']
];
for(let i=0;i<6;i++){
  const add=await p.addStyleTag({content:options[i] || 'body{}'});
  if(scripts[i])await p.locator('.opening').evaluate((e,t)=>e.innerHTML=t,scripts[i][0]);
  await p.waitForTimeout(120);
  const image=await p.screenshot();
  layers.push({input:await sharp(image).resize(321).png().toBuffer(),left:15+(i%3)*336,top:15+Math.floor(i/3)*710});
  await add.evaluate(e=>e.remove());
}
await sharp({create:{width:1023,height:1435,channels:3,background:'#232329'}}).composite(layers).jpeg({quality:92}).toFile(here+'/review/headers-'+version+'.jpg');
await c.close();await b.close();
