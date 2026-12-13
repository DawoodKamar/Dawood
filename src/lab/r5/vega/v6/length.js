import {project,measure} from './band.js';
import {shape} from './shape.js';

// The two loose ends follow the same surface as the face and its stitching.
// Past the turn, each unit of loose tape represents one submission per
// 1,000 views. The artwork stays resident while the two edge planes move.
export const countAt=p=>p<1?6+p*18:24+(p-1)*27;
const turn=1.56;
const point=project(shape);
const [x0,x1,y0,y1]=measure(shape);
const size=.94*Math.min(35/(x1-x0),31/(y1-y0));
const cx=17.5-(x0+x1)*.5*size,cy=15.5-(y0+y1)*.5*size;
function onTape(t,v){
  const [x,y]=point(t,v);
  return [(x*size+cx)/35,(y*size+cy)/31];
}
function perimeter(){
  const points=[];
  for(const side of [-1,1]){
    for(let i=0;i<=48;i++){
      const [x,y]=onTape(side*(1-i/24)*1.62,side*.5);
      points.push([x.toFixed(5),y.toFixed(5)]);
    }
  }
  return 'M'+points.join('L')+'Z';
}
export const windowEdge=perimeter();

function crossSection(t){
  const [x0,y0]=onTape(t,-.5),[x1,y1]=onTape(t,.5);
  const slope=(x1-x0)/(y1-y0);
  return y=>(x0+(y-y0)*slope).toFixed(5);
}
export function tips(reading){
  const end=turn+(shape.reach-turn)*reading/51;
  const upper=crossSection(end),lower=crossSection(-end);
  return 'M'+upper(0)+' 0H1V.5H'+upper(.5)+'Z M0 .5H'+lower(.5)+'L'+lower(1)+' 1H0Z';
}
