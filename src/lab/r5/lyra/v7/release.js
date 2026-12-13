import {snap,move,glide} from './motion.js'
// One press changes units. Only the published totals are printed on the tape.
export function release({listen, reduced, tick, media, signal}) {
  const button=document.querySelector('.change-count')
  const count=button.querySelector('#release-count')
  const action=button.querySelector('.change-label span')
  const strip=button.querySelector('.film-strip')
  const caseFront=button.querySelector('.front-view')
  const status=document.querySelector('[data-reading]')
  const readings=[
    ['217','Pull requests through CI in ten weeks','Show tests'],
    ['1,628','Passing tests, up from 707 in four weeks','Show PRs']
  ]
  let tests=false, used=false, effects=[]
  const translate=n=>'translate3d(0,'+n+'%,0)'
  const stop=()=>{
    effects.forEach(effect=>effect.cancel())
    effects=[]
  }
  function play(){
    if(reduced()||used)return
    // Each drum clicks into the readout through a different amount of
    // travel. Only the real 217 is ever printed on the entry reels.
    const figures=Array.from(strip.firstElementChild.children)
    for(const [i,digit] of figures.entries()){
      effects.push(digit.animate([
        {transform:'translateY(-100%)',easing:glide},
        {transform:'translateY(-100%)',offset:.03+i*.14,easing:glide},
        {transform:'translateY(5%)',offset:.65+i*.09,easing:glide},
        {transform:'none'}
      ],{duration:move}))
    }
    effects.push(caseFront.animate([
      {transform:'translateY(15%) rotate(-8deg) scale(.88)',easing:glide},
      {transform:'translateY(-1%) rotate(.8deg)',offset:.61,easing:glide},
      {transform:'none'}
    ],{duration:move}))
  }
  listen(button,'click',()=>{
    const previous=getComputedStyle(strip).transform
    used=true
    tests=!tests
    stop()
    tick(tests?980:730)
    const [number,caption,next]=readings[Number(tests)]
    count.firstElementChild.textContent=number+' '
    count.lastElementChild.textContent=caption
    action.textContent=next
    status.textContent=number
    const target=tests?-200:0
    strip.style.transform=translate(target)
    if(reduced())return
    const easing=glide
    const frames=[{transform:previous,easing}]
    if(tests)frames.push({transform:translate(-100),offset:.34},{transform:translate(-100),offset:.56,easing})
    frames.push({transform:translate(target+(tests?-3:3)),offset:.88,easing},{transform:translate(target)})
    effects.push(strip.animate(frames,{duration:tests?move:snap}))
  })
  listen(media,'change',stop)
  signal.addEventListener('abort',stop)
  return {caseFront,play}
}
