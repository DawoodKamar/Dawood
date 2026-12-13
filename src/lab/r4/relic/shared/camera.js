// The silhouettes are in fractions of each still's square negative.
// A point in the material itself, not the centre of the image, tracks to frame centre.
const shapes = {
  flask: {
    eye: [.48,.66], radius:.118,
    edge:[[.488,.149],[.499,.135],[.54,.134],[.65,.153],[.666,.17],[.66,.197],[.647,.204],[.621,.384],[.657,.59],[.676,.758],[.67,.805],[.646,.839],[.604,.853],[.493,.843],[.359,.815],[.305,.788],[.278,.76],[.274,.705],[.318,.61],[.44,.414],[.471,.34],[.5,.169]]
  },
  helmet: {
    eye:[.51,.36], radius:.17,
    edge:[[.091,.517],[.114,.499],[.184,.476],[.19,.426],[.202,.412],[.22,.343],[.26,.273],[.309,.206],[.381,.155],[.482,.129],[.56,.129],[.64,.142],[.714,.174],[.79,.226],[.848,.31],[.879,.394],[.883,.481],[.903,.511],[.9,.56],[.895,.598],[.858,.616],[.819,.613],[.8,.713],[.739,.783],[.689,.789],[.489,.736],[.403,.683],[.38,.598],[.257,.58],[.177,.546]]
  },
  wrench: {
    eye:[.86,.164], radius:.068,
    edge:[[.051,.852],[.075,.824],[.065,.81],[.246,.657],[.27,.664],[.296,.609],[.718,.247],[.746,.212],[.765,.157],[.833,.102],[.875,.092],[.915,.109],[.941,.144],[.943,.18],[.921,.212],[.856,.264],[.795,.286],[.352,.67],[.31,.717],[.15,.874],[.125,.877],[.096,.901]]
  },
  switch: {
    eye:[.501,.318], radius:.091,
    edge:[[.151,.431],[.21,.333],[.426,.274],[.626,.185],[.654,.188],[.783,.267],[.85,.384],[.849,.4],[.65,.482],[.68,.501],[.71,.566],[.75,.6],[.75,.635],[.713,.705],[.688,.73],[.502,.805],[.41,.763],[.374,.738],[.291,.685],[.269,.627],[.255,.605],[.28,.56],[.15,.461]]
  },
};
const old = '::view-transition-old(r3-page)';
const next = '::view-transition-new(r3-page)';

export function frame(node) {
  const bounds = node.getBoundingClientRect();
  const {eye,edge,radius} = shapes[node.dataset.object] || shapes.switch;
  const point = ([x,y]) => [bounds.left + x*bounds.width, bounds.top + y*bounds.height];
  return { pivot:point(eye), edges:edge.map(point), inside:radius*bounds.width };
}

// The incoming photograph first appears inside the tool. Its cut edge travels
// past the camera. Reverse that path on the way out, ending on the Return key.
export function camera(html, shot, entering) {
  const {pivot:[x,y], edges, inside} = shot;
  const dx = innerWidth/2 - x, dy = innerHeight/2 - y;
  const cover = 1.16 * Math.hypot(innerWidth/2,innerHeight/2) / Math.max(1,inside);
  const o = {duration:685, direction:entering?'normal':'reverse', fill:'both'};
  const px = v => v.toFixed(2)+'px';
  function cut(t, s) {
    return 'polygon(' + edges.map(([u,v]) => px(x + t*dx + s*(u-x)) + ' ' + px(y + t*dy + s*(v-y))).join(',') + ')';
  }
  const stops = [
    // time, camera travel, scale, cut-out, room opacity
    [0,0,1,.06,0],
    [.15,.045,1.10,.1,0],
    [.30,.28,1.46,.36,.18],
    [.46,.68,2.36,1.55,.98],
    [.63,.95,4.15,4,1],
    [.84,1,6.3,cover,1],
    [1,1,6.3,cover,1],
  ];
  const page = html.animate(stops.map(([offset,t,scale]) => ({
    offset,clipPath:'none',opacity:1,transformOrigin:px(x)+' '+px(y),
    transform:'translate('+px(t*dx)+','+px(t*dy)+') scale('+scale+')'
  })),{...o,pseudoElement:entering ? old : next});
  const room = html.animate(stops.map(([offset,t,,,opacity],i) => ({
    offset,transform:"none",clipPath:cut(t,stops[i][3]),opacity
  })),{...o,pseudoElement:entering ? next : old});
  return [page,room];
}
