import {browser,open,load,visit,out} from './browser.mjs';
const b=await browser();
try{
  for(const [w,h] of [[390,844],[1440,900]]){
    const {p,c,problems}=await open(b,w,h,{reducedMotion:'reduce'});
    try{
      await load(p);
      for (const selector of ['#work','.production','#release','#past','#contact']) {
        await visit(p,selector);
        await p.waitForTimeout(175);
      }
      await p.evaluate(()=>scrollTo(0,0));
      await p.waitForTimeout(280);
      await p.screenshot({path:out+'/'+w+'-reduced-full.png',fullPage:true});
      console.log(w,problems,await p.evaluate(()=>[document.body.offsetHeight,document.body.scrollWidth]));
      if(problems.length)process.exitCode=1;
    }finally{await c.close()}
  }
}finally{await b.close()}
