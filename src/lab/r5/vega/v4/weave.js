import {project,measure,limit} from './band.js';
import {makeType} from './digits.js';

// Sample the original curves once. At draw time each point has coordinates
// in the material. A piece of type therefore wraps around the same cylinder
// as the edge marks, even where the ribbon turns away from the viewer.
const marks=new Map();
function contours(text){
  if(marks.has(text))return marks.get(text);
  const glyphs=makeType(text,17);
  const rings=[];
  for(const {x:dx,d} of glyphs.items){
    const tokens=d.match(/[A-Z]|-?[0-9]+(?:\.[0-9]+)?/g);
    let x=0,y=0,g;
    const next=()=>Number(tokens.shift());
    function add(x,y){g.push([(x+dx-glyphs.width*.5)/400,(y-200)/400])}
    while(tokens.length){
      const op=tokens.shift();
      if(op==='M'){x=next();y=next();g=[];rings.push(g);add(x,y);continue}
      let a,b,u,v,X,Y;
      if(op==='H'){X=next();Y=y}
      if(op==='V'){X=x;Y=next()}
      if(op==='L'){X=next();Y=next()}
      if(op==='Z'){X=(g[0][0]*400-dx+glyphs.width*.5);Y=g[0][1]*400+200}
      if(op==='Q'||op==='C'){
        a=next();b=next();
        if(op==='C'){u=next();v=next()}
        X=next();Y=next();
      }
      const slices=op==='Q'||op==='C'?12:Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/17));
      for(let j=1;j<=slices;j++){
        const t=j/slices,s=1-t;
        if(op==='Q')add(s*s*x+2*t*s*a+t*t*X,s*s*y+2*t*s*b+t*t*Y);
        else if(op==='C')add(s*s*s*x+3*t*s*s*a+3*t*t*s*u+t*t*t*X,s*s*s*y+3*t*s*s*b+3*t*t*s*v+t*t*t*Y);
        else add(s*x+t*X,s*y+t*Y);
      }
      x=X;y=Y;
    }
  }
  marks.set(text,rings);
  return rings;
}
const span=2.48;
export function face(context,shape,{shrink=.94}={}){
  const {canvas}=context;
  const point=project(shape),box=measure(shape);
  const [x0,x1,y0,y1]=box;
  const cx=(x0+x1)*.5,cy=(y0+y1)*.5;
  const column=shape.width*.735;
  function draw(amount,values=['0.6%','2.4%','5.1%'],{scale=1,datum=0}={}){
    const width=canvas.width,height=canvas.height;
    const size=shrink*Math.min(width/(x1-x0),height/(y1-y0));
    const x=width/2-cx*size,y=height/2-cy*size;
    const c=context;
    c.resetTransform();c.clearRect(0,0,width,height);
    c.setTransform(size,0,0,size,x,y);
    const paper=c.createLinearGradient(-1.05,0,1.05,0);
    for(const [pos,col] of [[0,'#d9ebff00'],[.05,'#bfdcff'],[.2,'#eef8ff'],[.43,'#ffffff'],[.72,'#f7f7f9'],[.94,'#bdceff'],[1,'#91bbff00']])paper.addColorStop(pos,col);
    const off=(value)=>amount*span-value;
    const start=Math.floor(amount*51-30);
    const visible=values.length===6 ? Math.round(amount*51/5) : Math.round(amount<1?6+amount*18:24+(amount-1)*27);
    for(const lane of [-1,1]){
      for(const lit of [false,true]){
        c.beginPath();
        for(let i=start;i<=start+60;i++){
          const k=off(i*span/51);
          if(Math.abs(k)>1.351)continue;
          const rel=((25-i)%51+51)%51;
          const bold=lane>0&&Math.abs(k)<span*.5&&rel<visible;
          if(lit!==bold)continue;
          const dy=lane<0?(i%5===0?.102:.055):(bold?.095:.057);
          const a=point(k,lane*.47),b=point(k,lane*(.47-dy));
          c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
        }
        c.lineWidth=lit?.010:.0066;
        c.globalAlpha=lit?1:lane>0?.32:.56;
        c.strokeStyle=paper;c.stroke();
      }
    }
    c.globalAlpha=1;
    c.beginPath();
    for(let i=0;i<values.length;i++){
      const t=off(i*span);
      if(Math.abs(t)>2.48)continue;
      for(const glyph of contours(values[i])){
        let pen=false;
        for(const [u,v] of glyph){
          const a=limit(t+u*column*scale,-1.348,1.348);
          const [X,Y]=point(a,v*.661*scale+datum);
          if(!pen)c.moveTo(X,Y);else c.lineTo(X,Y);
          pen=true;
        }
        c.closePath();
      }
    }
    c.fillStyle=paper;
    c.fill('evenodd');
    c.resetTransform();
  }
  return draw;
}
