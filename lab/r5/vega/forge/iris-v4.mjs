import sharp from 'sharp';
import {here} from '../browser.mjs';
const {sin,cos,atan2,hypot,PI,exp,floor,round,abs,min,max,pow}=Math;
const range=(x,a=0,b=1)=>min(b,max(a,x));
const circle=PI*2;
const noise=(x,y)=>{const s=sin(x*78.233+y*51.07)*5773.878;return s-floor(s)-.5};
const ledge=(k,t)=>exp(-((k/t)**2));
const size=2550, buf=Buffer.alloc(size*size*4);
for(let j=0;j<size;j++){
  const y=(j+.5)*2/size-1;
  for(let i=0;i<size;i++){
    const x=(i+.5)*2/size-1;
    const R=hypot(x,y);
    if(R<.67)continue;
    let angle=atan2(y,x)+PI*.31;
    if(angle<0)angle+=circle;
    const a=angle/circle;
    const inner=.679+.0008*cos(angle*2);
    const outer=.925+a*.034;
    const h=(R-inner)/(outer-inner);
    const u=x/R,v=y/R;
    let red,green,blue,alpha=1;
    if(h<0)continue;
    if(h>1){
      const d=R-outer;
      alpha=exp(-d*51)*(.09+.17*(v*.5+.5));
      red=7;green=13;blue=70;
    }else{
      const lit=range(.46-.4*u-.29*v);
      const weave=7*sin(R*1204)*cos(angle*1300)+6*sin((R+.28*angle)*1065)+noise(i,j)*21;
      const band=.5+.5*cos(8*angle-.1+.3*h);
      const sheen=pow(band,3.55);
      const gloss=pow(range(.5+.5*cos(angle*2+.04)),8);
      const bevel=ledge(h-.003,.009)+ledge(h-.985,.018)+.38*ledge(h-.066,.022);
      const shadow=range(.48+.6*lit-.22*ledge(h-.035,.055)-.33*ledge(h-.948,.031));
      const tone=shadow*(.72+.17*sheen+.24*gloss);
      const edge=ledge(h-.003,.0038)*115+ledge(h-.073,.005)*69+ledge(h-.923,.005)*44+ledge(h-.99,.011)*103;
      const hotspot=pow(range(-.54*u-.842*v),36)*(.7+.3*sheen);
      const echo=pow(range(.68*u+.731*v),30);
      red=13*tone+23*sheen+11*gloss+15*hotspot+bevel*17+weave+edge+echo*19;
      green=60*tone+36*sheen+19*gloss+37*hotspot+bevel*26+weave+edge+echo*17;
      blue=245*tone+26*sheen+57*gloss+115*hotspot+bevel*45+weave+edge+echo*57;
      if(h<.077){
        red*=.56;green*=.48;blue*=.59;
      }
      const graduation=153*a,k=round(graduation);
      const line=abs(graduation-k);
      const ink=((h>.135&&h<(k%5===0?.51:.32))||(h>.794&&h<.889))&&(line<(k%5===0?.114:.072));
      if(ink){
        const z=.48+.17*lit+(k%5===0?.16:0);
        red=red*(1-z)+211*z;green=green*(1-z)+237*z;blue=blue*(1-z)+255*z;
      }
      if(a<.038){
        const ambient=1-.65*exp(-a*92)*range(h*15);
        red*=ambient;green*=ambient;blue*=ambient;
      }
      if(a>.9985||h<.005||h>.998){red+=60;green+=65;blue+=95}
      const tab=abs(a-.9765)<.009&&h>.18&&h<.82;
      if(tab){
        const t=(a-.9765)/.009;
        if(abs(t)<range(1.44*(h-.17))){red=236;green=248;blue=251}
      }
    }
    const base=(j*size+i)*4;
    buf[base]=range(red,0,255);buf[base+1]=range(green,0,255);buf[base+2]=range(blue,0,255);buf[base+3]=round(alpha*255);
  }
}
const publish=here+'/../../../public/lab/r5/vega/v4/';
await sharp(buf,{raw:{width:size,height:size,channels:4}}).resize(1120).webp({quality:91,alphaQuality:93,effort:6}).toFile(publish+'iris.webp');
await sharp(publish+'iris.webp').resize(500).flatten({background:'#f8f8f5'}).png().toFile(here+'/review/rim-v4.png');
