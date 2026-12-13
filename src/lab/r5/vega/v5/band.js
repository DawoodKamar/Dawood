// Orthographic projection of a measuring tape wound around a cylinder.
// t measures length around the drum, v measures distance across the tape.
const {sin,cos,hypot,PI}=Math;
export const limit=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
export function project({
  width=.86,pitch=.16,reach=4.0,lean=.13,incline=-.19,angle=.03,yaw=0,
  offset=0,spread=0,wave=0,wrap=.0,arc=0,swing=0
}={}){
  const c=cos(incline),s=sin(incline),r=cos(angle),q=sin(angle),a=cos(yaw),b=sin(yaw);
  return (t,v)=>{
    const k=t+offset;
    const u=sin(k),z=cos(k);
    const side=Math.max(0,Math.abs(t)-1.4);
    const fold=Math.sign(t)*side;
    const slope=pitch+lean*z+wave*cos(t*2);
    const kx=wrap*Math.sin(t)*.46+swing*fold;
    const comp=cos(kx)*width*v/Math.sqrt(1+slope*slope);
    const outward=sin(kx)*width*v;
    const radius=1+spread*side+outward;
    const dx=u*radius+slope*z*comp;
    const dy=-pitch*t-lean*u+comp-arc*z-.5*wave*sin(t*2);
    const dz=z*radius-slope*u*comp;
    const X=dx*a+b*dz,Y=dy*c+s*(b*dx-a*dz);
    const Z=dy*s+c*(a*dz-b*dx);
    return [X*r-Y*q,Y*r+X*q,Z];
  };
}
export function measure(opts={}){
  const point=project(opts),extent=opts.reach||4;
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(let t=-extent;t<=extent+.001;t+=.01){
    for(const v of [-.5,.5]){
      const [x,y]=point(t,v);
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
    }
  }
  return [x0,x1,y0,y1];
}
