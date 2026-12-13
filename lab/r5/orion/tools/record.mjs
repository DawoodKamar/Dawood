import {browserFor,visit,dir,version} from './shared.mjs';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const b=await browserFor();
const mode=process.argv[3]||'phone',wide=mode.includes('wide'),w=wide?1440:390,h=wide?900:844;
const out=dir+'/motion';
fs.mkdirSync(out,{recursive:true});
const {p,context}=await visit(b,w,h,{recordVideo:{dir:out,size:{width:w,height:h}}},'',1400);
const video=p.video();
const pause=ms=>p.waitForTimeout(ms);
const go=async (s,wait=1000,block='center')=>{
 await p.locator(s).first().evaluate((e,block)=>e.scrollIntoView({block,behavior:'smooth'}),block);
 await pause(wait);
};
const click=async s=>wide?p.locator(s).first().click():p.locator(s).first().tap();
const drag=async (s,a,d)=>{
 const rect=await p.locator(s).first().boundingBox();
 const y=rect.y+rect.height*.5;
 const send=wide?null:await context.newCDPSession(p);
 const input=async (t,x)=>send?send.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,radiusX:3,radiusY:3,id:3}]}):t==='touchStart'?(await p.mouse.move(x,y),p.mouse.down()):t==='touchEnd'?p.mouse.up():p.mouse.move(x,y);
 const xp=u=>rect.x+rect.width*(a+(d-a)*u);
 await input('touchStart',xp(0));
 for(let i=1;i<=18;i++){await input('touchMove',xp(i/18));await pause(18)}
 await input('touchEnd',0);await send?.detach();
 await pause(430);
};
const journey=async id=>{
 const s='.door[data-door="'+id+'"]';
 await go(s,1040);
 await click(s+' .portal');
 await p.waitForURL('**/lab/r3/'+id+'/',{timeout:9000});
 await pause(1570);
 await click('a[data-back]');
 await p.waitForURL('**/lab/r5/orion/**',{timeout:9000});
 await pause(1400);
};
try{
 if(mode.includes('portal')){
  await journey('chemistry');await journey('hazmat');await journey('workshop');
 }else{
  if(version==='v4'){
   await click('.console label:nth-of-type(3)');await pause(960);
  }
  await drag('.stage canvas',.82,.17);
  await click('.plan');await pause(930);
  await click('.console label:nth-of-type(2)');await pause(630);
  await click('.console label:nth-of-type(3)');await pause(780);
  await click('.plan');await pause(960);
  await go('#work',1050,'start');
  await go('.proof',1650);
  const formed=await p.locator('.formation').count();
  if(formed){await drag('.prints',.14,.85);await pause(650);await drag('.prints',.86,.17);await pause(650)}
  await go('.demo',1660);
  if(await p.locator('.trigger').count()){await click('.trigger');await pause(1000)}
  await go('.calls',1520);
  await go('.voice',1080);
  if(formed){await click('.voice .formation');await pause(1200);await click('.voice .formation');await pause(1160)}
  if(await p.locator('.gate').count())await go('.gate',1550);
  if(formed){
    await go('.tester',1000);
    await click('.tester .formation');await pause(1040);await click('.tester .formation');await pause(1060)
  }
  await go('#past',1240,'start');
  await journey('workshop');
  await go('#contact',1360,'start');
  await p.locator('input[name=name]').fill('Alex');await pause(300);
  await p.locator('input[name=email]').fill('alex@example.org');await pause(300);
  await p.locator('textarea').fill('How did you test the demo form?');await pause(900);
 }
}finally{
 await context.close();await b.close();
 const file=out+'/'+mode+'.webm';
 fs.renameSync(await video.path(),file);
 const fps=mode.includes('portal')?6:2;
 const size=wide?'360:-1':'182:-1';
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',file,'-vf','fps='+fps+',scale='+size+',tile='+(wide?'4x4':'7x3')+':padding=3:color=gray',out+'/'+mode+'-%02d.jpg']);
 console.log(file)
}
