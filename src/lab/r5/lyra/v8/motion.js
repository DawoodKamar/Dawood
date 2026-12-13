// One curve for CSS, Web Animations and the live counter. Solve the x
// coordinate of the cubic so the drawing canvas keeps time with the DOM.
export const snap = 320
export const move = 800
export const glide = 'cubic-bezier(.16,1,.3,1)'
export const motionStyle = '--timing:'+glide+';--snap:'+snap+'ms var(--timing);--move:'+move+'ms var(--timing)'
export function expo(x) {
  if (x<=0 || x>=1) return x<=0 ? 0 : 1
  let t=x
  for(let i=0;i<5;i++){
    t-=(t*(.48+t*(-.06+.58*t))-x)/(.48+t*(-.12+1.74*t))
  }
  return 1-(1-t)**3
}
// A fast detent has a little travel beyond the stop, then returns to rest.
export function clickEase(t, amount=.028) {
  return t<.66 ? expo(t/.66)*(1+amount) : 1+amount*(1-expo((t-.66)/.34))
}
