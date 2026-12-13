// A short pair of sounds for a spring loading and releasing. Generated once
// using the same opt-in audio context as the three rooms.
import { sound } from '../../../r3/shared/chrome.js'
let buffer
function click(ac) {
  const sample=ac.createBuffer(1,Math.floor(ac.sampleRate*.077),ac.sampleRate)
  const data=sample.getChannelData(0)
  let seed=94271, previous=0
  for(const [start,level,hz] of [[0,.82,815],[.022,.46,1220]]){
    const offset=Math.floor(start*ac.sampleRate)
    for(let i=offset;i<data.length;i++){
      const t=(i-offset)/ac.sampleRate
      const angle=2*Math.PI*t
      seed=seed*16807%2147483647
      const noise=(seed/1073741824)-1
      const rattle=(noise-previous*.6)*Math.exp(-t*530)
      const stem=Math.sin(hz*angle)*Math.exp(-t*190)
      const rim=Math.sin(hz*angle*3.52)*Math.exp(-t*110)
      previous=noise
      data[i]+=level*(.14*rattle+.085*stem+.026*rim)
    }
  }
  return sample
}

export function tick(hz=850){
  const ac=sound.context
  if(!ac||ac.state!=='running')return
  buffer??=click(ac)
  const src=ac.createBufferSource()
  src.buffer=buffer
  src.playbackRate.value=Math.max(.76,Math.min(1.45,hz/845))
  src.connect(ac.destination)
  src.start()
}
