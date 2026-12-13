import {start,context,open,dir,sizes,position,tap,drag} from './browser.mjs'
const [v='v3',label='scene',...selectors]=process.argv.slice(2)
const folder=dir(v)
const browser=await start()
try{
for (const [w,h] of sizes){
 const {p,c,errors}=await context(browser,w,h)
 await open(p,v)
 await p.waitForTimeout(1120)
 for(const key of selectors) {
   const [name,mode='center',settle='1050']=key.split('|')
   const selector='.'+name
   if(mode==='bottom')await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
   else await position(p,selector,mode==='start'?0:.5)
   await p.waitForTimeout(Number(settle))
   await p.screenshot({path:folder+'/'+label+'-'+name+'-'+w+'.png'})
 }
 console.log(w,errors)
 await c.close()
}
}finally{await browser.close()}
