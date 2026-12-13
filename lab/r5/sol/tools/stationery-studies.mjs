const common=`.pitch{font-size:22px;font-weight:720}.pile{width:110vw}.fan{min-height:320px}.poster{overflow:hidden}.tear{display:none}.quarters button time{display:block}.quarters button{gap:4px}.quarters button span{font-size:23px}`
const move=`.poster{grid-template:'name' auto 'pitch' auto 'fan' minmax(0,1fr) 'scale' auto / 1fr;row-gap:13px} .pile{width:112vw;max-height:108%;} .pitch{margin-top:11px;font-size:22px;font-weight:680}.poster{overflow:hidden}`
const middle=`.poster{grid-template:'name' auto 'fan' minmax(0,1fr) 'scale' auto 'pitch' auto / 1fr;row-gap:17px} .pile{width:110vw;max-height:114%;} .pitch{margin-top:8px;font-size:23px;font-weight:660}.poster{overflow:hidden}`
const nav=`.dock{font-size:16px}.dock a{background:var(--print);color:white}.dock a:last-child{background:var(--print);color:white}.dock a:last-child:before{display:block}.dock .dock-mark{color:white}`
const line=`.quarters button:before{display:none}.quarters::before{top:20px;height:1.5px;background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 8px)}.quarters button{position:relative;padding-block:0;min-height:57px}.quarters button span{background:var(--sky);padding:0 11px;font-weight:710;font-size:25px}.sled svg{display:none}.sled{height:64px;border:solid 2.5px var(--print);border-radius:50%;top:-2px;width:28%;margin-left:2.67%;transform:translateX(calc(var(--p)*119.05%)) rotate(-9deg)}.quarters button[aria-pressed=true]{color:var(--print)}`
const black=`.dock a:last-child{background:var(--ink);color:white}.dock a:last-child:before{display:block}.dock .dock-mark{color:white}`
const other=`.quarters .sled svg{border:none;background:var(--print);color:white;border-radius:3px}.quarters button[aria-pressed=true]{color:var(--print)}`
const copy1='I build and run squirro.com. <span>I used to fix 18-wheelers.</span>'
const copy2='I build and run squirro.com. <span>My first app ran my truck repair shop.</span>'
export const cases=[
 ['#dbeaf2',common+move+nav+other,copy1],
 ['#ffed77',common+move+line+nav],
 ['#fff6c8',common+move+nav+line+'.dock a:last-child{color:var(--ink);background:var(--fire)}'],
 ['#e5ebef',common+move+line+black],
 ['#e4eff2',common+middle+line+nav],
 ['#ffed77',common+move+black+other],
 ['#fff5bf',common+move+other+nav],
 ['#fff6d1',common+move+line+nav+'.pitch{font-size:20px}',copy2]
]
