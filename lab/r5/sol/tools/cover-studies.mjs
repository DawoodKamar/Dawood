export const setup=()=>{const c=document.querySelector('.scale'); c.insertAdjacentHTML('afterbegin','<div class="kicker">Form submissions on squirro.com</div>')}
export default `
.kicker {display:none;font-size:14px;font-weight:720;letter-spacing:-.02em}
.fill .pitch{font-size:22px}
`
const common=`.pitch{font-size:23px;font-weight:720}.pile{width:111vw}.fan{min-height:320px}.poster{overflow:hidden}`
const move=`.poster{grid-template:'name' auto 'pitch' auto 'fan' minmax(0,1fr) 'scale' auto / 1fr;row-gap:16px} .pile{width:112vw;max-height:108%;} .pitch{margin-top:12px;font-size:22px;font-weight:680}.poster{overflow:hidden}`
const middle=`.poster{grid-template:'name' auto 'fan' minmax(0,1fr) 'scale' auto 'pitch' auto / 1fr;row-gap:17px} .pile{width:110vw;max-height:114%;} .pitch{margin-top:8px;font-size:23px;font-weight:660}.poster{overflow:hidden}`
const nav=`.dock{font-size:16px}.dock a{background:var(--print);color:white}.dock a:last-child{background:var(--print);color:white}.dock a:last-child:before{display:block}.dock .dock-mark{color:var(--sky)}`
const line=`.quarters button:before{display:none}.quarters::before{top:26px;height:2px;background:var(--ink)}.quarters button{padding-block:0;min-height:50px}.quarters button span{background:var(--sky);padding:4px 11px;font-weight:710;font-size:25px}.sled svg{display:none}.sled{background:var(--print);height:4px;top:44px;width:22%;margin-left:5.66%;transform:translateX(calc(var(--p)*151.5%))}.quarters button[aria-pressed=true] span{color:var(--print)}`
const dated=`.quarters button time{display:block}.quarters button{gap:4px}.quarters button span{font-size:23px}`
export const cases=[
 ['#dcebf1',common+nav],
 ['#eff1e7',move+nav+line+'.kicker{display:block}'],
 ['#ffec61',middle+line],
 ['#fff3ad',move+dated],
 ['#f3f3ed',middle+dated+nav],
 ['#ffe66e',common+dated],
 ['#e6edee',move+line+'.kicker{display:block}.pitch{font-size:21px}.poster{padding-bottom:120px}'],
 ['#fff6d1',common+line+nav+'.kicker{display:block}.masthead p{font-size:17px;text-wrap:balance;max-width:19em;margin-inline:auto}']
]
