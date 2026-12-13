// A single reusable, subdivided mesh. The depth field describes the four
// objects in camera space. With the camera at rest the original still is shown.
const vertex = `#version 300 es
in vec2 point;
out vec2 uv;
uniform vec2 angle;
uniform float press;
uniform int object;
void main() {
  uv = point;
  vec2 p = point - 0.5;
  float x = point.x, y = point.y;
  float depth, travel=0., floorY;
  if (object==0) {
    // The keycap, the transparent body and its stationary contact shadow.
    float cap = 1.-smoothstep(.54,.76, y+.354*p.x);
    depth = mix(.10 - .65*abs(x-.47) - .33*(y-.56), .16, cap);
    travel = cap * press * .042;
    floorY = .790;
  } else if (object==1) {
    // Conical body tapering to a glass tube, angled slightly in the frame.
    float radius = .092 + .136*smoothstep(.33,.82,y);
    float d = (p.x+.182*p.y)/radius;
    depth = radius*(sqrt(max(.04,1.-d*d))-.22);
    floorY = .854;
  } else if (object==2) {
    // A shallow dome, a lip in front, and a suspension band underneath.
    float d = length((p+vec2(.015,.01))*vec2(2.15,2.42));
    float dome = .29*sqrt(max(.012,1.-d*d))-.092;
    float rim = y-.12*p.x;
    depth=mix(dome,-.10,smoothstep(.515,.68,rim));
    floorY=.793;
  } else {
    // Foreshortened shaft. The socket sits nearest the camera.
    float reach = (x-y)*.5;
    depth=reach*.51 + .041*exp(-pow(abs(x+y-1.)*19.,2.));
    floorY=.89;
  }
  float body = 1.-smoothstep(floorY-.025,floorY+.04,y);
  vec2 shift = p*(cos(angle)-1.) + depth*sin(angle);
  vec2 q = p + body*shift + vec2(0.,travel);
  gl_Position = vec4(q*vec2(2.,-2.),0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D plate;
in vec2 uv;
out vec4 frag;
void main() {
  frag = texture(plate,uv);
}`;

function surface() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const gl = canvas.getContext('webgl2',{alpha:false, antialias:false, depth:false, preserveDrawingBuffer:true});
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type,source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,vertex);
  attach(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.clearColor(1,1,1,1);
  const points=[], triangles=[], n=80;
  for (let y=0;y<=n;y++) for (let x=0;x<=n;x++) {
    points.push(x/n,y/n);
    const i=y*(n+1)+x;
    if (x<n && y<n) triangles.push(i,i+1,i+n+1,i+1,i+n+1,i+n+2);
  }
  const vertices = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program,'point');
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.enableVertexAttribArray(position);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
  const location = name => gl.getUniformLocation(program,name);
  const angle=location('angle'), press=location('press'), object=location('object');
  const textures = new Map();
  let firstDraw = null;
  return {
    canvas,
    use(still,img) {
      const src = img.currentSrc;
      if (!textures.has(src)) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.generateMipmap(gl.TEXTURE_2D);
        textures.set(src,texture);
      }
      gl.bindTexture(gl.TEXTURE_2D,textures.get(src));
      const size = Math.min(1024,Math.ceil(still.clientWidth*Math.min(2,devicePixelRatio)));
      if (canvas.width!==size) canvas.width=canvas.height=size;
      gl.viewport(0,0,size,size);
      gl.uniform1i(object,['switch','flask','helmet','wrench'].indexOf(still.dataset.object));
      // Keep the original still underneath the mesh, including during shader compilation.
      // The first fence has to signal before we swap the photograph for the mesh.
      if (firstDraw) gl.deleteSync(firstDraw);
      firstDraw=null;
      canvas.style.opacity='0.001';
      still.append(canvas);
    },
    draw(x,y,down) {
      gl.uniform2f(angle,x,y);
      gl.uniform1f(press,down);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      if (canvas.style.opacity==='1') return true;
      if (!firstDraw) {
        firstDraw=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        gl.flush();
        return false;
      }
      if (gl.clientWaitSync(firstDraw,0,0)===gl.TIMEOUT_EXPIRED) return false;
      gl.deleteSync(firstDraw);
      firstDraw=null;
      canvas.style.opacity='1';
      return true;
    },
    dispose() {
      if (firstDraw) gl.deleteSync(firstDraw);
      textures.forEach(t=>gl.deleteTexture(t));
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}

