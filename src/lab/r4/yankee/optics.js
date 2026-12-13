// One drawing surface, one program, one texture for each plate. Idle lenses are
// bitmaps. The full photograph stays in the DOM, including without WebGL.
const vertex = `#version 300 es
out vec2 xy;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  xy = p * vec2(1., -1.);
  gl_Position = vec4(p,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 xy;
uniform sampler2D image;
uniform sampler2D surface;
uniform vec2 center;
uniform vec2 radius;
uniform vec2 tilt;
uniform float focus;
uniform float portrait;
out vec4 color;

vec3 readPlate(vec2 p) {
  vec4 c = texture(image, clamp(p, .001, .999));
  vec3 paper = vec3(.965,.965,.953);
  float outside = max(abs(p.x - .5), abs(p.y - .5));
  return mix(c.rgb, paper, smoothstep(.497,.50,outside) * portrait);
}
void main() {
  float r = min(length(xy),1.);
  vec2 axis = xy / max(r,.0001);
  float r2 = r*r;
  // The centre is weakly convex. The polished bevel turns back on itself,
  // reflecting a narrow strip of the other side of the glass.
  float sag = 1. - sqrt(1. - min(.999,r2));
  float bevel = smoothstep(.86,1.,r);
  float edge = smoothstep(.93,.99,r);
  float bend = .90 - .095*focus + .31*sag - .25*bevel - .36*edge;
  vec2 uv = center + radius*(xy*bend + tilt*(.08+.22*bevel));
  vec2 dispersion = radius * axis * (.0009 + .011*bevel);
  vec3 plate = vec3(readPlate(uv+dispersion).r,readPlate(uv).g,readPlate(uv-dispersion).b);
  vec4 front = texture(surface, center + radius * (xy * (1.28 - .46*edge) - .10 * tilt));
  vec3 reflection = mix(vec3(.97,.97,.95), front.rgb, front.a);
  vec3 glass = mix(plate, reflection, .58*smoothstep(.91,.975,r));

  // A directional softbox and two narrow caustics on the lens edge.
  vec2 light = normalize(vec2(-.55,-.83) + tilt*.32);
  float l = dot(axis,light);
  float rim = smoothstep(.81,.977,r);
  float shadow = .32*rim*(1.-.57*l) + .25*smoothstep(.98,.999,r);
  float glint = pow(max(0.,l),10.) + .8*pow(max(0.,-l),13.);
  float inner = 1.-smoothstep(.0,.014,abs(r-.922));
  float outer = 1.-smoothstep(.0,.019,abs(r-.976));
  float sheen = pow(max(dot(xy,light),0.),3.)*.23;
  glass *= 1.-shadow;
  glass += vec3(.93,.97,1.)*(.11*rim + .54*glint*rim + inner*(.10+.23*glint) + outer*(.28+.58*glint) + sheen);
  color=vec4(glass,1.);
}`;

export function createOptics() {
  const direct = typeof OffscreenCanvas !== 'undefined' && typeof ImageBitmapRenderingContext !== 'undefined';
  const surface = direct ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
  const gl = surface.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const textures = new Map();
  function plate(index, img) {
    gl.activeTexture(gl.TEXTURE0 + index);
    const key = img.currentSrc || img.src;
    if (textures.has(key)) {
      gl.bindTexture(gl.TEXTURE_2D, textures.get(key));
      return;
    }
    const tex = gl.createTexture();
    textures.set(key, tex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program, name);
  const center = uniform('center'), radius = uniform('radius'), tilt = uniform('tilt'), focus = uniform('focus'), portrait = uniform('portrait');
  gl.uniform1i(uniform('image'), 0);
  gl.uniform1i(uniform('surface'), 1);
  return {
    paint(canvas, size, img, front, x, y, scale, dx, dy, power) {
      if (gl.isContextLost() || !img.naturalWidth || !front.naturalWidth || !size) return;
      const s = Math.min(640, Math.round(size * Math.min(2, window.devicePixelRatio)));
      if (surface.width !== s) {
        surface.width = surface.height = s;
        gl.viewport(0, 0, s, s);
      }
      if (canvas.width !== s) canvas.width = canvas.height = s;
      plate(0, img);
      plate(1, front);
      gl.uniform2f(center, x, y);
      gl.uniform2f(radius, scale * .5, scale * .5 * img.naturalWidth / img.naturalHeight);
      gl.uniform2f(tilt, dx, dy);
      gl.uniform1f(focus, power);
      gl.uniform1f(portrait, img === front ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (direct) canvas.getContext('bitmaprenderer').transferFromImageBitmap(surface.transferToImageBitmap());
      else canvas.getContext('2d').drawImage(surface, 0, 0);
    },
    dispose() {
      textures.forEach(t => gl.deleteTexture(t));
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
