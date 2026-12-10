// Page transition: a drop of dense ink spreads from the click point until it
// covers the screen, the page swaps underneath, then the ink drains down.
// One fullscreen shader on its own small canvas, created on first use.

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uRes; uniform vec2 uCenter; uniform float uCover; uniform float uDrain; uniform float uTime;
uniform vec3 cStain; uniform vec3 cDeep; uniform vec3 cPink;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * noise(p); p *= 2.07; a *= 0.5; } return s; }
void main(){
  vec2 px = vUv * uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - uCenter) * vec2(aspect, 1.0);
  float dist = length(p);
  float maxR = length(vec2(aspect, 1.0)) * 1.05;
  float r = uCover * maxR;
  float n = fbm(vUv * vec2(aspect, 1.0) * 3.0 + uTime * 0.15);
  float n2 = fbm(vUv * vec2(aspect, 1.0) * 9.0 - uTime * 0.1);
  float front = dist + (n - 0.5) * 0.32 * clamp(uCover * 4.0, 0.0, 1.0) + (n2 - 0.5) * 0.06;
  float m = smoothstep(r, r - 0.025, front);
  // drain: the top edge of the ink falls through the screen
  float top = 1.0 - vUv.y;
  float edge = uDrain * 1.35 - 0.12;
  float dn = (fbm(vec2(vUv.x * aspect * 2.5, uTime * 0.3)) - 0.5) * 0.18;
  m *= smoothstep(edge - 0.02, edge + 0.02, top + dn);
  // colour: dense core, pinker where the ink is thin at the front
  float rim = smoothstep(r - 0.22, r, front);
  vec3 col = mix(cDeep, cStain, smoothstep(0.25, 0.85, n));
  col = mix(col, cPink, rim * 0.85);
  float drainRim = smoothstep(edge + 0.16, edge + 0.0, top + dn) * step(0.001, uDrain);
  col = mix(col, cPink, drainRim * 0.7);
  col += (hash(px + uTime) - 0.5) * 0.03;
  o = vec4(col * m, m);
}`;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function createCover(canvas) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  const U = (n) => gl.getUniformLocation(p, n);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  gl.uniform3f(U('cStain'), ...hexToRgb('#5A0530'));
  gl.uniform3f(U('cDeep'), ...hexToRgb('#2A0A2E'));
  gl.uniform3f(U('cPink'), ...hexToRgb('#DB0F76'));

  const s = { cover: 0, drain: 0, cx: 0.5, cy: 0.5, t: 0 };
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  function draw() {
    size();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('uRes'), canvas.width, canvas.height);
    gl.uniform2f(U('uCenter'), s.cx, s.cy);
    gl.uniform1f(U('uCover'), s.cover);
    gl.uniform1f(U('uDrain'), s.drain);
    gl.uniform1f(U('uTime'), s.t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    state: s,
    setCenter(x, y) { s.cx = x / window.innerWidth; s.cy = 1 - y / window.innerHeight; },
    draw(dt = 1 / 60) { s.t += dt; draw(); },
  };
}
