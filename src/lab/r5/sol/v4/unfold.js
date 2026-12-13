// The fan prints in canvas pixels. The archive is an ordinary HTML section.
// Transform its paper backing from the current foreground sheet, accounting
// for object-fit, and leave the document itself in the normal scroll flow.
export function stationery(canvas, printer, parent) {
  const frame=parent;
  const sheet=frame.querySelector('.archive-sheet');
  const proof=parent.querySelector('.proof');
  const films=proof.querySelectorAll('.film');
  const line=proof.querySelector('.trace path');
  const loop=parent.querySelector('.ring path');
  let former=-1;

  function unfold(t) {
    if (!printer || t>=1 || t<=0) {
      if(former!==t) {
        sheet.style.transform='none';
        sheet.style.opacity='1';
        sheet.style.removeProperty('--read');
      }
      former=t;
      return;
    }
    const face=printer.faceMatrix;
    if (!face?.w) return;
    const from=canvas.getBoundingClientRect();
    const to=frame.getBoundingClientRect();
    const scale=Math.min(from.width/face.w,from.height/face.h);
    const dx=from.left-to.left+(from.width-face.w*scale)*.5+face.x*scale;
    const dy=from.top-to.top+(from.height-face.h*scale)*.5+face.y*scale;
    const u=(1-t)*(1-t);
    const sx=u*scale/to.width, sy=u*scale/to.height;
    const lift=Math.sin(Math.PI*t);
    const phone=to.width<630 || to.width<innerHeight*1.1;
    const ink=Math.max(0,Math.min(1,(t-.205)*4.3));
    sheet.style.opacity=String(Math.max(0,Math.min(1,phone ? (t-.10)*8 : t*10)));
    sheet.style.setProperty('--read',String(ink*ink*(3-2*ink)));
    sheet.style.transform='matrix('+[
      1-u+face.a*sx,face.b*sx-.034*lift,face.k*sy+.013*lift,1-u+face.d*sy,
      dx*u,dy*u*(phone ? u : Math.sqrt(u))+Math.min(to.width*.045,38)*lift
    ].join(',')+')';
    former=t;
  }
  // Start at Email on the historical modal and follow it to the first
  // step of the current form. Both crop rectangles come from the DOM.
  function measure() {
    // Offset metrics stay in page coordinates as the paper turns over.
    const changed=sheet.style.transform;
    sheet.style.transform='none';
    const rest=proof.getBoundingClientRect();
    const r=[...films].map(el=>{
      const a=el.getBoundingClientRect();
      return {x:a.left-rest.left,y:a.top-rest.top,w:a.width,h:a.height};
    });
    sheet.style.transform=changed;
    const x=r[0].x+r[0].w*.077,y=r[0].y+r[0].h*.19,rx=r[0].w*.069,ry=rx*.58;
    const ex=r[1].x+r[1].w*.062,ey=r[1].y+r[1].h*.382;
    const side=Math.min(r[1].x-26,r[0].x-30);
    const span=ey-y;
    line.setAttribute('d',[
      'M',x+rx*.75,y-ry*.9,
      'C',x-rx,y-ry*1.5,x-rx*1.6,y+ry*.75,x-rx*.1,y+ry,
      'S',x+rx*1.58,y-ry*1.1,x+rx*.48,y-ry*.95,
      'C',side+4,y-ry*2,side,y+span*.1,side,y+span*.29,
      'S',side-8,ey-17,side+8,ey-10,
      'Q',ex-19,ey-2,ex,ey,
      'M',ex-9,ey-6,'L',ex,ey,ex-10,ey+4
    ].map(v=>typeof v==='number'?v.toFixed(2):v).join(' '));
  }

  const observer=new ResizeObserver(measure);
  observer.observe(proof);
  measure();
  function mark(progression,ring) {
    line.style.strokeDashoffset=String(1-progression);
    loop.style.strokeDashoffset=String(1-ring);
  }
  return {unfold,mark,disconnect:()=>observer.disconnect()};
}
