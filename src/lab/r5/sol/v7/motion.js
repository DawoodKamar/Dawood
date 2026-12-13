// Short marks and longer paper movements share these clocks everywhere.
export const mark = 280;
export const turn = 820;
export const idle = 340;
export const glide = 'cubic-bezier(.19,.95,.2,1)';
export const clamp = (x, max=1)=>Math.max(0,Math.min(max,x));
export const smooth = x=>x*x*(3-2*x);
export const phase = x=>smooth(clamp(x));

// Give all the layers of one movement the same timeline origin. Starting
// each on the next paint adds an extra frame at each document boundary.
export function paperMotion(el,keys,duration,back){
  // Reverse the route, not the clock. Running an ease-out backwards would
  // leave the room motionless for most of the first half of the return.
  const frames=back?[...keys].reverse().map(k=>k.offset==null?k:{...k,offset:1-k.offset}):keys;
  const a=el.animate(frames,{duration,easing:glide,fill:'both'});
  const now=document.timeline?.currentTime;
  if(now!=null)a.startTime=now;
  return a;
}

// The edge stays pinned at the last hole until the opposite corner is loose.
// Both the demo and the doors use this exact cut. Glide covers most of its
// distance early, so the rotation occupies the first .72 of eased progress.
export function perforate(sheet,crease,w,h,duration,back) {
  const angle=-Math.min(11,Math.atan(.14*h/w)*180/Math.PI);
  const pose=(x,y,deg)=>'translate3d('+x+'px,'+y+'px,0) rotate('+deg+'deg)';
  return [
    paperMotion(sheet,[
      {transform:pose(0,0,0)},
      {transform:pose(0,3,angle),offset:back?.15:.72},
      {transform:pose(w*.062,h*1.14,angle*1.73)}
    ],duration,back),
    paperMotion(crease,[
      {opacity:0,transform:'scaleY(.16)'},
      {opacity:.94,transform:'scaleY(.67)',offset:back?.16:.71},
      {opacity:0,transform:'scaleY(1.25)',offset:back?.81:.97}
    ],duration,back)
  ];
}
