// v3: the lake under the name. A photograph of water, the name's reflection in it, and ripples where you touch.
// Plain WebGL1, one quad. The loop runs only while the water is on screen and the tab is visible.

type Ripple = { x: number; y: number; t: number; a: number };

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D uImg;
uniform sampler2D uText;
uniform vec2 uRes;      // band size in device px
uniform vec4 uCover;    // img uv = uv * uCover.xy + uCover.zw
uniform vec2 uTextSize; // reflection texture size in device px
uniform float uTime;
uniform float uDpr;
uniform vec4 uRip[6];   // x, y (device px from band top-left), age (s), amplitude
void main() {
  vec2 px = vec2(v.x, 1.0 - v.y) * uRes;          // y grows downward from the waterline
  float d = px.y / uDpr;                            // css px below the waterline
  // ripples: rings seen at a low angle, so squashed vertically
  vec2 disp = vec2(0.0);
  float shine = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.0) continue;
    vec2 q = (px - r.xy) / uDpr;
    q.y /= 0.42;
    float dist = length(q);
    float front = r.z * 150.0;
    float env = exp(-abs(dist - front) / 42.0) * exp(-r.z * 1.15) * r.w;
    float w = sin(dist * 0.16 - r.z * 10.0) * env;
    vec2 dir = dist > 0.001 ? q / dist : vec2(0.0);
    disp += dir * w * 7.0;
    shine += w;
  }
  // a slow ambient sway, stronger nearer the viewer
  float near = 0.35 + 0.65 * (d / max(uRes.y / uDpr, 1.0));
  float sway = sin(d * 0.11 - uTime * 1.3) * 1.6 + sin(d * 0.27 + uTime * 2.1 + px.x * 0.004) * 0.9;
  vec2 photoOff = vec2(sway * 0.35 * near, 0.0) + disp * 0.9;
  vec2 uv = (px + photoOff * uDpr) / uRes;
  vec2 iuv = uv * uCover.xy + uCover.zw;
  vec3 col = texture2D(uImg, vec2(1.0 - iuv.x, iuv.y)).rgb;   // mirrored, so the sun's path sits right of the name
  // the reflection: the name mirrored about the waterline, broken into bands by the surface
  float band = sin(d * 0.42 - uTime * 1.9 + sin(px.x * 0.006 + uTime * 0.4) * 1.5);
  float wob = (sway * (1.0 + d * 0.03) + band * (0.6 + d * 0.035)) * uDpr;
  vec2 tp = vec2(px.x + wob + disp.x * 1.6 * uDpr, px.y * 0.94 + disp.y * 1.2 * uDpr);
  float m = 0.0;
  if (tp.y >= 0.0 && tp.y < uTextSize.y) {
    vec2 s = 1.0 / uTextSize;
    m = texture2D(uText, tp * s).a * 0.5
      + texture2D(uText, (tp + vec2(2.0 * uDpr, 0.0)) * s).a * 0.25
      + texture2D(uText, (tp - vec2(2.0 * uDpr, 0.0)) * s).a * 0.25;
  }
  float fade = 1.0 - smoothstep(0.0, uTextSize.y / uDpr, d) * 0.6;
  float gaps = 0.62 + 0.38 * smoothstep(-0.6, 0.9, band);
  float k = m * fade * gaps;
  float glint = smoothstep(0.72, 0.95, dot(col, vec3(0.333)));   // the sun's glitter stays on top
  col = mix(col, col * 0.42 + vec3(0.02, 0.05, 0.08), k * 0.72 * (1.0 - glint * 0.8));
  col += shine * 0.07;
  gl_FragColor = vec4(col, 1.0);
}`;

export function startWater(opts: {
  band: HTMLElement;
  canvas: HTMLCanvasElement;
  img: HTMLImageElement;
  name: HTMLElement;
  onFirstRipple?: () => void;
}) {
  const { band, canvas, img, name, onFirstRipple } = opts;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return;

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = {
    img: U('uImg'), text: U('uText'), res: U('uRes'), cover: U('uCover'), textSize: U('uTextSize'),
    time: U('uTime'), dpr: U('uDpr'), rip: U('uRip'),
  };

  const tex = (unit: number) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const imgTex = tex(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  const textTex = tex(1);
  gl.uniform1i(u.img, 0);
  gl.uniform1i(u.text, 1);

  const textCanvas = document.createElement('canvas');
  const ripples: Ripple[] = [];
  let dpr = 1, W = 0, H = 0, raf = 0, visible = true, t0 = performance.now(), first = true;

  // Draw the name, mirrored about the waterline, into a texture. Positions come from the live DOM.
  const drawText = () => {
    const bandRect = band.getBoundingClientRect();
    const words = [...name.querySelectorAll<HTMLElement>('[data-word]')];
    const cs = getComputedStyle(name);
    const fs = parseFloat(cs.fontSize);
    const reach = Math.ceil(bandRect.top - Math.min(...words.map((w) => w.getBoundingClientRect().top)) + fs * 0.2);
    const th = Math.min(Math.max(reach, 1), Math.ceil(bandRect.height));
    textCanvas.width = Math.max(1, Math.round(W));
    textCanvas.height = Math.max(1, Math.round(th * dpr));
    const c = textCanvas.getContext('2d')!;
    c.clearRect(0, 0, textCanvas.width, textCanvas.height);
    c.setTransform(dpr, 0, 0, -dpr, 0, 0);
    c.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    if ('letterSpacing' in c) (c as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#000';
    for (const w of words) {
      const bl = w.querySelector('[data-bl]')!.getBoundingClientRect().top;
      const x = w.getBoundingClientRect().left - bandRect.left;
      // page y -> distance below the waterline: d = bandTop - y. With the flip, draw at y = -(bandTop - bl).
      c.fillText(w.dataset.word!, x, -(bandRect.top - bl));
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    gl.uniform2f(u.textSize, textCanvas.width, textCanvas.height);
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const r = band.getBoundingClientRect();
    W = Math.round(r.width * dpr);
    H = Math.round(r.height * dpr);
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(u.res, W, H);
    gl.uniform1f(u.dpr, dpr);
    // object-fit: cover, top aligned; slide sideways so the glitter column (u 0.72 once mirrored) sits near 84% of the width
    const ia = img.naturalWidth / img.naturalHeight, ba = r.width / r.height;
    let sx = 1, sy = 1, ox = 0;
    const oy = 0;
    if (ba > ia) sy = ia / ba;
    else { sx = ba / ia; ox = Math.min(Math.max(0.72 - 0.84 * sx, 0), 1 - sx); }
    gl.uniform4f(u.cover, sx, sy, ox, oy);
    drawText();
    draw(performance.now());
  };

  const draw = (now: number) => {
    const t = (now - t0) / 1000;
    gl.uniform1f(u.time, still ? 0 : t);
    const arr = new Float32Array(24);
    for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t > 4) ripples.splice(i, 1);
    ripples.slice(-6).forEach((r, i) => arr.set([r.x, r.y, t - r.t, r.a], i * 4));
    gl.uniform4fv(u.rip, arr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const loop = (now: number) => {
    draw(now);
    raf = visible && !still ? requestAnimationFrame(loop) : 0;
  };
  const play = () => { if (!raf && visible && !still) raf = requestAnimationFrame(loop); };

  let lastMove = 0;
  const add = (clientX: number, clientY: number, a: number) => {
    const r = band.getBoundingClientRect();
    const x = clientX - r.left, y = clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return;
    if (first) { first = false; onFirstRipple?.(); }
    if (still) return;
    ripples.push({ x: x * dpr, y: y * dpr, t: (performance.now() - t0) / 1000, a });
    play();
  };
  band.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if ((e.target as HTMLElement) !== band) return;
    e.preventDefault();
    const r = band.getBoundingClientRect();
    add(r.left + r.width * (0.3 + Math.random() * 0.4), r.top + r.height * (0.35 + Math.random() * 0.3), 1);
  });
  band.addEventListener('pointerdown', (e) => add(e.clientX, e.clientY, 1));
  band.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - lastMove < 140) return;
    lastMove = now;
    add(e.clientX, e.clientY, 0.45);
  }, { passive: true });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) play(); else { cancelAnimationFrame(raf); raf = 0; }
  }).observe(band);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else play();
  });
  let rt = 0;
  new ResizeObserver(() => { clearTimeout(rt); rt = window.setTimeout(resize, 60); }).observe(band);

  resize();
  canvas.classList.add('is-live');
  play();
}
