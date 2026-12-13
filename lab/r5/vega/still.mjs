import {browser,open,out,load,version} from './browser.mjs';
const b=await browser();
for(const wh of (process.argv.length>3?process.argv.slice(3):['390x844','1440x900'])){
  const [w,h]=wh.split('x').map(Number);
  const {c,p,problems}=await open(b,w,h);
  try{
    await load(p);
    await p.waitForTimeout(1300);
    await p.screenshot({path:out+'/'+w+'.png'});
    console.log(version,wh,await p.evaluate(()=>Object.fromEntries(['body','.hero','.signature','.role','.opening','.wheel','.dates','.dock','main'].map(k=>{
      const e=document.querySelector(k);if(!e)return [k,null];const r=e.getBoundingClientRect();
      return [k,[r.x,r.y,r.width,r.height].map(Math.round)];
    }))),problems);
    const step=await p.evaluate(()=>innerHeight*.7);
    for(let i=0;i<await p.evaluate(()=>document.body.scrollHeight);i+=step){
      await p.evaluate(y=>scrollTo(0,y),i);await p.waitForTimeout(110);
    }
    await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(850);
    await p.screenshot({fullPage:true,path:out+'/'+w+'-full.png'});
  }finally{await c.close()}
}
await b.close()
