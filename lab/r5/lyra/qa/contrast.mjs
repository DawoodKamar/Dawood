import {start,context,open,dir,position} from './browser.mjs'
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
const [v='v3',...widths]=process.argv.slice(2)
const folder=dir(v)
const b=await start()
const report=[]
const lut=Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4})
const lum=(r,g,b)=>.2126*lut[r]+.7152*lut[g]+.0722*lut[b]
try {
 for(const [w,h] of [[360,640],[390,844],[428,926],[610,800],[768,1024],[791,860],[900,740],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
  if(widths.length&&!widths.includes(String(w)))continue
  const {p,c,errors}=await context(b,w,h)
  await open(p,v)
  await p.waitForTimeout(550)
  const selectors=['.machinery','.workshop','.hazmat','.chemistry']
  for(const selector of selectors){
    await position(p,selector)
    await p.waitForTimeout(120)
    const lines=await p.locator(selector).evaluate(el=>[...el.querySelectorAll('h2,p,.date,.room-title,.act')].map(t=>{
      const style=getComputedStyle(t)
      const range=new Range()
      range.selectNodeContents(t)
      return {role:t.className||t.localName,fg:style.color.match(/\d+/g).slice(0,3).map(Number),size:parseFloat(style.fontSize),weight:parseFloat(style.fontWeight),
        boxes:[...range.getClientRects()].filter(b=>b.width>12&&b.height>8).map(({x,y,width,height})=>[x,y,width,height])}
    }))
    await p.locator(selector).evaluate(el=>{el.querySelectorAll('h2,p,.date,.room-title,.act').forEach(t=>t.style.visibility='hidden')})
    const {data,info}=await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true})
    await p.locator(selector).evaluate(el=>{el.querySelectorAll('h2,p,.date,.room-title,.act').forEach(t=>t.style.visibility='')})
    for(const {role,size,weight,fg,boxes} of lines){
      const l=lum(...fg)
      const target=size>=24||weight>=700&&size>=18.66?3:4.5
      let total=0,min=100,fail=0,xy=[]
      for(const [x,y,d,e]of boxes){
        for(let i=Math.max(0,Math.floor(x));i<Math.min(w,x+d);i++)for(let j=Math.max(0,Math.floor(y));j<Math.min(h,y+e);j++){
          const index=(j*info.width+i)*3
          const back=lum(data[index],data[index+1],data[index+2])
          const value=(Math.max(back,l)+.05)/(Math.min(back,l)+.05)
          if(value<min){min=value;xy=[i,j]}
          total++
          if(value<target)fail++
        }
      }
      if(!total)continue
      report.push({w,h,selector,role,size,target,minimum:+min.toFixed(2),pct:+(100*fail/total).toFixed(2),xy})
    }
  }
  console.log(w,'fails',report.filter(a=>a.w===w&&a.minimum<a.target).map(a=>a.selector+'/'+a.role+' '+a.minimum+' ('+a.pct+'%)'),errors)
  await c.close()
 }
}finally{await b.close()}
writeFileSync(folder+'/contrast.json',JSON.stringify(report,null,1)+'\n')
if(report.some(a=>a.minimum<a.target))process.exitCode=1
