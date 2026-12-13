import {start,context,open} from './browser.mjs'
import sharp from 'sharp'
const [v='v1']=process.argv.slice(2)
const b=await start()
const {c,p}=await context(b,1200,630,{reducedMotion:'reduce'})
await open(p,v)
await p.addStyleTag({content:v!=='v1'?`

.topline,.dock,.scale,.dial,.hint{display:none!important}
.poster{
  --thing:462px!important;
  --label-height:160px!important;
  height:630px!important;min-height:630px!important;
  padding:30px 0 18px!important;
  grid-template-rows:auto calc(var(--thing) - var(--tip,var(--hang)))!important
}
.byline{width:110%!important}.role{font-size:25px!important;text-wrap:balance!important}
.lede{font-size:19px!important}
.units{font-size:19px!important}
`:'.topline,.dock,.scale,.dial,.hint{display:none!important}.poster{height:630px!important;min-height:630px!important;padding:0!important}.machine{width:465px!important}.meter{margin:0!important}.id h1{margin-bottom:32px!important}.id .signature{display:flex!important;flex-direction:column!important}.id .signature svg{width:100%!important;aspect-ratio:4.08!important}'})
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(450)
const shot=await p.screenshot()
await sharp(shot).webp({quality:90}).toFile('public/lab/r5/lyra/'+v+'/og.webp')
await c.close();await b.close()
