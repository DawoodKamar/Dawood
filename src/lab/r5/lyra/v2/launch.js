// A visual replay of the website launch. The counter is page count, not time.
export function launch({listen, reduced, tick, signal, delay}) {
  const checks=document.querySelector('.checks')
  const replay=checks.querySelector('.replay')
  const roll=checks.querySelector('.check-roll b')
  const scan=checks.querySelector('.scanner')
  const done=checks.querySelector('.checked')
  const status=checks.querySelector('[data-result]')
  const label=checks.querySelector('.replay-label')
  const papers=Array.from(checks.querySelectorAll('.paper-thickness span'))
  let frameId=0
  let held=0
  let played=false
  let effects=[]
  function stop(){
    cancelAnimationFrame(frameId)
    effects.forEach(a=>a.cancel())
    effects=[]
    clearTimeout(held)
    checks.classList.remove('run')
  }
  function finish(audible){
    roll.textContent='33'
    checks.classList.remove('run')
    if(audible){
      tick(1740)
      status.textContent='Replay complete. 33 pages checked, zero broken links at launch.'
    }
    label.textContent='Replay launch checks'
  }
  function play(audible){
    stop()
    played=true
    if(audible)status.textContent=''
    if(reduced()){
      finish(false)
      if(audible){
        status.textContent='33 pages checked, zero broken links at launch.'
        label.textContent='33 pages checked'
        held=delay(()=>label.textContent='Replay launch checks',1600)
      }
      return
    }
    const duration=1600
    const ease='cubic-bezier(.18,.86,.2,1)'
    const animate=(node,steps,timing)=>effects.push(node.animate(steps,timing))
    if(audible)tick(645)
    checks.classList.add('run')
    if(audible)label.textContent='Checking…'
    roll.textContent='00'
    animate(scan,[{opacity:0,transform:'translateY(-105%)'},{opacity:1,offset:.16},{opacity:1,offset:.75},{opacity:0,transform:'translateY(340%)'}],{duration:duration/2,iterations:2})
    animate(done,[{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:0,offset:.88,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,offset:.96,transform:'translate(-50%,-50%) scale(1.13)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration})
    papers.forEach((el,i)=>{
      animate(el,[
        {transform:'translate(0,0) scale(1)'},
        {transform:'translate('+((i-2)*3)+'%, '+(i*9+8)+'px) rotate('+((i-2)*3)+'deg)'},
        {transform:getComputedStyle(el).transform}
      ],{duration:800,easing:ease,delay:45*i,fill:'backwards'})
    })
    let began,prev=0
    function advance(now){
      began??=now
      if(reduced()){stop();finish(audible);return}
      const t=Math.min(1,(now-began)/duration)
      const count=Math.min(33,Math.floor(t*35))
      if(prev!==count){
        roll.textContent=String(count).padStart(2,'0')
        if(audible&&count%8===0)tick(520+count*17)
        prev=count
      }
      if(t===1)finish(audible)
      else frameId=requestAnimationFrame(advance)
    }
    frameId=requestAnimationFrame(advance)
  }
  listen(replay,'click',()=>play(true))
  signal.addEventListener('abort',stop)
  return {checks,run:()=>{ if(!played)play(false) }}
}
