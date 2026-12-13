import {here,version,out} from './browser.mjs';
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
for(const w of [390,1440]){
  const dir=out+'/motion/';
  const {events}=JSON.parse(fs.readFileSync(dir+w+'-run.json'));
  const at=name=>events.find(e=>e[0]===name)[1];
  const times=[
    .12,.32,.50,.70,.92,1.19,
    at('turn')+.3,at('turn')+.67,at('turn')+1.1,at('turn')+1.65,
    at('#work')+.6,at('#work')+.9,at('#work')+1.4,at('#work')+2.2,at('.production')+.68,at('.production')+1.2,
    at('#release')+1,at('test')+.69,at('test')+1.53,at('test')+1.92,at('door')-.34,at('door')+.14,at('door')+.33,at('door')+.7,
    at('back')+.18,at('back')+.36,at('back')+.76,at('#contact')+1.35
  ];
  const width=w===390?178:276,height=w===390?385:173;
  const shots=[times.slice(0,10),times.slice(10,20),times.slice(20)];
  if(events.some(e=>e[0]==='reel'))shots.push([
    at('form')+.3,at('inspect')+.4,at('inspect')+.98,at('inspect')+1.63,at('inspect')+2.04,
    at('reel')+.14,at('reel')+.75,at('reel')+.96,at('reel')+1.14,at('reel')+1.38
  ]);
  if(events.some(e=>e[0]==='read'))shots.push([
    at('form')-.24,at('form')+.14,at('form')+.5,at('read')+.12,at('read')+.44,
    at('read')+.8,at('read')+1.38,at('read')+2.12,at('read')+2.75,at('read')+3.35
  ]);
  for(const [n,list] of shots.entries()){
    const entries=[];
    for(const [i,t] of list.entries()){
      const frame=execFileSync('ffmpeg',['-loglevel','error','-threads','1','-ss',String(t),'-i',dir+w+'.webm','-vframes','1','-vf','scale='+width+':'+height,'-f','image2pipe','-vcodec','png','-threads','1','-']);
      entries.push({input:frame,left:i%5*(width+3),top:Math.floor(i/5)*(height+3)});
    }
    await sharp({create:{width:5*(width+3)-3,height:2*height+3,channels:3,background:'#333333'}}).composite(entries).jpeg({quality:89}).toFile(here+'/review/'+version+'-'+w+'-motion-'+n+'.jpg');
  }
}
