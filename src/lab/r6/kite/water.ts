import fragment from './water.frag?raw';
import { canvasWater } from './canvas-water';

const vertex = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = vec2(.5 + position.x * .5, .5 - position.y * .5);
    gl_Position = vec4(position, 0., 1.);
  }
`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const part = gl.createShader(type);
  if (!part) return;
  gl.shaderSource(part, source);
  gl.compileShader(part);
  if (gl.getShaderParameter(part, gl.COMPILE_STATUS)) return part;
  gl.deleteShader(part);
}

function renderer(gl: WebGLRenderingContext, photo: HTMLImageElement) {
  const program = gl.createProgram();
  const vert = shader(gl, gl.VERTEX_SHADER, vertex);
  const frag = shader(gl, gl.FRAGMENT_SHADER, fragment);
  if (!program || !vert || !frag) return;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'position');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const texture = (slot: number, name: string, wrap: number) => {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.uniform1i(gl.getUniformLocation(program, name), slot);
  };
  texture(2, 'lake', gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  const photoUV = gl.getUniformLocation(program, 'photoUV');
  texture(1, 'slopes', gl.REPEAT);
  const noise = new Uint8Array(128 * 128 * 4);
  crypto.getRandomValues(noise);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise);
  texture(0, 'lettering', gl.CLAMP_TO_EDGE);
  const size = gl.getUniformLocation(program, 'size');
  const elapsed = gl.getUniformLocation(program, 'elapsed');
  const drops = gl.getUniformLocation(program, 'drops[0]');
  return {
    setLettering(source: HTMLCanvasElement, bounds: DOMRect) {
      gl.viewport(0, 0, source.width, source.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform2f(size, bounds.width, bounds.height);
      gl.uniformMatrix3fv(photoUV, false, photoCoordinates(photo, bounds));
    },
    draw(seconds: number, points: Float32Array) {
      gl.uniform1f(elapsed, seconds);
      gl.uniform3fv(drops, points);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// Map canvas pixels back to the same part of the lake as the CSS cover image.
// The shoreline stays put when the phone rotates or its browser bars retract.
function photoCoordinates(photo: HTMLImageElement, surface: DOMRect) {
  const frame = photo.getBoundingClientRect();
  const css = getComputedStyle(photo);
  const [x, y] = css.objectPosition.split(' ').map((p) => parseFloat(p) / 100);
  const width = parseFloat(css.width);
  const height = parseFloat(css.height);
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
  const w = scale * photo.naturalWidth;
  const h = scale * photo.naturalHeight;
  const inverse = new DOMMatrix(css.transform).inverse();
  const start = inverse.transformPoint(new DOMPoint(
    surface.left - frame.left - frame.width / 2,
    surface.top - frame.top - frame.height / 2,
  ));
  return new Float32Array([
    inverse.a / w, inverse.b / h, 0,
    inverse.c / w, inverse.d / h, 0,
    (start.x + width / 2 - (width - w) * x) / w,
    (start.y + height / 2 - (height - h) * y) / h, 1,
  ]);
}

export async function initLake(lake: HTMLElement) {
  const heading = lake.querySelector<HTMLElement>('[data-name]')!;
  const surface = lake.querySelector<HTMLButtonElement>('[data-water]')!;
  const control = lake.querySelector<HTMLButtonElement>('[data-motion]')!;
  const photo = lake.querySelector<HTMLImageElement>('.photo')!;
  let canvas = surface.querySelector('canvas')!;
  const source = document.createElement('canvas');
  const ink = source.getContext('2d');
  if (!ink) return;
  try {
    await Promise.all([document.fonts.ready, photo.decode()]);
  } catch {
    return;
  }
  const gl = canvas.getContext('webgl', {
    alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: 'low-power',
  });
  function fallback() {
    const spare = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(spare);
    canvas = spare;
    return canvasWater(canvas);
  }
  const initial = (gl && !gl.isContextLost() && renderer(gl, photo)) || fallback();
  if (!initial) return;
  let water = initial;

  // The markup always contains the real, selectable name and a still fallback.
  // Only letters enter the mask. Nothing on the shore moves with the water.
  const points = new Float32Array(12).fill(-10);
  let seconds = 0;
  const layout = () => {
    const bounds = surface.getBoundingClientRect();
    const { width, height } = bounds;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(820000 / (width * height)));
    source.width = canvas.width = Math.round(width * ratio);
    source.height = canvas.height = Math.round(height * ratio);
    ink.setTransform(source.width / width, 0, 0, -source.height / height, 0, 0);
    const style = getComputedStyle(heading);
    ink.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ink.fillStyle = '#fff';
    const metrics = ink.measureText('Dawood');
    const baseline = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    // Use the laid-out glyph positions so tracking and the mobile line break
    // carry through even on browsers without canvas letter-spacing support.
    const range = document.createRange();
    for (const word of heading.children) {
      const node = word.firstChild!;
      for (let i = 0; i < node.textContent!.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const glyph = range.getBoundingClientRect();
        ink.fillText(node.textContent![i], glyph.left - bounds.left,
          glyph.top + glyph.height / 2 + baseline - bounds.top);
      }
    }
    water.setLettering(source, bounds);
    water.draw(seconds, points);
    lake.classList.add('enhanced');
  };

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches;
  let visible = false;
  let frame = 0;
  let last = 0;
  const animate = (now: number) => {
    frame = requestAnimationFrame(animate);
    if (now - last < 32) return;
    seconds += Math.min(now - last, 80) / 1000;
    last = now;
    water.draw(seconds, points);
  };
  function resume() {
    cancelAnimationFrame(frame);
    if (!paused && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  function setPaused(value: boolean) {
    paused = value;
    surface.disabled = value;
    control.classList.toggle('paused', value);
    control.title = value ? 'Play the water' : 'Pause the water';
    control.setAttribute('aria-label', control.title);
    resume();
  }
  control.addEventListener('click', () => setPaused(!paused));
  reduce.addEventListener('change', () => setPaused(reduce.matches));
  document.addEventListener('visibilitychange', resume);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  observer.observe(surface);
  const resize = new ResizeObserver(layout);
  resize.observe(surface);
  resize.observe(heading);
  canvas.addEventListener('webglcontextlost', () => {
    const next = fallback();
    if (next) {
      water = next;
      layout();
      return;
    }
    setPaused(true);
    control.hidden = true;
    lake.classList.remove('enhanced');
    observer.disconnect();
    resize.disconnect();
  });

  let cursor = 0;
  let recent = -1;
  function ripple(x: number, y: number) {
    if (paused) return;
    points.set([x, y, seconds], cursor);
    cursor = (cursor + 3) % points.length;
    recent = seconds;
  }
  surface.addEventListener('pointerdown', (event) => {
    const box = surface.getBoundingClientRect();
    ripple(event.clientX - box.left, event.clientY - box.top);
  });
  surface.addEventListener('pointermove', (event) => {
    if (!event.buttons || seconds - recent < .16) return;
    const box = surface.getBoundingClientRect();
    ripple(event.clientX - box.left, event.clientY - box.top);
  });
  surface.addEventListener('click', (event) => {
    if (!event.detail) ripple(surface.clientWidth / 2, surface.clientHeight * .33);
  });
  setPaused(paused);
  control.hidden = false;
}
