// Lake Zurich, live. One fragment shader moves the water in the photo below the
// shoreline: a slow swell, sun glints that twinkle in the bright path, and rings
// where the cursor or a finger touches the water. The sky and city stay still.
// No library. The page shows the plain photo until this is ready, and keeps it
// if WebGL is missing or the visitor prefers reduced motion.

export const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;

export const FRAG = `precision highp float;
uniform sampler2D T;uniform vec4 C;uniform float t;uniform vec4 D[12];varying vec2 v;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
vec2 u=C.xy+v*C.zw;
float s=.473+.087*u.x,w=smoothstep(s,s+.04,u.y),z=1./max(u.y-.43,.02),X=(u.x-.5)*2.05*z;
float a=sin(z*7.+X*1.3-t*1.5)+.6*sin(z*11.-X*2.1-t*2.1)+.3*sin(z*19.+X*3.7-t*2.9);
vec2 o=vec2(a*.0007,a*.0016)/z*2.5;float h=a*.012;
for(int i=0;i<12;i++){vec4 d=D[i];float g=t-d.z;if(d.w<=0.||g<0.||g>4.)continue;
float n=clamp((d.y-.47)/.53,0.,1.),k=mix(.14,.5,n),m=mix(.3,1.,n);
vec2 q=(u-d.xy)*vec2(2.05,1.);q.y/=k;
float x=length(q)/m-g*.2,e=exp(-x*x*220./(1.+g*2.))*exp(-g*1.1)*d.w,c=cos(x*130.)*e;
o+=normalize(q+1e-4)*vec2(1.,k)*c*.009*m;h+=c*.42;}
o*=w;h*=w;
vec3 col=texture2D(T,u+o).rgb;
float l=dot(col,vec3(.3,.59,.11));
vec2 f=vec2(X*90.,z*60.),id=floor(f);float r=H(id);
col+=step(.97,H(id+floor(t*6.+r*9.)))*smoothstep(.5,0.,length(fract(f)-.5))*smoothstep(.5,.85,l)*w*.75;
gl_FragColor=vec4(col*(1.+h),1.);}`;

type Crop = { x: number; y: number; w: number; h: number };

const IMG_ASPECT = 1540 / 750;
const FOCUS_X = 0.22;
const FOCUS_Y = 0.78;
const MAX_DROPS = 12;

export function initLake(root: HTMLElement) {
  const img = root.querySelector<HTMLImageElement>('img');
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  if (!img || !canvas) return;

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('Lake shader did not compile', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uC = gl.getUniformLocation(prog, 'C');
  const uT = gl.getUniformLocation(prog, 't');
  const uD = gl.getUniformLocation(prog, 'D');

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const drops = new Float32Array(MAX_DROPS * 4);
  let next = 0;
  let crop: Crop = { x: 0, y: 0, w: 1, h: 1 };
  const start = performance.now();
  const now = () => (performance.now() - start) / 1000;

  const shore = (x: number) => 0.473 + 0.087 * x;

  const addDrop = (ix: number, iy: number, strength: number) => {
    if (iy < shore(ix) + 0.025) return; // only on the water
    const o = next * 4;
    drops[o] = ix;
    drops[o + 1] = iy;
    drops[o + 2] = now();
    drops[o + 3] = strength;
    next = (next + 1) % MAX_DROPS;
  };

  // Resolution scale. Drops if frames run slow, so weak devices stay smooth.
  let quality = 1;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Same maths as CSS object-fit: cover with object-position FOCUS_X FOCUS_Y,
    // so the canvas lands exactly on top of the photo.
    const a = rect.width / rect.height;
    if (a > IMG_ASPECT) {
      const h = IMG_ASPECT / a;
      crop = { x: 0, y: (1 - h) * FOCUS_Y, w: 1, h };
    } else {
      const w = a / IMG_ASPECT;
      crop = { x: (1 - w) * FOCUS_X, y: 0, w, h: 1 };
    }
    gl.uniform4f(uC, crop.x, crop.y, crop.w, crop.h);
  };

  const toImage = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [crop.x + ((e.clientX - r.left) / r.width) * crop.w, crop.y + ((e.clientY - r.top) / r.height) * crop.h];
  };

  let lastX = -1;
  let lastY = -1;
  let lastT = 0;
  root.addEventListener(
    'pointermove',
    (e) => {
      const [x, y] = toImage(e);
      const t = performance.now();
      const moved = Math.hypot((x - lastX) * IMG_ASPECT, y - lastY);
      if (moved > 0.02 && t - lastT > 70) {
        addDrop(x, y, 0.35);
        lastX = x;
        lastY = y;
        lastT = t;
      }
    },
    { passive: true },
  );
  root.addEventListener(
    'pointerdown',
    (e) => {
      const [x, y] = toImage(e);
      addDrop(x, y, 1);
    },
    { passive: true },
  );

  let raf = 0;
  let visible = false;
  let last = 0;
  let slow = 0;
  let frames = 0;
  const frame = (ts: number) => {
    raf = 0;
    if (!visible || document.hidden) {
      last = 0;
      return;
    }
    if (last) {
      frames++;
      if (ts - last > 28) slow++;
      if (frames === 90) {
        if (slow > 30 && quality > 0.5) {
          quality = quality > 0.75 ? 0.75 : 0.5;
          resize();
        }
        frames = 0;
        slow = 0;
      }
    }
    last = ts;
    gl.uniform1f(uT, now());
    gl.uniform4fv(uD, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const ready = () => {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        play();
      },
      { rootMargin: '80px' },
    ).observe(root);
    document.addEventListener('visibilitychange', play);
    canvas.addEventListener('webglcontextlost', () => {
      cancelAnimationFrame(raf);
      root.classList.remove('is-live');
    });
    // Draw one frame before showing the canvas so the swap is invisible.
    visible = true;
    gl.uniform1f(uT, now());
    gl.uniform4fv(uD, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(() => {
      root.classList.add('is-live');
      play();
    });
    // One stone in the sun path, so it is clear the water responds.
    setTimeout(() => addDrop(0.3, 0.8, 1), 900);
  };

  const whenDecoded = img.decode ? img.decode() : Promise.resolve();
  whenDecoded.then(ready, () => {
    if (img.complete && img.naturalWidth) ready();
    else img.addEventListener('load', ready, { once: true });
  });
}