const clamp = n => Math.max(-1, Math.min(1,n));
export function inspect(signal) {
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const key = document.querySelector('[data-press]');
  let renderer,active,legend,request=0,last=0,release=0;
  let x=0,y=0,down=0,tx=0,ty=0,target=0;
  let allowed = !document.documentElement.classList.contains('no-gl');
  const detach = () => {
    cancelAnimationFrame(request);
    clearTimeout(release);
    if (!active) return;
    renderer?.canvas.remove();
    if (legend) legend.style.transform='';
    request=last=x=y=tx=ty=target=down=0;
    active=legend=null;
  };
  const setup = () => {
    if (renderer || !allowed || mq.matches || signal.aborted) return;
    renderer=surface();
    if (!renderer) { allowed=false; return; }
    renderer.canvas.addEventListener('webglcontextlost',()=>{allowed=false;detach()},{signal});
  };
  function render(now) {
    const dt = Math.min(50,now-last||16);
    last=now;
    if (!active || mq.matches || document.hidden) {detach();return;}
    const ease = 1-Math.exp(-dt/87);
    x+=(tx-x)*ease; y+=(ty-y)*ease;
    down+=(target-down)*(1-Math.exp(-dt/28));
    const ready=renderer.draw(x,y,down);
    // Keep the vector legend registered to the moving top face, even at 2x.
    if (ready && legend) legend.style.transform=`translate(${16*Math.sin(x)}%,${16*Math.sin(y)+4.2*down}%) scale(${Math.cos(x)},${Math.cos(y)})`;
    const distance = Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(down-target);
    request = (!ready || distance>.0005) ? requestAnimationFrame(render) : 0;
    if (!request && !tx && !ty && !target) detach();
  }
  function aim(still,h,v,p=0) {
    if (!allowed || mq.matches || document.hidden || document.documentElement.dataset.r3Trip) return;
    if (still!==active) {
      const img=still.querySelector('img');
      if (!img.complete || !img.naturalWidth) return;
      detach();
      setup();
      if (!renderer) return;
      active=still;
      legend=active.querySelector('.legend');
      renderer.use(still,img);
    }
    tx=clamp(h)*.185; ty=clamp(v)*.137; target=p;
    if (!request) request=requestAnimationFrame(render);
  }
  function rest() {
    if (active) aim(active,0,0);
  }
  for (const still of document.querySelectorAll('[data-object]')) {
    const link=still.closest('a');
    let start, dragged=false;
    link.draggable=false;
    const on = (name,fn) => link.addEventListener(name,fn,{signal});
    on('pointerdown', e=>{
      if (!e.isPrimary || mq.matches) return;
      dragged=false;
      start={x:e.clientX,y:e.clientY};
      if (link===key) aim(still,0,0,1);
    });
    on('pointermove', e=>{
      if (!e.isPrimary || mq.matches) return;
      if (link.hasAttribute('data-landed') && !start) link.removeAttribute('data-landed');
      if (start && !dragged && Math.abs(e.clientX-start.x)>10 && allowed) {
        dragged=true;
        link.setPointerCapture(e.pointerId);
      }
      if (dragged && start) {
        aim(still,(e.clientX-start.x)/75,(e.clientY-start.y)/85);
      } else if (!start && e.pointerType!=='touch') {
        const b=still.getBoundingClientRect();
        aim(still,2*(e.clientX-b.left)/b.width-1,2*(e.clientY-b.top)/b.height-1);
      }
    });
    on('pointerup',()=>{start=null;if (dragged || link===key) rest()});
    on('pointercancel',()=>{start=null;dragged=false;rest()});
    on('pointerleave',()=>{if (!dragged || !start) {start=null;if (active===still) rest()}});
    on('blur',()=>{if (active===still) rest()});
    on('keydown', e=>{
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        if (mq.matches || !allowed) return;
        e.preventDefault();
        aim(still,e.key==='ArrowLeft'?-1:1,-.4);
      }
      if (e.key==='Escape') rest();
    });
    on('click',e=>{
      if (dragged && e.detail) {
        e.preventDefault();
        dragged=false;
        return;
      }
      if (link!==key || e.metaKey || e.altKey || e.shiftKey || e.ctrlKey || e.button!==0 || mq.matches) return;
      e.preventDefault();
      aim(still,0,0,1);
      clearTimeout(release);
      release=setTimeout(()=>{
        rest();
        const work=document.getElementById('work');
        work.focus({preventScroll:true});
        work.scrollIntoView({behavior:'smooth'});
      },116);
    });
  }
  document.addEventListener('keydown',e=>{
    if (e.key==='Enter' && !e.repeat && !e.defaultPrevented && e.target===document.body && scrollY<80 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      key.click();
    }
  },{signal});
  mq.addEventListener('change',detach,{signal});
  document.addEventListener('visibilitychange',detach,{signal});
  // Compile once off the critical path. No rendering until an actual gesture.
  if ('requestIdleCallback' in window) requestIdleCallback(setup,{timeout:2000});
  signal.addEventListener('abort',()=>{detach();renderer?.dispose()},{once:true});
}
