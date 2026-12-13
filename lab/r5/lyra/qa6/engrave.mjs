import {start,context,open,dir,pw,tap} from '../qa/browser.mjs'
import {writeFileSync} from 'node:fs'
const [v='v8',engine='chromium']=process.argv.slice(2)
const b=engine==='webkit'?await pw.webkit.launch():await start(),file=dir(v),results=[]
try{
 for(const [w,h] of [[360,640],[390,844],[430,932],[610,810],[768,1024],[844,390]]){
  const {p,c,errors}=await context(b,w,h,{...(engine==='webkit'&&w===390?pw.devices['iPhone 13']:{}),reducedMotion:'reduce'})
  await open(p,v);await p.waitForTimeout(450)
  const check=(pass,msg)=>{if(!pass){console.error('FAIL',engine,w,msg);process.exitCode=1}}
  if(w===390)await p.screenshot({path:file+'/'+engine+'-engraved.png',scale:'css'})
  for (const reading of ['6','24','51']) {
   await tap(p,'[data-rate="'+reading+'"]')
   await p.waitForTimeout(120)
   const result=await p.evaluate(()=>{
     const el=s=>document.querySelector(s), receipt=el('.receipt'), date=el('[data-month]'), body=el('.engraving')
     const rect=receipt.getBoundingClientRect()
     const bounds=date.getBoundingClientRect()
     const text=body.textContent
     const tests=[]
     const matrix=date.getScreenCTM()
     if(bounds.width>0){
       for(let j=0;j<date.getNumberOfChars();j++){
        if(date.textContent[j]===' ') continue
        const b=date.getExtentOfChar(j),p=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(matrix)
        tests.push(!!document.elementFromPoint(p.x,p.y)?.closest('.receipt'))
       }
     }
     return {text,delta:Math.round(el('.dock').getBoundingClientRect().top-rect.bottom),width:rect.width,height:rect.height,characters:tests.length,missed:tests.filter(x=>!x).length,above:Math.round(rect.top-bounds.top),side:Math.round(bounds.right-rect.right)}
   })
   check(result.height>=44&&result.width>=44&&result.delta>=14,'size and clearance '+JSON.stringify(result))
   check(result.missed===0&&(w===844||result.characters>=7),'date target '+JSON.stringify(result))
   check(result.text.startsWith(reading+' forms per 1,000'),'reading '+result.text)
   if(w===390)await p.screenshot({path:file+'/'+engine+'-engraved-'+reading+'.png',scale:'css'})
   results.push({engine,w,h,reading,...result})
  }
  await tap(p,'.receipt')
  await p.waitForTimeout(430)
  check(await p.locator('.screen:not([inert])').getAttribute('data-proof')==='51','capture target')
  check(!errors.length,'console')
  console.log(engine,w,results.slice(-3).map(r=>[Math.round(r.height),r.characters,r.missed,r.above,r.side]))
  await c.close()
 }
} finally {await b.close()}
writeFileSync(file+'/engraved-'+engine+'.json',JSON.stringify(results,null,1)+'\n')
