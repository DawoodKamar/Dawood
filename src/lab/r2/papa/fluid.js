// Ink in water. A small stable-fluids solver (advection, vorticity, buoyancy,
// Jacobi pressure) whose dye is drawn as pink ink in clear water.
//
// What this file adds to a plain solver:
//  - it only steps while something is moving. A drop or a stir buys a few
//    seconds of simulation; after that the velocities are damped to nothing,
//    stepping stops, and frames are drawn only when something on the page
//    changed (scroll, a plane, the flood).
//  - planes: images pinned to DOM rectangles that develop out of the ink.
//    "ink" planes are density maps drawn with the same colour ramp as the dye;
//    "photo" planes come up as a pink print first and then fix to full colour.
//  - two floods: the endpoint (clear to pink) and a second, deeper state that
//    spreads when the last gate is applied.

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

const RAMP = `
uniform vec3 cPaper; uniform vec3 cBlush; uniform vec3 cPink; uniform vec3 cStain; uniform vec3 cDeep;
vec3 rampWater(float a){
  vec3 c = mix(cPaper, cBlush, smoothstep(0.0, 0.28, a));
  c = mix(c, cPink, smoothstep(0.22, 0.62, a));
  c = mix(c, cStain, smoothstep(0.6, 0.95, a));
  return mix(c, cDeep, smoothstep(0.94, 1.0, a) * 0.6);
}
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

  advection: `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform float dt; uniform float dissipation; uniform vec2 shift;
    void main(){
      vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSizeV - shift;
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
    uniform float uTone; uniform float uApply; uniform vec2 uApplyCenter;
    uniform float uTime; uniform float uGrain;
    uniform sampler2D uInk; uniform float uHasInk; uniform float uInkScroll;
    ${NOISE}
    ${RAMP}
    void main(){
      float d = texture(uDye, vUv).r;
      float dl = texture(uDye, vUv - vec2(dyeTexel.x, 0.0)).r;
      float dr = texture(uDye, vUv + vec2(dyeTexel.x, 0.0)).r;
      float dt = texture(uDye, vUv + vec2(0.0, dyeTexel.y)).r;
      float db = texture(uDye, vUv - vec2(0.0, dyeTexel.y)).r;
      float edge = length(vec2(dr - dl, dt - db));
      float a = 1.0 - exp(-max(d, 0.0) * 1.15);
      a = clamp(a + edge * 0.45, 0.0, 1.0);
      vec3 col = rampWater(a);

      if (uFlood > 0.0001) {
        vec2 q = vUv * vec2(uAspect, 1.0);
        float w = fbm(q * 4.0 + uTime * 0.05);
        float n = fbm(q * 2.2 + vec2(w * 1.6, -w) + uTime * 0.03);
        // the endpoint: a turbulent front spreading from the last drop
        float dist = length((vUv - uFloodCenter) * vec2(uAspect, 1.0));
        float reach = uFlood * (1.35 * max(uAspect, 1.0) + 0.45);
        float front = dist + (n - 0.5) * 0.55 * clamp(uFlood * 5.0, 0.0, 1.0);
        float fl = smoothstep(reach, reach - 0.012, front);

        // once the vessel is pink, more ink only deepens it a little
        vec3 pink = mix(cPink, cStain, smoothstep(0.0, 1.0, a) * 0.42);
        // second state: each gate concentrates the solution, and applying the release takes it all the way
        float tone = uTone;
        float band2 = 0.0;
        if (uApply > 0.0001) {
          float dist2 = length((vUv - uApplyCenter) * vec2(uAspect, 1.0));
          float reach2 = uApply * (1.35 * max(uAspect, 1.0) + 0.45);
          float front2 = dist2 + (n - 0.5) * 0.5 * clamp(uApply * 5.0, 0.0, 1.0);
          float ap = smoothstep(reach2, reach2 - 0.03, front2);
          tone = mix(tone, 1.0, ap);
          band2 = smoothstep(reach2 - 0.16, reach2 - 0.03, front2) * ap * (1.0 - smoothstep(0.8, 1.0, uApply));
        }
        vec3 conc = mix(cStain, cDeep, 0.22 + 0.25 * w);
        pink = mix(pink, conc, tone * (0.86 + 0.14 * n));
        pink = mix(pink, cPink, band2 * 0.55);
        if (uHasInk > 0.5) {
          // a photograph of ink in water, only ever darkening, so white type keeps its contrast
          vec2 iuv = q * 0.62 + vec2(uTime * 0.006, uInkScroll * 0.5);
          float l = dot(texture(uInk, iuv).rgb, vec3(0.299, 0.587, 0.114));
          pink *= mix(1.0, clamp(l / 0.36, 0.62, 1.0), 0.5 * (1.0 - tone * 0.5));
        }
        col = mix(col, pink, fl);
        // the front of the flood is denser ink
        float band = smoothstep(reach - 0.11, reach - 0.012, front) * fl * (1.0 - smoothstep(0.85, 1.0, uFlood));
        col = mix(col, cStain, band * 0.32);
      }

      float g = hash(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5;
      col += g * uGrain;
      o = vec4(col, 1.0);
    }`,
};

// planes: quads placed where a DOM element is
const PLANE_VERT = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec4 uRect; // x0, y0, x1, y1 in clip space
out vec2 vUv; out vec2 vScreen;
void main(){
  vec2 t = aPos * 0.5 + 0.5;
  vec2 p = mix(uRect.xy, uRect.zw, t);
  vUv = vec2(t.x, 1.0 - t.y);
  vScreen = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const PLANE_FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vScreen;
out vec4 o;
uniform sampler2D uTex; uniform sampler2D uDye; uniform sampler2D uVelocity;
uniform vec2 velTexel; uniform vec2 uSize; // plane size in css px
uniform vec2 uOrigin; uniform float uDevelop; uniform float uFix; uniform float uMode;
uniform float uSeed; uniform float uTime; uniform float uRadius; uniform float uCover;
${NOISE}
${RAMP}
void main(){
  float aspect = uSize.x / uSize.y;
  vec2 vel = texture(uVelocity, vScreen).xy;
  vec2 push = clamp(vel * velTexel * vec2(1.0, -1.0) * 0.06, vec2(-0.03), vec2(0.03));
  vec2 uv = vUv + push;
  vec2 q = vUv * vec2(aspect, 1.0);
  float n = fbm(q * 3.1 + uSeed * 17.0);
  float n2 = fbm(q * 11.0 - uSeed * 5.0);
  vec2 far = max(uOrigin, 1.0 - uOrigin) * vec2(aspect, 1.0);
  float maxR = length(far) + 0.4;
  float dist = length((vUv - uOrigin) * vec2(aspect, 1.0)) + (n - 0.5) * 0.46 + (n2 - 0.5) * 0.1;
  float r = uDevelop * maxR;
  float m = smoothstep(r, r - 0.09, dist) * step(0.0005, uDevelop);
  float band = smoothstep(r - 0.24, r - 0.03, dist) * m * (1.0 - smoothstep(0.7, 1.0, uDevelop));
  float dd = texture(uDye, vScreen).r;
  float ad = 1.0 - exp(-max(dd, 0.0) * 1.15);

  if (uMode < 0.5) {
    // an ink plate: the texture is a density map, drawn with the same ramp as the loose ink
    vec3 t = texture(uTex, uv).rgb;
    float dens = 1.0 - dot(t, vec3(0.299, 0.587, 0.114));
    float inb = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    // granulation: pigment settles unevenly
    dens *= inb * (0.82 + 0.36 * fbm(q * 34.0 + uSeed));
    float ap = 1.0 - exp(-dens * 2.6);
    ap = clamp(ap * m + band * (0.1 + 0.5 * ap), 0.0, 1.0);
    float at = 1.0 - (1.0 - ap) * (1.0 - ad);
    vec3 col = rampWater(at);
    float alpha = smoothstep(0.0, 0.1, ap);
    o = vec4(col * alpha, alpha);
    return;
  }

  // a print: it comes up pink out of the water, then fixes to its real colours
  vec4 t = texture(uTex, uv);
  float l = dot(t.rgb, vec3(0.299, 0.587, 0.114));
  vec3 mono = rampWater(0.16 + 0.8 * (1.0 - l));
  float r2 = uFix * maxR;
  float fx = smoothstep(r2, r2 - 0.3, dist) * step(0.0005, uFix);
  vec3 col = mix(mono, t.rgb, fx);
  col = mix(col, cStain, band * 0.5);
  // loose ink drifting over the print stains it
  col = mix(col, rampWater(ad), ad * 0.8);
  // a veil for prints that sit behind type
  col = mix(col, cPaper, uCover);
  // rounded corners
  vec2 px = (vUv - 0.5) * uSize;
  vec2 dq = abs(px) - uSize * 0.5 + uRadius;
  float sd = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0) - uRadius;
  float alpha = m * (1.0 - smoothstep(-1.0, 0.5, sd));
  o = vec4(col * alpha, alpha);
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
    densityDissipation: 0.1,
    velocityDissipation: 0.32,
    pressure: 0.8,
    pressureIterations: mobile ? 14 : 20,
    curl: 9,
    buoyancy: 34,
    grain: 0.026,
    maxDpr: 2,
    maxPixels: mobile ? 2.4e6 : 4.2e6,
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
    if (!vs || !fs) return null;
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
    const src = HEAD + (name === 'advection' ? 'uniform vec2 texelSizeV;\n' : '') + body;
    programs[name] = link(vs, compile(gl.FRAGMENT_SHADER, src));
    if (!programs[name]) return null;
  }
  const planeProg = link(compile(gl.VERTEX_SHADER, PLANE_VERT), compile(gl.FRAGMENT_SHADER, PLANE_FRAG));
  if (!planeProg) return null;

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

  // ---------- textures: every URL is fetched, decoded and uploaded once
  const textures = new Map();
  function loadTexture(url, { repeat = false } = {}) {
    let t = textures.get(url);
    if (t) return t;
    t = { tex: gl.createTexture(), ready: false, w: 1, h: 1, promise: null };
    textures.set(url, t);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 0]));
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    t.promise = img.decode().then(() => {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const wrap = repeat ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      t.w = img.naturalWidth; t.h = img.naturalHeight;
      t.ready = true;
      state.dirty = true;
      return t;
    }).catch(() => t);
    return t;
  }
  const inkTex = opts.inkUrl ? loadTexture(opts.inkUrl, { repeat: true }) : null;

  // ---------- colours
  const C = {
    cPaper: hexToRgb(opts.paper || '#EEF2F1'),
    cBlush: hexToRgb(opts.blush || '#F6C6DC'),
    cPink: hexToRgb(opts.pink || '#DB0F76'),
    cStain: hexToRgb(opts.stain || '#5A0530'),
    cDeep: hexToRgb(opts.deep || '#2A0A2E'),
  };

  // ---------- state
  const state = {
    flood: 0, floodX: 0.5, floodY: 0.5,
    tone: 0, apply: 0, applyX: 0.5, applyY: 0.5,
    shift: 0, // scroll (px) not yet applied to the dye
    inkScroll: 0,
    running: false,
    time: 0,
    dirty: true,
    activeUntil: 0, // the solver steps until this time
    ink: 0, // rough amount of dye still in the water
    travel: 0, // how far the page has scrolled since the last drop
    stepped: 0, rendered: 0, // counters, for checking the frame budget
  };
  const queue = []; // pending splats
  const planes = [];

  function resize() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, P.maxDpr, Math.sqrt(P.maxPixels / (cw * ch)));
    const w = Math.max(1, Math.floor(cw * dpr));
    const h = Math.max(1, Math.floor(ch * dpr));
    if (canvas.width === w && canvas.height === h && dye) return false;
    const old = { w: canvas.width, h: canvas.height };
    canvas.width = w; canvas.height = h;
    // only rebuild the solver if the aspect really changed (a phone's URL bar changes the height a little)
    if (!dye || Math.abs(old.w / old.h - w / h) > 0.08) { initTargets(); state.ink = 0; }
    state.dirty = true;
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

  function step(dt, settle) {
    gl.disable(gl.BLEND);
    while (queue.length) {
      const s = queue.shift();
      if (s.v) splat(velocity, s.x, s.y, [s.v[0], s.v[1], 0], s.r);
      if (s.d) splat(dye, s.x, s.y, [s.d, 0, 0], s.dr ?? s.r);
    }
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
    gl.uniform1f(u.curl, P.curl * (1 - settle));
    gl.uniform1f(u.dt, dt);
    blit(velocity.write); velocity.swap();

    if (P.buoyancy > 0) {
      u = programs.buoyancy.use();
      gl.uniform2f(u.texelSize, ...vt);
      gl.uniform1i(u.uVelocity, velocity.read.attach(0));
      gl.uniform1i(u.uDye, dye.read.attach(1));
      gl.uniform1f(u.g, P.buoyancy * (1 - settle));
      gl.uniform1f(u.dt, dt);
      blit(velocity.write); velocity.swap();
    }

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
    gl.uniform2f(u.texelSizeV, ...vt);
    gl.uniform2f(u.shift, 0, shiftUv);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, velocity.read.attach(0));
    gl.uniform1f(u.dt, dt);
    // settling: in the last second before rest, the water loses its speed
    gl.uniform1f(u.dissipation, P.velocityDissipation + settle * settle * 14);
    blit(velocity.write); velocity.swap();

    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, dye.read.attach(1));
    gl.uniform1f(u.dissipation, P.densityDissipation);
    blit(dye.write); dye.swap();

    state.ink /= 1 + P.densityDissipation * dt;
  }

  function render() {
    gl.disable(gl.BLEND);
    let u = programs.display.use();
    gl.uniform2f(u.texelSize, 1 / canvas.width, 1 / canvas.height);
    gl.uniform1i(u.uDye, dye.read.attach(0));
    gl.uniform2f(u.dyeTexel, dye.tx, dye.ty);
    gl.uniform1f(u.uFlood, state.flood);
    gl.uniform2f(u.uFloodCenter, state.floodX, state.floodY);
    gl.uniform1f(u.uTone, state.tone);
    gl.uniform1f(u.uApply, state.apply);
    gl.uniform2f(u.uApplyCenter, state.applyX, state.applyY);
    gl.uniform1f(u.uAspect, canvas.width / canvas.height);
    gl.uniform1f(u.uTime, state.time);
    gl.uniform1f(u.uGrain, P.grain);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, inkTex ? inkTex.tex : null);
    gl.uniform1i(u.uInk, 3);
    gl.uniform1f(u.uHasInk, inkTex && inkTex.ready ? 1 : 0);
    gl.uniform1f(u.uInkScroll, state.inkScroll);
    for (const k of Object.keys(C)) gl.uniform3f(u[k], ...C[k]);
    blit(null);

    // planes, over the water
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    let any = false;
    for (const pl of planes) {
      if (!pl.on || pl.develop <= 0.0005 || !pl.t.ready) continue;
      if (pl.y > ch || pl.y + pl.h < 0 || pl.x > cw || pl.x + pl.w < 0 || pl.w < 2 || pl.h < 2) continue;
      if (!any) {
        any = true;
        u = planeProg.use();
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(u.uDye, dye.read.attach(1));
        gl.uniform1i(u.uVelocity, velocity.read.attach(2));
        gl.uniform2f(u.velTexel, velocity.tx, velocity.ty);
        gl.uniform1f(u.uTime, state.time);
        for (const k of Object.keys(C)) if (u[k]) gl.uniform3f(u[k], ...C[k]);
        gl.uniform1i(u.uTex, 0);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pl.t.tex);
      const x0 = (pl.x / cw) * 2 - 1, x1 = ((pl.x + pl.w) / cw) * 2 - 1;
      const y1 = 1 - (pl.y / ch) * 2, y0 = 1 - ((pl.y + pl.h) / ch) * 2;
      gl.uniform4f(u.uRect, x0, y0, x1, y1);
      gl.uniform2f(u.uSize, pl.w, pl.h);
      gl.uniform2f(u.uOrigin, pl.ox, pl.oy);
      gl.uniform1f(u.uDevelop, pl.develop);
      gl.uniform1f(u.uFix, pl.fix);
      gl.uniform1f(u.uMode, pl.mode === 'photo' ? 1 : 0);
      gl.uniform1f(u.uSeed, pl.seed);
      gl.uniform1f(u.uRadius, pl.radius);
      gl.uniform1f(u.uCover, pl.cover);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    if (any) gl.disable(gl.BLEND);
    state.dirty = false;
    state.rendered++;
  }

  // adaptive quality: if frames run slow for a while, step the dye resolution down
  let slowFrames = 0, sampleFrames = 0;
  function adapt(ms) {
    sampleFrames++;
    if (ms > 26) slowFrames++;
    if (sampleFrames >= 90) {
      if (slowFrames > 45 && P.dyeRes > 384) {
        P.dyeRes = Math.round(P.dyeRes * 0.7);
        P.pressureIterations = Math.max(10, P.pressureIterations - 4);
        // rebuild only the dye at the lower resolution and carry the ink across, so nothing on screen vanishes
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

  function clearDye() {
    for (const t of [dye.read, dye.write, velocity.read, velocity.write]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, t.w, t.h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    queue.length = 0;
    state.ink = 0; state.travel = 0; state.shift = 0;
    state.activeUntil = 0;
    state.dirty = true;
  }

  const SETTLE = 1100;
  let last = performance.now();
  function frame() {
    if (!state.running) return false;
    const now = performance.now();
    const ms = now - last;
    last = now;
    resize();
    const active = now < state.activeUntil || queue.length > 0;
    if (active) {
      const dt = Math.min(ms / 1000, 1 / 30);
      state.time += dt;
      const left = state.activeUntil - now;
      const settle = left < SETTLE ? 1 - Math.max(0, left) / SETTLE : 0;
      step(dt, settle);
      state.stepped++;
      render();
      adapt(ms);
      // ink that has decayed or scrolled away is wiped so the solver can rest on an empty vessel
      if (state.ink < 0.012 && state.ink > 0 && !queue.length) clearDye();
      return true;
    }
    if (state.dirty) {
      // nothing is moving in the water: only redraw what changed
      if (state.shift && state.ink > 0) { step(1 / 120, 1); state.stepped++; } else state.shift = 0;
      render();
      return true;
    }
    return false;
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); state.running = false; state.lost = true; opts.onLost && opts.onLost(); });

  resize();
  if (!dye) initTargets();

  const wake = (ms) => { state.activeUntil = Math.max(state.activeUntil, performance.now() + ms); };

  const api = {
    params: P,
    state,
    planes,
    get canvas() { return canvas; },
    start() { if (state.running || state.lost) return; state.running = true; last = performance.now(); state.dirty = true; },
    stop() { state.running = false; },
    frame,
    wake,
    dirty() { state.dirty = true; },
    resize() { resize(); },
    get resting() { return performance.now() >= state.activeUntil && !queue.length; },
    // x, y in CSS pixels from the top-left of the viewport
    drop(x, y, o = {}) {
      const u = x / canvas.clientWidth, v = 1 - y / canvas.clientHeight;
      const size = o.size ?? 1;
      const amt = o.amount ?? 1.25;
      const force = (o.force ?? 1150) * size;
      // the stem the drop leaves as it enters, then the core that rolls into a vortex ring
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
      state.ink = Math.max(state.ink, amt);
      state.travel = 0;
      wake(o.life ?? 9000);
    },
    // moving the water only matters while there is ink in it to show the movement
    stir(x, y, dx, dy, o = {}) {
      if (state.ink <= 0 && !o.always) return;
      const u = x / canvas.clientWidth, v = 1 - y / canvas.clientHeight;
      const f = o.force ?? 6;
      queue.push({ x: u, y: v, v: [dx * f, -dy * f], r: o.radius ?? 0.12, d: o.dye ?? 0 });
      wake(o.life ?? 1700);
    },
    // the page scrolled: the ink goes with it
    scroll(dyPx, factor = 1) {
      state.inkScroll += dyPx / Math.max(1, canvas.clientHeight);
      state.dirty = true;
      if (state.ink <= 0) return;
      state.shift += dyPx * factor;
      state.travel += Math.abs(dyPx * factor);
      if (state.travel > canvas.clientHeight * 2.2) { clearDye(); return; }
      wake(700);
    },
    clearDye,
    loadTexture,
    addPlane(url, o = {}) {
      const pl = {
        t: loadTexture(url), mode: o.mode || 'ink',
        x: 0, y: 0, w: 0, h: 0,
        ox: o.ox ?? 0.5, oy: o.oy ?? 0.5,
        develop: 0, fix: 0, cover: 0, seed: o.seed ?? Math.random() * 10, radius: o.radius ?? 0, on: true,
      };
      planes.push(pl);
      return pl;
    },
    removePlanes() { planes.length = 0; state.dirty = true; },
    setFlood(v, x, y) {
      if (state.flood !== v) state.dirty = true;
      state.flood = v;
      if (x !== undefined) { state.floodX = x / canvas.clientWidth; state.floodY = 1 - y / canvas.clientHeight; }
    },
    setTone(v) { if (state.tone !== v) { state.tone = v; state.dirty = true; } },
    setApply(v, x, y) {
      if (state.apply !== v) state.dirty = true;
      state.apply = v;
      if (x !== undefined) { state.applyX = x / canvas.clientWidth; state.applyY = 1 - y / canvas.clientHeight; }
    },
  };
  return api;
}
