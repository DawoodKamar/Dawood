// The water. A small stable-fluids solver (advection, vorticity, buoyancy, Jacobi pressure)
// whose dye is drawn as pink ink in clear water. The same canvas draws:
// - the flood, a turbulent front that turns the vessel pink, with a second, deeper tone for the gates
// - image planes synced to DOM elements, which develop pink, then into colour
// It only steps while the ink is moving, and only draws when something changed.

const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main(){
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const VERT_PLANE = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec4 uRect;
out vec2 vUv;
void main(){
  vec2 t = aPos * 0.5 + 0.5;
  vUv = vec2(t.x, 1.0 - t.y);
  gl_Position = vec4(mix(uRect.xy, uRect.zw, t), 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`;

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
`;

const FRAG = {
  clear: `uniform sampler2D uTexture; uniform float value;
    void main(){ o = value * texture(uTexture, vUv); }`,

  splat: `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
    void main(){
      vec2 p = vUv - point; p.x *= aspectRatio;
      vec3 s = exp(-dot(p, p) / radius) * color;
      o = vec4(texture(uTarget, vUv).xyz + s, 1.0);
    }`,

  advection: `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation; uniform vec2 shift;
    void main(){
      vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize - shift;
      float inside = step(0.0, coord.y) * step(coord.y, 1.0);
      o = inside * texture(uSource, coord) / (1.0 + dissipation * dt);
    }`,

  divergence: `uniform sampler2D uVelocity;
    void main(){
      float L = texture(uVelocity, vL).x; float R = texture(uVelocity, vR).x;
      float T = texture(uVelocity, vT).y; float B = texture(uVelocity, vB).y;
      vec2 C = texture(uVelocity, vUv).xy;
      if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
      if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
      o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,

  curl: `uniform sampler2D uVelocity;
    void main(){
      float L = texture(uVelocity, vL).y; float R = texture(uVelocity, vR).y;
      float T = texture(uVelocity, vT).x; float B = texture(uVelocity, vB).x;
      o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,

  vorticity: `uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
    void main(){
      float L = texture(uCurl, vL).x; float R = texture(uCurl, vR).x;
      float T = texture(uCurl, vT).x; float B = texture(uCurl, vB).x;
      float C = texture(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C; force.y *= -1.0;
      vec2 v = texture(uVelocity, vUv).xy + force * dt;
      o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,

  buoyancy: `uniform sampler2D uVelocity; uniform sampler2D uDye; uniform float g; uniform float dt;
    void main(){
      vec2 v = texture(uVelocity, vUv).xy;
      float d = texture(uDye, vUv).r;
      v.y -= g * min(d, 2.0) * dt;
      o = vec4(v, 0.0, 1.0);
    }`,

  pressure: `uniform sampler2D uPressure; uniform sampler2D uDivergence;
    void main(){
      float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
      float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
      float div = texture(uDivergence, vUv).x;
      o = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
    }`,

  gradient: `uniform sampler2D uPressure; uniform sampler2D uVelocity;
    void main(){
      float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
      float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
      vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
      o = vec4(v, 0.0, 1.0);
    }`,

  display: `uniform sampler2D uDye;
    uniform vec2 dyeTexel;
    uniform float uFlood; uniform vec2 uFloodCenter; uniform float uAspect;
    uniform float uTone; uniform float uRing; uniform vec2 uRingCenter;
    uniform float uTime; uniform float uGrain;
    uniform sampler2D uInk; uniform float uHasInk; uniform float uInkScroll;
    uniform vec3 cPaper; uniform vec3 cBlush; uniform vec3 cPink; uniform vec3 cStain; uniform vec3 cDeep; uniform vec3 cWine;
    ${NOISE}
    vec3 rampWater(float a){
      vec3 c = mix(cPaper, cBlush, smoothstep(0.0, 0.28, a));
      c = mix(c, cPink, smoothstep(0.22, 0.62, a));
      c = mix(c, cStain, smoothstep(0.6, 0.95, a));
      return mix(c, cDeep, smoothstep(0.94, 1.0, a) * 0.6);
    }
    void main(){
      float d = texture(uDye, vUv).r;
      float dl = texture(uDye, vUv - vec2(dyeTexel.x, 0.0)).r;
      float dr = texture(uDye, vUv + vec2(dyeTexel.x, 0.0)).r;
      float dt = texture(uDye, vUv + vec2(0.0, dyeTexel.y)).r;
      float db = texture(uDye, vUv - vec2(0.0, dyeTexel.y)).r;
      float edge = length(vec2(dr - dl, dt - db));
      float a = 1.0 - exp(-max(d, 0.0) * 1.15);
      a = clamp(a + edge * 0.45, 0.0, 1.0);

      // flood: a turbulent front spreading from the last drop
      vec2 fp = (vUv - uFloodCenter) * vec2(uAspect, 1.0);
      float dist = length(fp);
      vec2 q = vUv * vec2(uAspect, 1.0);
      float w = fbm(q * 4.0 + uTime * 0.05);
      float n = fbm(q * 2.2 + vec2(w * 1.6, -w) + uTime * 0.03);
      float reach = uFlood * (1.35 * max(uAspect, 1.0) + 0.45);
      float front = dist + (n - 0.5) * 0.55 * clamp(uFlood * 5.0, 0.0, 1.0);
      float fl = smoothstep(reach, reach - 0.012, front) * step(0.0001, uFlood);

      // the pink, and its second state: it deepens towards wine as the gates pass
      vec3 base = mix(cPink, cWine, uTone);
      vec3 pinkBase = mix(base, cStain, smoothstep(0.0, 1.0, a) * mix(0.42, 0.55, uTone));
      if (uHasInk > 0.5 && fl > 0.0) {
        vec2 iuv = q * 0.62 + vec2(uTime * 0.006, uInkScroll * 0.5);
        vec3 ink = texture(uInk, iuv).rgb;
        float l = dot(ink, vec3(0.299, 0.587, 0.114));
        float shade = clamp(l / 0.36, 0.62, 1.0);
        pinkBase *= mix(1.0, shade, 0.5);
      }
      vec3 col = mix(rampWater(a), pinkBase, fl);
      float band = smoothstep(reach - 0.11, reach - 0.012, front) * fl * (1.0 - smoothstep(0.85, 1.0, uFlood));
      col = mix(col, cStain, band * 0.32);

      // the reward: a pale ring that runs out from the button once a person applies
      if (uRing > 0.0 && uRing < 1.0) {
        float rd = length((vUv - uRingCenter) * vec2(uAspect, 1.0));
        float r = uRing * 1.6 * max(uAspect, 1.0);
        float ring = smoothstep(0.09, 0.0, abs(rd - r + (n - 0.5) * 0.08));
        col = mix(col, cBlush, ring * 0.55 * (1.0 - uRing));
      }

      float g = hash(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5;
      col += g * uGrain;
      o = vec4(col, 1.0);
    }`,
};

// image planes: develop pink from the bottom edge up, as if lowered into the water, then into colour
const FRAG_PLANE = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
uniform sampler2D uTex; uniform sampler2D uVel;
uniform vec2 uRes; uniform float uP; uniform float uHover; uniform float uSkew; uniform float uSeed;
uniform vec3 cPaper; uniform vec3 cPink; uniform vec3 cStain; uniform vec3 cBlush;
${NOISE}
void main(){
  vec2 suv = gl_FragCoord.xy / uRes;
  vec2 vel = texture(uVel, suv).xy;
  vec2 uv = vUv + clamp(vel * vec2(0.00004, -0.00004), vec2(-0.012), vec2(0.012));
  uv.x += sin(vUv.y * 3.14159) * uSkew;
  vec3 c = texture(uTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 duo = mix(cStain, cPink, smoothstep(0.04, 0.5, l));
  duo = mix(duo, mix(cBlush, cPaper, 0.35), smoothstep(0.55, 0.97, l));
  float n = fbm(vUv * vec2(4.2, 2.8) + uSeed);
  float x = uP * 1.42 - (1.0 - vUv.y) - (n - 0.5) * 0.42;
  float rv = smoothstep(0.0, 0.05, x);
  float band = smoothstep(0.0, 0.05, x) - smoothstep(0.05, 0.2, x);
  float colour = smoothstep(0.62, 1.0, uP) * (1.0 - uHover * 0.88);
  vec3 img = mix(duo, c, colour);
  img = mix(img, cStain, band * 0.55);
  o = vec4(img, rv);
}`;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function createFluid(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const extFloat = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  if (!extFloat) return null;
  gl.getExtension('OES_texture_float_linear');

  const mobile = opts.mobile ?? false;
  const P = {
    simRes: mobile ? 96 : 128,
    dyeRes: mobile ? 512 : 1024,
    densityDissipation: 0.06,
    velocityDissipation: 0.32,
    pressure: 0.8,
    pressureIterations: mobile ? 14 : 20,
    curl: 9,
    buoyancy: 34,
    grain: 0.026,
    dpr: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2),
  };

  // ---------- programs
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  function link(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    const uniforms = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(p, i).name;
      uniforms[u] = gl.getUniformLocation(p, u);
    }
    return { p, u: uniforms, use() { gl.useProgram(p); return uniforms; } };
  }
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const programs = {};
  for (const [name, body] of Object.entries(FRAG)) {
    const fs = compile(gl.FRAGMENT_SHADER, HEAD + body);
    if (!vs || !fs) return null;
    programs[name] = link(vs, fs);
    if (!programs[name]) return null;
  }
  const vsPlane = compile(gl.VERTEX_SHADER, VERT_PLANE);
  const fsPlane = compile(gl.FRAGMENT_SHADER, FRAG_PLANE);
  if (!vsPlane || !fsPlane) return null;
  programs.plane = link(vsPlane, fsPlane);
  if (!programs.plane) return null;

  // ---------- geometry
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function blit(target) {
    if (!target) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.w, target.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  // ---------- render targets
  function fbo(w, h, internal, format, type, filter) {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      tex, fbo: fb, w, h, tx: 1 / w, ty: 1 / h,
      attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, tex); return id; },
      dispose() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); },
    };
  }
  function doubleFbo(w, h, internal, format, type, filter) {
    let a = fbo(w, h, internal, format, type, filter);
    let b = fbo(w, h, internal, format, type, filter);
    return {
      w, h, tx: 1 / w, ty: 1 / h,
      get read() { return a; }, get write() { return b; },
      swap() { const t = a; a = b; b = t; },
      dispose() { a.dispose(); b.dispose(); },
    };
  }
  function res(r) {
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspect < 1) aspect = 1 / aspect;
    const min = Math.round(r), max = Math.round(r * aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: max, h: min } : { w: min, h: max };
  }

  let dye, velocity, divergence, curlT, pressure;
  const HF = gl.HALF_FLOAT;
  function initTargets() {
    [dye, velocity, divergence, curlT, pressure].forEach((t) => t && t.dispose());
    const s = res(P.simRes), d = res(P.dyeRes);
    gl.disable(gl.BLEND);
    dye = doubleFbo(d.w, d.h, gl.RGBA16F, gl.RGBA, HF, gl.LINEAR);
    velocity = doubleFbo(s.w, s.h, gl.RG16F, gl.RG, HF, gl.LINEAR);
    divergence = fbo(s.w, s.h, gl.R16F, gl.RED, HF, gl.NEAREST);
    curlT = fbo(s.w, s.h, gl.R16F, gl.RED, HF, gl.NEAREST);
    pressure = doubleFbo(s.w, s.h, gl.R16F, gl.RED, HF, gl.NEAREST);
  }

  // ---------- textures, each loaded once for the life of the page
  const textures = new Map();
  function loadTexture(url, wrap = gl.CLAMP_TO_EDGE) {
    if (textures.has(url)) return textures.get(url);
    const t = { tex: gl.createTexture(), ready: false, w: 1, h: 1 };
    textures.set(url, t);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      t.ready = true; t.w = img.naturalWidth; t.h = img.naturalHeight;
      dirty = true;
      t.onready && t.onready();
    };
    img.src = url;
    return t;
  }
  const ink = opts.inkUrl ? loadTexture(opts.inkUrl, gl.MIRRORED_REPEAT) : null;

  // ---------- colours
  const C = {
    cPaper: hexToRgb(opts.paper || '#EEF2F1'),
    cBlush: hexToRgb(opts.blush || '#F6C6DC'),
    cPink: hexToRgb(opts.pink || '#DB0F76'),
    cStain: hexToRgb(opts.stain || '#5A0530'),
    cDeep: hexToRgb(opts.deep || '#2A0A2E'),
    cWine: hexToRgb(opts.wine || '#7A0640'),
  };

  // ---------- state
  const state = {
    flood: 0, floodX: 0.5, floodY: 0.5,
    tone: 0, ring: 0, ringX: 0.5, ringY: 0.5,
    shift: 0,
    inkScroll: 0,
    running: false,
    time: 0,
    skew: 0,
  };
  const queue = [];
  let dirty = true;
  // the solver only runs while ink is moving: every impulse buys it some seconds
  let awakeUntil = 0;
  const SETTLE = 2.4;
  function wake(sec) { awakeUntil = Math.max(awakeUntil, state.time + sec); dirty = true; }

  function resize() {
    const w = Math.max(1, Math.floor(canvas.clientWidth * P.dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * P.dpr));
    if (canvas.width === w && canvas.height === h && dye) return false;
    const old = { w: canvas.width, h: canvas.height };
    canvas.width = w; canvas.height = h;
    if (!dye || Math.abs(old.w / old.h - w / h) > 0.08) initTargets();
    dirty = true;
    return true;
  }

  function splat(target, x, y, color, radius) {
    const u = programs.splat.use();
    gl.uniform1i(u.uTarget, target.read.attach(0));
    gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(u.point, x, y);
    gl.uniform3f(u.color, color[0], color[1], color[2]);
    let r = radius / 100;
    const ar = canvas.width / canvas.height;
    if (ar > 1) r *= ar;
    gl.uniform1f(u.radius, r);
    blit(target.write);
    target.swap();
  }

  function step(dt) {
    gl.disable(gl.BLEND);
    while (queue.length) {
      const s = queue.shift();
      if (s.v) splat(velocity, s.x, s.y, [s.v[0], s.v[1], 0], s.r);
      if (s.d) splat(dye, s.x, s.y, [s.d, 0, 0], s.dr ?? s.r);
    }
    // in the last seconds of a wake the motion is damped, so stopping is never a visible freeze
    const life = Math.max(0, Math.min(1, (awakeUntil - state.time) / SETTLE));
    let u;
    const vt = [velocity.tx, velocity.ty];

    u = programs.curl.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(curlT);

    u = programs.vorticity.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uCurl, curlT.attach(1));
    gl.uniform1f(u.curl, P.curl * life);
    gl.uniform1f(u.dt, dt);
    blit(velocity.write); velocity.swap();

    u = programs.buoyancy.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uDye, dye.read.attach(1));
    gl.uniform1f(u.g, P.buoyancy * life);
    gl.uniform1f(u.dt, dt);
    blit(velocity.write); velocity.swap();

    u = programs.divergence.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(divergence);

    u = programs.clear.use();
    gl.uniform1i(u.uTexture, pressure.read.attach(0));
    gl.uniform1f(u.value, P.pressure);
    blit(pressure.write); pressure.swap();

    u = programs.pressure.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uDivergence, divergence.attach(0));
    for (let i = 0; i < P.pressureIterations; i++) {
      gl.uniform1i(u.uPressure, pressure.read.attach(1));
      blit(pressure.write); pressure.swap();
    }

    u = programs.gradient.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform1i(u.uPressure, pressure.read.attach(0));
    gl.uniform1i(u.uVelocity, velocity.read.attach(1));
    blit(velocity.write); velocity.swap();

    const shiftUv = state.shift / canvas.clientHeight;
    state.shift = 0;

    u = programs.advection.use();
    gl.uniform2f(u.texelSize, ...vt);
    gl.uniform2f(u.shift, 0, shiftUv);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, velocity.read.attach(0));
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, P.velocityDissipation + (1 - life) * 3.5);
    blit(velocity.write); velocity.swap();

    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, dye.read.attach(1));
    gl.uniform1f(u.dissipation, P.densityDissipation);
    blit(dye.write); dye.swap();
  }

  // ---------- planes synced to DOM elements
  const planes = [];
  function drawPlanes() {
    if (!planes.length) return;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    let u = null;
    for (const pl of planes) {
      if (!pl.t.ready || !pl.el.isConnected) continue;
      const r = pl.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || r.width < 2) continue;
      if (pl.progress <= 0.001) continue;
      if (!u) {
        u = programs.plane.use();
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.uniform2f(u.uRes, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.uniform1i(u.uVel, velocity.read.attach(1));
        for (const k of ['cPaper', 'cPink', 'cStain', 'cBlush']) gl.uniform3f(u[k], ...C[k]);
        gl.uniform1f(u.uSkew, Math.max(-0.02, Math.min(0.02, state.skew)));
      }
      gl.uniform4f(u.uRect, (r.left / W) * 2 - 1, 1 - (r.bottom / H) * 2, (r.right / W) * 2 - 1, 1 - (r.top / H) * 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pl.t.tex);
      gl.uniform1i(u.uTex, 0);
      gl.uniform1f(u.uP, pl.progress);
      gl.uniform1f(u.uHover, pl.hover);
      gl.uniform1f(u.uSeed, pl.seed);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    if (u) gl.disable(gl.BLEND);
  }

  function render() {
    gl.disable(gl.BLEND);
    const u = programs.display.use();
    gl.uniform2f(u.texelSize, 1 / canvas.width, 1 / canvas.height);
    gl.uniform1i(u.uDye, dye.read.attach(0));
    gl.uniform2f(u.dyeTexel, dye.tx, dye.ty);
    gl.uniform1f(u.uFlood, state.flood);
    gl.uniform2f(u.uFloodCenter, state.floodX, state.floodY);
    gl.uniform1f(u.uAspect, canvas.width / canvas.height);
    gl.uniform1f(u.uTone, state.tone);
    gl.uniform1f(u.uRing, state.ring);
    gl.uniform2f(u.uRingCenter, state.ringX, state.ringY);
    gl.uniform1f(u.uTime, state.time);
    gl.uniform1f(u.uGrain, P.grain);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, ink ? ink.tex : null);
    gl.uniform1i(u.uInk, 3);
    gl.uniform1f(u.uHasInk, ink && ink.ready ? 1 : 0);
    gl.uniform1f(u.uInkScroll, state.inkScroll);
    for (const k of Object.keys(C)) if (u[k]) gl.uniform3f(u[k], ...C[k]);
    blit(null);
    drawPlanes();
  }

  // adaptive quality: if frames run slow for a while, step the dye resolution down and carry the ink across
  let slowFrames = 0, sampleFrames = 0;
  function adapt(ms) {
    sampleFrames++;
    if (ms > 26) slowFrames++;
    if (sampleFrames >= 90) {
      if (slowFrames > 45 && P.dyeRes > 384) {
        P.dyeRes = Math.round(P.dyeRes * 0.7);
        P.pressureIterations = Math.max(10, P.pressureIterations - 4);
        const old = dye, d = res(P.dyeRes);
        dye = doubleFbo(d.w, d.h, gl.RGBA16F, gl.RGBA, HF, gl.LINEAR);
        gl.disable(gl.BLEND);
        const u = programs.clear.use();
        gl.uniform1i(u.uTexture, old.read.attach(0));
        gl.uniform1f(u.value, 1);
        blit(dye.write); dye.swap();
        old.dispose();
      }
      slowFrames = 0; sampleFrames = 0;
    }
  }

  let last = performance.now();
  let stepping = false;
  function frame() {
    if (!state.running) return;
    const now = performance.now();
    const ms = now - last;
    const dt = Math.min(ms / 1000, 1 / 30);
    last = now;
    state.time += dt;
    resize();
    stepping = state.time < awakeUntil || queue.length > 0;
    // a flood front or a ring needs the clock for its noise even when the ink rests
    const animating = (state.flood > 0 && state.flood < 1) || (state.ring > 0 && state.ring < 1);
    if (stepping) { step(dt); dirty = true; }
    if (dirty || animating) {
      render();
      dirty = false;
    }
    if (stepping) adapt(ms);
  }

  resize();
  initTargets();

  const api = {
    params: P,
    state,
    get canvas() { return canvas; },
    get stepping() { return stepping; },
    start() { if (state.running) return; state.running = true; last = performance.now(); dirty = true; },
    stop() { state.running = false; },
    frame,
    wake,
    invalidate() { dirty = true; },
    renderOnce() { resize(); render(); },
    resize() { resize(); },
    // x, y in CSS pixels from the top-left of the viewport
    drop(x, y, o = {}) {
      const u = x / canvas.clientWidth, v = 1 - y / canvas.clientHeight;
      const size = o.size ?? 1;
      const amt = o.amount ?? 1.2;
      const force = (o.force ?? 1150) * size;
      for (let i = 1; i <= 4; i++) {
        queue.push({ x: u + (Math.random() - 0.5) * 0.004, y: v + i * 0.011 * size, v: [0, -force * (0.75 - i * 0.12)], r: 0.018 * size, d: amt * (0.42 - i * 0.07), dr: 0.012 * size });
      }
      queue.push({ x: u, y: v, v: [0, -force], r: 0.032 * size, d: amt, dr: 0.045 * size * size });
      const k = o.satellites ?? 2;
      for (let i = 0; i < k; i++) {
        const side = i % 2 ? 1 : -1;
        const ox = side * (0.012 + Math.random() * 0.02) * size;
        queue.push({ x: u + ox, y: v + (Math.random() * 0.02) * size, v: [side * force * 0.12, -force * (0.35 + Math.random() * 0.25)], r: 0.016 * size, d: amt * 0.3, dr: 0.012 * size });
      }
      wake(o.wake ?? 9);
    },
    // a radial burst of ink, for the moment a person applies
    burst(x, y, o = {}) {
      const u = x / canvas.clientWidth, v = 1 - y / canvas.clientHeight;
      const n = o.count ?? 10;
      const f = o.force ?? 1600;
      for (let i = 0; i < n; i++) {
        const an = (i / n) * Math.PI * 2 + Math.random() * 0.3;
        queue.push({ x: u + Math.cos(an) * 0.01, y: v + Math.sin(an) * 0.01, v: [Math.cos(an) * f, Math.sin(an) * f], r: 0.03, d: o.amount ?? 0.9, dr: 0.02 });
      }
      wake(o.wake ?? 9);
    },
    stir(x, y, dx, dy, o = {}) {
      const u = x / canvas.clientWidth, v = 1 - y / canvas.clientHeight;
      const f = o.force ?? 6;
      queue.push({ x: u, y: v, v: [dx * f, -dy * f], r: o.radius ?? 0.12, d: o.dye ?? 0 });
      wake(o.wake ?? 1.6);
    },
    scroll(dyPx) { if (!dyPx) return; state.shift += dyPx; wake(0.25); },
    inkScroll(dyPx) { state.inkScroll += dyPx / Math.max(1, canvas.clientHeight); },
    setSkew(v) { if (Math.abs(v - state.skew) > 0.0005) { state.skew = v; dirty = true; } },
    clearDye() {
      for (const t of [dye.read, dye.write, velocity.read, velocity.write]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.viewport(0, 0, t.w, t.h);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      queue.length = 0;
      dirty = true;
    },
    setFlood(v, x, y) {
      state.flood = v;
      if (x !== undefined) { state.floodX = x / canvas.clientWidth; state.floodY = 1 - y / canvas.clientHeight; }
      dirty = true;
    },
    setTone(v) { state.tone = v; dirty = true; },
    setRing(v, x, y) {
      state.ring = v;
      if (x !== undefined) { state.ringX = x / canvas.clientWidth; state.ringY = 1 - y / canvas.clientHeight; }
      dirty = true;
    },
    texture: loadTexture,
    // el: the element whose box the plane fills; url: the image to draw in it
    addPlane(el, url, o = {}) {
      const pl = { el, t: loadTexture(url), progress: o.progress ?? 0, hover: 0, seed: Math.random() * 10 };
      planes.push(pl);
      if (o.onready) { if (pl.t.ready) o.onready(); else pl.t.onready = o.onready; }
      return pl;
    },
    clearPlanes() { planes.length = 0; dirty = true; },
  };
  return api;
}
