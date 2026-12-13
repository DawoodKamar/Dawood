const upper=`.cue {left:calc(50% + var(--size) * .224);top:calc(50% - var(--size) * .39);rotate:1deg}`
const lower=`.cue {left:calc(50% - var(--size) * .370);top:calc(50% + var(--size) * .244);rotate:-4deg}`
const small=`.cue {width:calc(var(--size) * .154)}`
const words=`.cue .arrow {display:none}.cue {rotate:-11deg}`
const plain=`.quarters button+button::before {display:none}`
const rail=`.quarters button+button::before {width:32%;right:84%;top:33%;height:1.7px;background:var(--ink);opacity:.76}.quarters button+button::after{content:'';width:7px;height:7px;position:absolute;right:85%;top:calc(33% - 3px);border-top:2px solid var(--ink);border-right:2px solid var(--ink);rotate:45deg}`
const newLine="I build and run squirro.com. <span>I used to fix 18‑wheelers.</span>"
export const cases=[
 ['#ffed77'],
 ['#ffed77',upper+small+plain],
 ['#fff19a',lower+small+rail],
 ['#ffeb63',upper+words+rail],
 ['#ffef83',lower+words+plain,'I build squirro.com and its demos.<span>I used to fix 18‑wheelers.</span>'],
 ['#ffffec',upper+small+rail,newLine],
 ['#ffed77',upper+small+rail+'.cue{color:#141512}.pitch{font-size:22px}','I build and run squirro.com.<span>I’m a one-person web team.</span>'],
 ['#ffed77',lower+small+plain+'.cue{color:#141512}',newLine]
]
