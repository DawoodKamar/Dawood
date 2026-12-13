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
    effects.push(strip.animate([
      {transform:translate(100)},
      {transform:translate(-5),offset:.57},
      {transform:translate(1),offset:.77},
      {transform:translate(0)}
    ],{duration:800,easing:'cubic-bezier(.25,.76,.4,1)'}))
    effects.push(caseFront.animate([
      {transform:'translateY(-12px) rotate(-2deg)'},
      {transform:'translateY(0) rotate(.7deg)',offset:.43},
      {transform:'rotate(-.25deg)',offset:.69},
      {transform:'none'}
    ],{duration:800,easing:'cubic-bezier(.28,.66,.5,1)'}))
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
    const easing='cubic-bezier(.19,.74,.22,1)'
    const frames=[{transform:previous,easing}]
    if(tests)frames.push({transform:translate(-100),offset:.34},{transform:translate(-100),offset:.56,easing})
    frames.push({transform:translate(target+(tests?-3:3)),offset:.88},{transform:translate(target)})
    effects.push(strip.animate(frames,{duration:tests?800:320}))
  })
  listen(media,'change',stop)
  signal.addEventListener('abort',stop)
  return {caseFront,play}
}
