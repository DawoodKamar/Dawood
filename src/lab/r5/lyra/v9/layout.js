// Save border boxes in the browser's actual layout units. Subtracting
// computed padding to recover a content box loses fractions of a pixel in
// WebKit, enough to move a door after several sections.
const blocks=['.poster','.work','.machinery','.launch','.outage','.path','.contact','.foot']
export function rememberLayout() {
  const heights=blocks.map(selector=>{
    const r=document.querySelector(selector).getBoundingClientRect()
    return r.bottom<0||r.top>innerHeight?r.height:0
  })
  return {heights,width:innerWidth,height:innerHeight}
}
export function restoreLayout(doc,layout) {
  if(layout.width!==innerWidth||layout.height!==innerHeight)return
  blocks.forEach((selector,i)=>{
    const height=layout.heights[i]
    const el=doc.querySelector(selector)
    if(!el||!height)return
    el.style.setProperty('--restored',height+'px')
    el.setAttribute('data-reserved','')
    el.setAttribute('data-parked','')
  })
}

// After a section has actually reached the reader, keep it rendered for
// scrolling back up, text selection, Find and full-page captures. Only a
// fresh document has to estimate unseen heights again.
export function observeLayout({listen,signal}) {
  const clear=el=>{
    el.removeAttribute('data-reserved')
    el.style.removeProperty('--restored')
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      observer.unobserve(target)
      clear(target)
      target.setAttribute('data-read','')
    }
  },{rootMargin:'100px 0px'})
  for(const el of document.querySelectorAll(blocks.join(',')))observer.observe(el)
  listen(window,'resize',()=>document.querySelectorAll('[data-reserved]').forEach(clear))
  signal.addEventListener('abort',()=>observer.disconnect())
}

// A CSS font face belongs to its outgoing stylesheet. Retain both original
// variable faces in the font set across the handoff to avoid a fallback pass.
let loaded
export function warmType() {
  if(!window.FontFace||loaded)return
  const faces=[
    ['Lyra Carry','/lab/r4/ember/mona.woff2','200 900','75% 125%'],
    ['Meter Carry','/lab/r3/workshop/fonts/archivo-var.woff2','100 900','62% 125%']
  ]
  loaded=Promise.all(faces.map(async ([name,src,weight,stretch])=>{
    const face=new FontFace(name,'url('+src+')',{weight,stretch,display:'swap'})
    document.fonts.add(await face.load())
  })).catch(()=>{})
}
export function useType(root) {
  if(!loaded)return
  root.style.setProperty('--read','"Lyra Carry","Lyra",Arial,sans-serif')
  root.style.setProperty('--bold','var(--read)')
  root.style.setProperty('--drums','"Meter Carry","Meter",Arial,sans-serif')
}
