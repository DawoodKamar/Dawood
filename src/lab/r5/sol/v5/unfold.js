// The print plane starts on the corresponding ink plate, then lays flat under
// the archive. The field captures, links and text always remain in normal flow.
const faces=[
  [696.75,106.06,-212.41,840.06,417.83,166.97],
  [598.14,88.52,-180.89,701.15,610.98,342.61],
  [522.27,75.09,-156.67,594.74,647.09,495.27]
];
export function stationery(current,signal) {
  const q=s=>document.querySelector(s);
  const pile=q('.pile'), frame=q('.case'), sheet=q('.carrier');
  const proof=q('.proof'), films=proof.querySelectorAll('.film');
  const line=q('.trail'), arrow=q('.point'), loop=q('.ring path');
  let geometry,old=-1,oldLine=-1,oldRing=-1;
  function measure(){
    const from=pile.getBoundingClientRect(), to=frame.getBoundingClientRect();
    const scale=Math.min(from.width/1320,from.height/1220);
    geometry={
      x:from.left-to.left+(from.width-1320*scale)/2,
      y:from.top-to.top+(from.height-1220*scale)/2,
      w:to.width,h:to.height,scale
    };
    // Each capture is a crop from the original, measured in source pixels.
    const rest=proof.getBoundingClientRect();
    const points=[...films].map(el=>{
      const r=el.getBoundingClientRect();
      return {x:r.left-rest.left,y:r.top-rest.top,w:r.width,h:r.height};
    });
    const [a,b]=points;
    const x=a.x+a.w*(532-495)/450, y=a.y+a.h*(178-28)/383;
    const rx=a.w*.071,ry=rx*.56;
    const ex=b.x+b.w*(873-843)/516, ey=b.y+b.h*(426-299)/330;
    const side=Math.min(a.x-24,b.x-19),span=ey-y;
    line.setAttribute('d',[
      'M',x+rx*.75,y-ry*.85,
      'C',x-rx,y-ry*1.5,x-rx*1.59,y+ry*.73,x-rx*.1,y+ry,
      'S',x+rx*1.6,y-ry*1.05,x+rx*.46,y-ry*.95,
      'C',side+3,y-ry*2,side,y+span*.1,side,y+span*.29,
      'S',side-6,ey-18,side+8,ey-10,
      'Q',ex-17,ey-1,ex,ey
    ].join(' '));
    arrow.setAttribute('d',['M',ex-9,ey-6,'L',ex+1,ey,ex-10,ey+5].join(' '));
    old=-1;
  }
  function unfold(t){
    if(t===old)return;
    old=t;
    if(t<=0||t>=1) {
      sheet.style.transform='none';
      sheet.style.opacity='1';
      pile.style.removeProperty('--turn');
      return;
    }
    const {x,y,w,h,scale}=geometry;
    const [a,b,c,d,tx,ty]=faces[current()];
    const u=(1-t)*(1-t);
    const sx=u*scale/w,sy=u*scale/h,lift=Math.sin(Math.PI*t);
    pile.style.setProperty('--turn',-4.3*lift+'deg');
    sheet.style.opacity=String(Math.min(1,12*t));
    sheet.style.transform='matrix('+[
      1-u+a*sx,b*sx-.026*lift,c*sy+.018*lift,1-u+d*sy,
      (x+tx*scale)*u,(y+ty*scale)*u+Math.min(w*.04,36)*lift
    ].join(',')+')';
  }
  function mark(t,r){
    if(t!==oldLine) {
      oldLine=t;
      line.style.strokeDashoffset=String(1-Math.min(t/.93,1));
      // Keep the arrowhead separate. SVG restarts the dash pattern at each M.
      arrow.style.visibility=t<=.93?'hidden':'visible';
      arrow.style.strokeDashoffset=String(Math.min(1,(1-t)/.07));
    }
    if(r!==oldRing){loop.style.strokeDashoffset=String(1-r);oldRing=r}
  }
  const observer=new ResizeObserver(measure);
  observer.observe(proof);observer.observe(frame);observer.observe(pile);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  measure();
  return {unfold,mark};
}
