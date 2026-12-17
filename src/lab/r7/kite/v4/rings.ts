// Adapted from the ten concentric rings in the alternate ink cover. The first
// ring has 41 pages, the last 77. A few compound paths keep the whole figure
// static as the rest of the page transitions. Positions carry no page data.
export function pageRings() {
  const paths = Array.from({length:8},()=>({count:0, shape:''}));
  let index=0;
  for (let ring=0; ring<10; ring++) {
    const n=41+4*ring;
    const radius=.302+ring*.0195;
    for (let j=0; j<n; j++,index++) {
      const a=2*Math.PI*(j/n+.013*ring);
      const cos=Math.cos(a), sin=Math.sin(a);
      const x=350+700*radius*cos, y=268+536*radius*sin;
      const bucket=(index*137%590 < 220 ? 0 : 4)+(index*19%4);
      const path=paths[bucket];
      path.count++;
      for(const [i,[u,v]] of [[-5,-3.8],[5,-3.8],[5,3.8],[-5,3.8]].entries()) {
        path.shape+=(i?'L':'M')+(x-u*sin+v*cos).toFixed(1)+' '+(y+u*cos+v*sin).toFixed(1);
      }
      path.shape+='Z';
    }
  }
  return paths;
}

export const examples=[
  { label:'Home', title:'Squirro home page', image:'/lab/r4/atlas/home-2026-12-live.webp', width:1440, height:900,
    href:'https://www.squirro.com/', caption:'I shortened the home page from 13,080 to 8,309 pixels and kept every claim.' },
  { label:'Neo', title:'Squirro Neo', image:'/lab/r3/front/shots/neo-1100.webp', width:1100, height:565,
    href:'https://www.squirro.com/neo', caption:'The first pages went live in December 2026. I’m taking the new design across the whole site by 2027.' },
  { label:'Demos', title:'Squirro Demo Center', image:'/lab/r3/front/shots/demo-1100.webp', width:1100, height:581,
    href:'https://www.squirro.com/demo-center', caption:'I put 19 tours on one shared system. A single fix now reaches all 19.' },
];
