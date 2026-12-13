// Build a small, offline viewer from the final unscaled captures and the
// actual start-to-removal times, without copying either edition's source.
import {readFileSync,writeFileSync} from 'node:fs'
import {folder,base,goto,open,sizes} from './browser.mjs'
const out=folder('v7')
if(process.argv.includes('capture')){
  const b=await open()
  for(const [w,h] of [[390,844],[1440,900]]){
    const p=await b.newPage(sizes(w,h))
    await goto(p,base+'/lab/r5/sol/v5/',1270)
    await p.locator('.proof').evaluate(n=>scrollTo(0,n.getBoundingClientRect().top+scrollY-(innerWidth<800?24:130)))
    await p.waitForTimeout(1050)
    await p.screenshot({path:out+'screens/v5-archive-'+w+'.png'})
    await p.close()
  }
  await b.close()
}
const displays=[
 ['Cover','screens/final-W.png','Dawood Kamar, AI agents and the 51-sheet fan'],
 ['8 fields','screens/proof-W-1.png','All eight fields of the December 2024 request'],
 ['1 email','screens/proof-W-2.png','First step in December 2026, a single email field'],
 ['Rooms','screens/proof-W-5.png','Mounted photographs of the three former jobs'],
 ['Printer','screens/proof-W-7.png','The 33-page Squirro Neo receipt'],
 ['Contact','screens/proof-W-9.png','The contact form and portrait over the lake photograph'],
 ['v5 cover','../v5/screens/final-W.png','Previous cream cover'],
 ['v5 archive','screens/v5-archive-W.png','The previous two-card layout']
]
const vals=['v5-overlay','v7-measured'].map(f=>{
  const runs=JSON.parse(readFileSync(out+'measure/'+f+'.json'))
  return ['phone','desk'].map(key=>{
    const times=runs.filter(x=>x.kind===key).flatMap(x=>x.samples.map(y=>y.trip)).filter(Boolean).sort((a,b)=>a-b)
    if(times.length!==12)throw Error('Incomplete timings for '+f+' '+key)
    return Math.round((times[5]+times[6])/2)
  })
})
const choices=displays.map(([title],i)=>`<button aria-pressed="${!i}">${title}</button>`).join('\n')
const images=w=>displays.map(([,src,alt],i)=>`<img${i?' hidden':''} width="${w}" height="${w===390?844:900}" alt="${alt}" src="${src.replace('W',w)}">`).join('\n')
const chart=['Phone','Desktop'].map((name,i)=>{
 const a=vals[0][i],b=vals[1][i],limit=1200
 return `<div class="measure"><span>${name}</span><div class="bars" aria-hidden="true"><i class="a" style="width:${a/limit*100}%"></i><i class="b" style="width:${b/limit*100}%"></i></div><span><em>v5 </em>${a}</span><span><em>v7 </em>${b}</span></div>`
}).join('\n')
writeFileSync(out+'compare.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sol · Compare the cream editions</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:var(--foreground,#20201e);font:14px/1.4 var(--font-sans,system-ui)}
nav{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:0 0 12px}
button{font:600 13px/1.1 var(--font-sans,system-ui);min-height:40px;cursor:pointer;border:1px solid var(--border,#bebebb);border-radius:var(--radius,7px);color:inherit;background:transparent;padding:6px 10px}
button[aria-pressed=true]{border-color:var(--foreground,#20201e);color:var(--background,white);background:var(--foreground,#20201e)}
button:focus-visible{outline:2px solid var(--ring,#253fc0);outline-offset:2px}
main{display:grid;grid-template-columns:32% 1fr;gap:16px;align-items:start}
section,figure{margin:0;min-width:0}img{display:block;width:100%;height:auto}
[hidden]{display:none!important}figcaption,small{color:var(--muted-foreground,#5d5f65);font-size:12px;display:block;margin:0 0 5px}
header{margin:17px 0 7px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px}
header span{display:inline-flex;gap:6px;align-items:center;font-size:12px}
i{display:block;height:8px;width:10px;border-radius:1px}
.a{background:var(--chart-3,#af6750)}.b{background:var(--chart-1,#233ac4)}
.measure{display:grid;grid-template-columns:59px 1fr 35px 35px;gap:8px;align-items:center;height:35px;font-size:13px}
.measure span:not(:first-child){text-align:right;font-size:12px;font-variant-numeric:tabular-nums}
.bars{height:20px;display:grid;gap:4px}
small{margin:7px 0 0;text-wrap:pretty}em{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
@media(max-width:580px){main{grid-template-columns:minmax(0,1fr)}.phone{width:min(100%,350px);margin:auto}button{font-size:12px;min-height:44px;padding:6px 8px}}
</style>
</head>
<body>
<nav aria-label="Screen">${choices}</nav>
<main>
<figure class="phone"><figcaption>Phone · 390 × 844</figcaption>
${images(390)}</figure>
<section>
<figure><figcaption>Desktop · 1440 × 900</figcaption>
${images(1440)}</figure>
<header><strong>Median door time in ms</strong><span><i class="a"></i>v5 &nbsp; <i class="b"></i>v7</span></header>
${chart}
<small>12 trips per edition on each Chromium profile. From navigation start to the sheet clearing. The room can keep loading afterwards.</small>
</section>
</main>
<script>
const keys=[...document.querySelectorAll('button')]
keys.forEach((b,i)=>b.addEventListener('click',()=>{
 keys.forEach((key,j)=>key.setAttribute('aria-pressed',String(i===j)))
 for(const f of document.querySelectorAll('figure')) f.querySelectorAll('img').forEach((img,j)=>img.hidden=i!==j)
}))
</script>
</body>
</html>`)
console.log('Median v5 and v7',vals)
