import { open,sizes,base,goto } from './browser.mjs'
import { grid } from './study.mjs'
const [v='v4',config='a']=process.argv.slice(2)
const b=await open()
const p=await b.newPage(sizes(1440,900,{reducedMotion:'reduce'}))
await goto(p,base+'/lab/r5/sol/'+v+'/')
const common=`.cue{width:calc(var(--size)*.147);top:calc(50% + var(--size)*.247);left:calc(50% - var(--size)*.35)}
.quarters button+button:before{width:18%;right:91%;top:33%;height:1.7px;background:var(--ink)}
.quarters button+button:after{content:'';width:8px;height:8px;position:absolute;right:91%;top:calc(33% - 3px);border-top:2px solid var(--ink);border-right:2px solid var(--ink);rotate:45deg}`
const other=`.poster{grid-template:'name fan' 1fr 'pitch fan' auto 'pitch scale' auto / minmax(0,.95fr) minmax(0,1.05fr);padding:5vh 4vw 105px;column-gap:3vw;row-gap:1.3vh}
  .masthead{align-self:center} .masthead p{font-size:1.67vw;max-width:100%;margin-left:.2vw}
  .masthead h1{height:min(29vw,50vh)}.masthead h1>.sol-word{display:none}.stacked{display:grid;gap:1.3vh;grid-template-rows:1fr 1fr;width:100%;height:100%}
  .stacked .sol-word{min-height:0}
  .pitch{font-size:2.7vw;max-width:none;line-height:1.1;margin:1em 0 .25em}
  .pitch span{margin:0}
  .scale{max-width:100%;justify-self:center;width:min(96%,28vw)}
  .pile{top:50%;width:117%;max-height:107%}
`
const tuck=`.poster{grid-template:'name fan' 1fr 'pitch fan' auto 'scale fan' auto / minmax(0,.92fr) minmax(0,1.08fr)}
  .scale{justify-self:start;margin-left:-1vw;margin-top:1vh}
  .pitch{font-size:2.4vw}
  .pile{width:130%;max-height:110%}`
const badge=`.poster{padding-inline:6vw;column-gap:5vw}.masthead p{font-size:1.6vw}.masthead h1{height:43vh}.pitch{font-size:2.49vw}.pile{width:128%;max-height:115%}`
const over=`.poster{grid-template:'name name name' auto 'pitch fan scale' 1fr / 1fr 2.28fr 1fr}.masthead h1{height:31vh}
.pile{max-height:161%;top:25%}.pitch,.scale{align-self:end;margin-bottom:10%}.pitch{font-size:2.24vw}.scale{width:22vw}
.masthead p{max-width:14em;font-size:1.48vw}`
const flip=`.poster{grid-template:'fan name' 1fr 'fan pitch' auto 'scale pitch' auto / minmax(0,1.05fr) minmax(0,.95fr);}`
const clear=`.quarters button+button::before,.quarters button+button::after {display:none}`
const cases=['',other,other+badge,other+tuck,other+flip,over,other+tuck+badge+clear,over+clear+'.pile{max-height:172%;top:19%}.pitch,.scale{align-self:center}']
const shots=[]
for(const content of cases) {
 const s=await p.addStyleTag({content:common+content})
 await p.waitForTimeout(200)
 shots.push(await p.screenshot())
 await s.evaluate(n=>n.remove())
}
await grid(v+'-layouts-'+config,shots,2,690,432)
await b.close()
