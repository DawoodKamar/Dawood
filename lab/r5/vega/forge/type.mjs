import sharp from 'sharp';
import fs from 'node:fs';
import {here,version} from '../browser.mjs';
import {makeType} from '../../../../src/lab/r5/vega/v3/digits.js';
const options=[
  {x:-79,y:96,rx:-.09,sy:.88,twist:0,bend:0},
  {x:-95,y:59,rx:.02,sy:.95,twist:-.22,bend:.13,gap:35},
  {x:83,y:86,rx:-.12,sy:.92,twist:.23,bend:.21,slant:.02},
  {x:-82,y:126,rx:-.28,sy:.91,twist:-.11,bend:0,gap:36,front:1},
  {x:0,y:143,rx:0,sy:.88,twist:0,bend:.16,gap:34,front:1},
  {x:-75,y:120,rx:.03,sy:.86,twist:-.34,bend:.03,gap:20,front:1},
  {x:-105,y:92,rx:.09,sy:.88,twist:.05,bend:.12,gap:22,front:2},
  {x:-88,y:129,rx:-.04,sy:.87,twist:.16,bend:.15,gap:20,front:2},
  {x:90,y:90,rx:-.09,sy:.92,twist:.13,bend:.18,gap:24,front:3}
];
const W=740,H=635;
const pack=(k,x=0,y=0)=>{
  const g=makeType(51,k.gap);
  let svg=`<svg width="${W*2}" height="${H*2}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="blue" x1="0" y1="0" x2=".72" y2="1">
        <stop stop-color="#315ffe"/><stop offset=".42" stop-color="#1147ff"/>
        <stop offset="1" stop-color="#1922bf"/>
      </linearGradient>
      <linearGradient id="edge" x1=".1" y1="0" x2=".82" y2=".78">
        <stop stop-color="#6a9fff"/><stop offset=".5" stop-color="#244eff"/><stop offset="1" stop-color="#a7aeff"/>
      </linearGradient>
      <linearGradient id="side" x1=".04" y1="0" x2=".78" y2="1">
        <stop stop-color="#1630af"/><stop offset=".46" stop-color="#030b4d"/>
        <stop offset="1" stop-color="#06113f"/>
      </linearGradient>
    </defs>`;
  for(let i=0;i<51;i++){
    const t=i/50;
    const a=k.rx+k.twist*(t-.5),s=Math.sin(a),c=Math.cos(a);
    const dx=W/2+(k.x*(.5-t)+k.bend*(Math.sin(t*Math.PI)-.56)*g.width*.85);
    const dy=H/2+k.y*(.5-t);
    const slant=k.slant||0;
    const faces=['url(#blue)','#f7f6f1','url(#blue)','url(#side)'];
    const opacity=1;
    const top=i===50;
    const gFill=top?faces[k.front||0]:'url(#side)';
    const stroke=top?'#92b4ff':'url(#edge)';
    const paths=g.items.map(({d,x})=>`<path d="${d}" fill-rule="evenodd" transform="translate(${x-g.width*.5} -200)"/>`).join('');
    svg+=`<g transform="matrix(${c} ${s} ${-s+slant} ${c*k.sy} ${dx} ${dy})" fill="${gFill}" stroke="${stroke}" stroke-width="${top?1.1:1.2}" opacity="${opacity}">${paths}</g>`;
  }
  if(k.front===2||k.front===3){
    for(let i=0;i<15;i++){
      const t=1,a=k.rx+k.twist*.5,s=Math.sin(a),c=Math.cos(a);
      const dx=W/2-k.x*.5-k.bend*.56*g.width*.85,dy=H/2-k.y*.5;
      const paths=g.items.map(({d,x,w})=>`<g transform="translate(${x-g.width*.5+w/2} 0) scale(${1-i*.028},${1-i*.028})"><path d="${d}" fill="none" transform="translate(${-w/2} -200)"/></g>`).join('');
      svg+=`<g transform="matrix(${c} ${s} ${-s} ${c*k.sy} ${dx} ${dy})" fill="none" stroke="url(#edge)" stroke-width="1.5">${paths}</g>`;
    }
  }
  return Buffer.from(svg+'</svg>');
};
const layers=[];
for(const [i,opts] of options.entries()){
  layers.push({input:await sharp(pack(opts)).resize(380).png().toBuffer(),left:i%3*380,top:Math.floor(i/3)*326});
}
await sharp({create:{width:1140,height:978,channels:3,background:'#f8f7f2'}}).composite(layers).png().toFile(here+'/review/type-'+version+'.png');
