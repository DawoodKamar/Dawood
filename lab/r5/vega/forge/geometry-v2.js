// Each instance is one sheet. The four vectors are the position and the
// three half-axes of a solid in world coordinates. The camera looks down Z.
const { PI,sin,cos,min,max }=Math;
const TAU=2*PI;
const mix=(a,b,p)=>a+p*(b-a);
const combine=(a,b,la,lb)=>[la*a[0]+lb*b[0],la*a[1]+lb*b[1],la*a[2]+lb*b[2]];
export const sat=t=>min(1,max(0,t));
export const smooth=n=>{const t=sat(n);return t*t*(3-2*t)};
const tilt=(a,b)=>{
  const s=sin(a),c=cos(a),v=sin(b),w=cos(b);
  return ([x,y,z],q=1)=>[q*(w*x+v*z),q*(c*y+s*(v*x-w*z)),q*(s*y+c*(w*z-v*x))];
};
// A set of folded pages around a single axis. The frame can open into a
// ring, a stack in proof order, or an iris around a photograph.
export function volume({
  count=51,active=count,spin=0,pick=0,fold=0,turn=.5,pitch=1.54,skew=.0,width=.47,
  height=.43,thick=.035,radius=.768,yaw=-.14,lean=-.39,phase=.2,kind='forms',
  results=[],swell=0
}={}){
  const out=new Float32Array(count*16);
  const look=tilt(lean,yaw);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    const a=t*TAU+PI*.5+spin;
    const base=kind==='forms'?fold:smooth(fold*(1+.22)-.22*t);
    let angle=a, roll=t*TAU*turn+phase, r=radius, plane=pitch, sweep=skew;
    let rise=0, long=width, broad=height, deep=thick;
    let offsetY=0;
    let hue=smooth((active-i)*1.5);
    if(kind==='forms'){
      const gap=Math.abs(active-i-.5);
      const wave=smooth(1-gap/3);
      r+=swell*wave*.072;
      rise=swell*wave*.17;
      plane+=swell*wave*.25;
      roll+=swell*wave*.24;
      angle+=.10*wave*swell;
    }
    if(kind==='proof'){
      angle=mix(-PI*.83,-PI*.17,t)+spin;
      r=.56;long=.76;broad=.53;deep=.021;
      roll=0;plane=.59;rise=t*.44;
      sweep=-.33;offsetY=-.18;
      hue=1-t*.3;
    }
    if(kind==='iris'){
      r=radius;roll=0;plane=pitch;angle=a;
      sweep=.26;hue=1;long=width;broad=height;deep=thick;
    }
    if(kind==='inspect'){
      angle=-PI*.5+(t-.5)*2.26;r=.83;
      rise=.15*t+.08*(results[i]===1?1:0);
      plane=.16;roll=0;broad=.54;long=.74;deep=.028;offsetY=.42;
      hue=results[i]??0;
    }
    // Folding brings all the sheets to one parallel stack. Preserve their
    // thickness and spacing while the radial and axial bases change.
    r=mix(r,0,base);
    plane=mix(plane,0,base);
    roll=mix(roll,0,base);
    angle=mix(angle,-PI*.5,base);
    sweep=mix(sweep,0,base);
    rise=mix(rise,(t-.5)*.53,base);
    offsetY=mix(offsetY,0,base);
    long=mix(long,.99,base);
    broad=mix(broad,1.54,base);
    deep=mix(deep,.49/count,base);
    const lr=cos(angle+sweep),ls=sin(angle+sweep),lp=cos(plane),lz=sin(plane);
    const radial=[lr,ls,0], along=[-ls*lp,lr*lp,lz], normal=[ls*lz,-lr*lz,lp];
    const xAxis=combine(radial,along,cos(roll),sin(roll));
    const yAxis=combine(along,radial,cos(roll),-sin(roll));
    const pos=look([r*cos(angle),r*sin(angle)+offsetY,rise]);
    const rx=look(xAxis,long*.5),ry=look(yAxis,broad*.5),rz=look(normal,deep*.5);
    const b=i*16;
    out.set(pos,b);out.set(rx,b+3);out.set(ry,b+6);out.set(rz,b+9);
    out[b+12]=hue;out[b+13]=t;out[b+14]=pick;out[b+15]=base;
  }
  return out;
}
