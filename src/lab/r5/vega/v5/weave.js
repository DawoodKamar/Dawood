import {project,measure} from './band.js';
import {countAt} from './length.js';
import {makeType} from './digits.js';

// Sample the original curves once. At draw time each point has coordinates
// in the material. A piece of type therefore wraps around the same cylinder
// as the edge marks, even where the ribbon turns away from the viewer.
const marks=new Map();
export function contours(text){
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
  function draw(amount,values=['0.6%','2.4%','5.1%']){
    const reading=values.length===3?countAt(amount):amount*51/5;
    const slot=Math.round(amount);
    const width=canvas.width,height=canvas.height;
    const size=shrink*Math.min(width/(x1-x0),height/(y1-y0));
    const x=width/2-cx*size,y=height/2-cy*size;
    const c=context;
    c.resetTransform();c.clearRect(0,0,width,height);
    c.setTransform(size,0,0,size,x,y);
    const paper=c.createLinearGradient(-1.05,0,1.05,0);
    for(const [pos,col] of [[0,'#d9ebff00'],[.05,'#bfdcff'],[.2,'#eef8ff'],[.43,'#ffffff'],[.72,'#f7f7f9'],[.94,'#bdceff'],[1,'#91bbff00']])paper.addColorStop(pos,col);
    const visible=Math.round(reading);
    for(const lane of [-1,1]){
      for(const lit of [false,true]){
        c.beginPath();
        for(let i=0;i<51;i++){
          const k=(i-25)*span/51;
          const bold=lane>0&&i<visible;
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
    // Keep a complete dated reading at the index, even when a person
    // holds the tape halfway between stops. The loose ends carry the travel.
    const tension=Math.sin(2*Math.PI*amount);
    for(const glyph of contours(values[slot])){
        let pen=false;
        for(const [u,v] of glyph){
          const [X,Y]=point(u*column+tension*.071,v*.661);
          if(!pen)c.moveTo(X,Y);else c.lineTo(X,Y);
          pen=true;
        }
        c.closePath();
    }
    c.fillStyle=paper;
    c.fill('evenodd');
    c.resetTransform();
  }
  return draw;
}
