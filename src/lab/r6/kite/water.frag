precision highp float;

uniform sampler2D lettering;
uniform sampler2D slopes;
uniform sampler2D lake;
uniform mat3 photoUV;
uniform vec2 size;
uniform float elapsed;
uniform vec3 drops[4];
varying vec2 uv;

// Each sample blends four random slopes. Different wavelengths travel at
// different speeds and move obliquely to the camera.
vec3 swell(vec2 p) {
  return texture2D(slopes, p / 128.).rgb * 2. - 1.;
}

void main() {
  vec2 point = uv * size;
  float depth = uv.y;
  float t = elapsed;
  // Foreshortening compresses the far ripples against the shoreline.
  vec2 q = vec2((point.x - size.x * .5) / (14. + 38. * depth),
                log(1. + depth * 5.) * size.y * .14);
  vec3 broad = swell(q * vec2(.29,.30) + vec2(t * .18, -t * .48));
  vec3 wakes = swell(q + broad.xy * .32 + vec2(-t * .26, t * .64));
  vec3 grain = swell(q * vec2(2.8, 2.1) + vec2(t * .56, t * 1.17));
  vec2 slope = broad.xy * .78 + wakes.xy * .58 + grain.xy * .22;
  float spread = 3. + min(point.y * .15, 32.);
  vec2 offset = slope * spread * vec2(.29, 1.48);

  float glint = 0.;
  for (int i = 0; i < 4; i++) {
    float age = t - drops[i].z;
    if (age >= 0. && age < 2.8) {
      vec2 ray = (point - drops[i].xy) * vec2(1., 2.55);
      float r = length(ray);
      float crest = r - age * 165. + 3. * wakes.y;
      float envelope = (1. - smoothstep(0., 2.8, age)) * smoothstep(0., .09, age);
      float ring = (1. - smoothstep(0., 72., abs(crest))) * envelope;
      float phase = .24 * crest;
      offset += (ray / max(r, 1.)) * vec2(16., 38.) * sin(phase) * ring;
      glint += (.5 + .5 * cos(phase)) * ring * .26;
    }
  }

  vec2 samplePoint = (point + offset) / size;
  vec2 refraction = offset * vec2(.18, .08) * smoothstep(0., .16, depth);
  vec2 lakePoint = (photoUV * vec3(point + refraction, 1.)).xy;
  vec3 water = texture2D(lake, lakePoint).rgb;
  // A reflected stroke breaks apart on the short waves in the foreground.
  float stroke = texture2D(lettering, samplePoint).a;
  float light = clamp(.79 + .23 * wakes.z + .25 * grain.y, .25, 1.);
  float strength = mix(.88, 0., smoothstep(0., .69, depth));
  float opacity = stroke * strength * light + glint;
  vec3 reflection = mix(water, vec3(.958, .989, 1.), min(1., opacity));
  gl_FragColor = vec4(reflection, smoothstep(0., .035, depth));
}
