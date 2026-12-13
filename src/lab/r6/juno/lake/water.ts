// The name's reflection in the lake. The water is his own video; this draws only the reflection of the
// letters on top of it, and the rings a touch leaves. It never draws or touches the portrait.

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uUnit;
uniform float uReach;
uniform vec4 uRip[6];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 px = vUv * uRes;
  float d = px.y;
  float u = uUnit;
  float t = uTime;
  float far = clamp(d / uReach, 0.0, 1.0);

  // rings from a touch: they spread and fade, flattened by the low angle of view
  vec2 push = vec2(0.0);
  float ring = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 r = uRip[i];
    float age = t - r.z;
    if (r.w > 0.0 && age > 0.0 && age < 5.0) {
      vec2 rel = (px - r.xy) * vec2(1.0, 2.6);
      float dist = length(rel);
      float w = (dist - age * 120.0 * u) / (13.0 * u);
      float env = exp(-w * w * 0.22) * exp(-age * 0.95) * r.w;
      float s = sin(w * 1.9) * env;
      push += normalize(rel + 0.0001) * s * 10.0 * u;
      ring += s;
    }
  }

  // the surface: slow swells bend the letters, smaller wavelets fray them further out
  float n1 = noise(vec2(px.x / (150.0 * u), d / (15.0 * u) - t * 0.8));
  float n2 = noise(vec2(px.x / (60.0 * u) + 5.3, d / (6.0 * u) + t * 1.3));
  float n3 = noise(vec2(px.x / (22.0 * u) + 1.7, d / (2.6 * u) - t * 2.1));
  float amp = (2.0 + 30.0 * far) * u;
  vec2 off = vec2((n1 - 0.5) * amp * 1.3 + (n2 - 0.5) * amp * 0.6 + (n3 - 0.5) * amp * 0.2 * far, (n1 - 0.5) * amp * 0.35) + push;

  // a few taps along the swell soften the edges, wider with distance
  float blur = (0.7 + 4.5 * far) * u;
  float a = 0.0;
  for (int k = -2; k <= 2; k++) {
    a += texture2D(uTex, (px + off + vec2(float(k) * blur, 0.0)) / uRes).a;
  }
  a *= 0.2;

  // drop-outs: streaks where the water shows sky instead of the letters
  float gaps = noise(vec2(px.x / (200.0 * u) + 2.0, d / (5.0 * u) + t * 1.8));
  a *= smoothstep(0.02 + 0.5 * far, 0.44 + 0.5 * far, gaps + 0.34 * (1.0 - far));
  a *= 0.72 * (1.0 - pow(far, 1.6));

  float light = max(ring, 0.0) * 0.3;
  float dark = clamp(a + max(-ring, 0.0) * 0.24, 0.0, 1.0);
  vec3 deep = vec3(0.035, 0.105, 0.185);
  gl_FragColor = vec4(deep * dark + vec3(light), dark + light);
}`;

type Opts = { water: HTMLElement; canvas: HTMLCanvasElement; name: HTMLElement; video: HTMLVideoElement | null };

export function startWater({ water, canvas, name, video }: Opts) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = U('uRes'), uTime = U('uTime'), uUnit = U('uUnit'), uReach = U('uReach'), uRip = U('uRip[0]');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const sheet = document.createElement('canvas');
  const ink = sheet.getContext('2d')!;
  const rip = new Float32Array(24);
  let ripAt = 0;
  let scale = 1;
  let ready = false;

  // Draw the letters upside down under the waterline, each at the exact x the browser set it at.
  const layout = () => {
    const box = water.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    scale = Math.min(window.devicePixelRatio || 1, box.width < 600 ? 2 : 1.5);
    const w = Math.round(box.width * scale), h = Math.round(box.height * scale);
    canvas.width = sheet.width = w;
    canvas.height = sheet.height = h;
    gl.viewport(0, 0, w, h);

    const cs = getComputedStyle(name);
    const size = parseFloat(cs.fontSize);
    ink.clearRect(0, 0, w, h);
    ink.fillStyle = '#000';
    ink.textBaseline = 'alphabetic';
    ink.textAlign = 'left';
    ink.font = `${cs.fontWeight} ${size * scale}px ${cs.fontFamily}`;
    ink.setTransform(1, 0, 0, -1, 0, 0);

    let reach = 0;
    const range = document.createRange();
    const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      for (let i = 0; i < text.length; i++) {
        if (!text[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        // an inline box is the font's ascent plus descent tall; Audiowide's baseline sits 77.65% down it
        const baseline = r.top + r.height * 0.7765;
        const above = Math.max(0, box.top - baseline);
        ink.fillText(text[i], (r.left - box.left) * scale, -above * scale);
        reach = Math.max(reach, above + size * 0.78);
      }
    }
    ink.setTransform(1, 0, 0, 1, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uUnit, (size / 120) * scale);
    gl.uniform1f(uReach, Math.min(h, reach * 1.22 * scale));
    ready = true;
    water.classList.add('is-live');
  };

  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000 + 20;
  const draw = () => {
    if (!ready) return;
    gl.uniform1f(uTime, reduced ? 20 : now());
    gl.uniform4fv(uRip, rip);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let raf = 0;
  let visible = true;
  const loop = () => {
    draw();
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    const on = visible && !document.hidden;
    if (reduced) {
      draw();
      return;
    }
    if (on) {
      loop();
      video?.play().catch(() => {});
    } else {
      video?.pause();
    }
  };

  const drop = (e: PointerEvent, strength: number) => {
    const box = water.getBoundingClientRect();
    const i = ripAt++ % 6;
    rip[i * 4] = (e.clientX - box.left) * scale;
    rip[i * 4 + 1] = (e.clientY - box.top) * scale;
    rip[i * 4 + 2] = now();
    rip[i * 4 + 3] = strength;
  };
  if (!reduced) {
    water.addEventListener('pointerdown', (e) => drop(e, 1));
    let last = 0;
    water.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const t = performance.now();
      if (t - last < 260) return;
      last = t;
      drop(e, 0.3);
    });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(water);
  document.addEventListener('visibilitychange', run);

  let pending = 0;
  const relayout = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      layout();
      if (reduced) draw();
    });
  };
  new ResizeObserver(relayout).observe(water);
  new ResizeObserver(relayout).observe(name);
  document.fonts.ready.then(relayout);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    water.classList.remove('is-live');
  });

  layout();
  run();
}
