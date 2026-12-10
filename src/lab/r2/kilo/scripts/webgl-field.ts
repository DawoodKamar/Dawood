import * as THREE from 'three';

export interface FieldController {
  setIgnition: (value: number) => void;
  setMorph: (value: number) => void;
  setExit: (value: number) => void;
  setVelocity: (value: number) => void;
  setCharge: (value: number) => void;
  triggerShockwave: () => void;
  destroy: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIgnition;
  uniform float uMorph;
  uniform float uExit;
  uniform float uVelocity;
  uniform float uPixelRatio;
  uniform float uIsMobile;
  uniform float uCharge;
  uniform float uShockwave;
  uniform vec2 uPointer;
  uniform float uPointerActive;

  attribute vec3 aPosScatter;
  attribute vec3 aPosChem;
  attribute vec3 aPosMech;
  attribute vec3 aPosGate;
  attribute float aLum;
  attribute float aRim;
  attribute float aRand;
  attribute vec3 aStageAccent;

  varying float vLum;
  varying float vRim;
  varying float vAccent;
  varying float vDisplace;
  varying float vShock;
  varying float vMorph;
  varying float vExit;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  vec3 rotateY(vec3 p, float a) {
    p.xz = rot2(a) * p.xz;
    return p;
  }

  vec3 rotateX(vec3 p, float a) {
    p.yz = rot2(a) * p.yz;
    return p;
  }

  vec3 rotateZ(vec3 p, float a) {
    p.xy = rot2(a) * p.xy;
    return p;
  }

  void main() {
    // 1. Portrait state with subtle ignition stagger per particle
    float delay = aRand * 0.32;
    float localIgn = smoothstep(delay, min(1.0, delay + 0.68), uIgnition);
    // Ease out cubic
    float ignEase = 1.0 - pow(1.0 - localIgn, 3.0);

    vec3 pPortrait = mix(aPosScatter, position, ignEase);

    // Subtle breathing on portrait relief
    float breath = sin(uTime * 1.15 + aRand * 6.2831 + position.y * 2.0) * 0.016;
    pPortrait.z += breath * ignEase;

    // 2. Chemistry lattice (rotating crystalline benzene & containment structure)
    vec3 pChem = aPosChem;
    pChem = rotateY(pChem, uTime * 0.32);
    pChem = rotateX(pChem, sin(uTime * 0.45) * 0.22 + 0.24);
    pChem += vec3(0.0, sin(uTime * 1.4 + aRand * 6.28) * 0.022, 0.0);

    // 3. Mechanic diesel flywheel & hex nut with orange torque stripe
    vec3 pMech = aPosMech;
    float torqueTurn = uTime * 0.55 + sin(uTime * 0.9) * 0.12;
    pMech = rotateZ(pMech, -torqueTurn);
    pMech = rotateY(pMech, 0.42 + sin(uTime * 0.5) * 0.16);
    pMech = rotateX(pMech, -0.22);

    // 4. Six-stage architecture & 4 release gates pipeline
    vec3 pGate = aPosGate;
    // Particles along the central flow channels pulse steadily left-to-right
    if (aStageAccent.z > 0.5 && aRand > 0.45) {
      float flow = fract(aRand * 3.17 + uTime * 0.26);
      pGate.x = mix(-1.25, 1.25, flow);
      pGate.y += sin(flow * 18.0 + uTime * 2.0) * 0.025;
    }
    pGate = rotateY(pGate, -0.46 + sin(uTime * 0.38) * 0.08);
    pGate = rotateX(pGate, 0.16);

    // Blend continuously across morph stages 0 -> 1 -> 2 -> 3
    float t01 = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
    float t12 = smoothstep(0.0, 1.0, clamp(uMorph - 1.0, 0.0, 1.0));
    float t23 = smoothstep(0.0, 1.0, clamp(uMorph - 2.0, 0.0, 1.0));

    float stageAccent = mix(0.0, aStageAccent.x, t01);
    stageAccent = mix(stageAccent, aStageAccent.y, t12);
    stageAccent = mix(stageAccent, aStageAccent.z, t23);

    // Add transient swirl turbulence at mid-transitions between shapes
    float midSwirl =
      sin(t01 * 3.14159) +
      sin(t12 * 3.14159) +
      sin(t23 * 3.14159);

    vec3 stagePos = mix(pPortrait, pChem, t01);
    stagePos = mix(stagePos, pMech, t12);
    stagePos = mix(stagePos, pGate, t23);

    // Position offset in camera space so Dawood's smiling face sits cleanly right of hero type
    vec3 offsetDesktop = mix(vec3(1.56, -0.14, 0.0), vec3(1.26, 0.0, 0.0), t01);
    vec3 offsetMobile = mix(vec3(0.02, 0.72, -0.35), vec3(0.0, 0.62, -0.55), t01);
    vec3 worldOffset = mix(offsetDesktop, offsetMobile, uIsMobile);

    // Apply subtle swirl curl during transitions
    float swirlAngle = midSwirl * (0.55 + aRand * 0.65);
    stagePos.xz = rot2(swirlAngle * 0.35) * stagePos.xz;
    stagePos.y += sin(aRand * 12.0 + uTime * 2.0) * midSwirl * 0.12;

    // Gentle 3D parallax driven by pointer
    stagePos = rotateY(stagePos, uPointer.x * 0.14 * uPointerActive);
    stagePos = rotateX(stagePos, -uPointer.y * 0.10 * uPointerActive);

    vec3 pos = stagePos + worldOffset;

    // Exit dispersion into deep ambient field once below the Load Chamber
    vec3 ambientDust = vec3(
      (fract(aRand * 17.3) - 0.5) * 7.2,
      (fract(aRand * 31.7) - 0.5) * 4.4,
      -1.8 - fract(aRand * 7.1) * 2.0
    );
    ambientDust.y += sin(uTime * 0.35 + aRand * 6.28) * 0.12;
    float exitEase = smoothstep(0.0, 1.0, uExit);
    pos = mix(pos, ambientDust, exitEase);

    // Charge vibration when visitor holds Human Sign-Off button
    if (uCharge > 0.001) {
      float jitter = uCharge * 0.045;
      pos += vec3(
        sin(uTime * 48.0 + aRand * 90.0),
        cos(uTime * 43.0 + aRand * 70.0),
        sin(uTime * 37.0 + aRand * 50.0)
      ) * jitter;
    }

    // Shockwave ring explosion when Gate 04 locks APPLIED
    float shockBand = 0.0;
    if (uShockwave > 0.001 && uShockwave < 0.999) {
      float distCenter = length(pos.xy - worldOffset.xy);
      float radius = uShockwave * 4.6;
      shockBand = exp(-pow((distCenter - radius) * 3.8, 2.0)) * (1.0 - uShockwave);
      vec2 radialDir = normalize((pos.xy - worldOffset.xy) + vec2(0.0001));
      pos.xy += radialDir * shockBand * 0.42;
      pos.z += shockBand * 0.55;
    }

    // Interactive magnetic cursor repulsion & curl in screen-aligned world coordinates
    vec2 pointerWorld = uPointer * vec2(mix(3.2, 1.2, uIsMobile), 2.0);
    vec2 diff = pos.xy - pointerWorld;
    float dist = length(diff);
    float radius = mix(0.72, 0.52, uIsMobile);
    float force = smoothstep(radius, 0.0, dist) * uPointerActive * (1.0 - exitEase * 0.7);
    vec2 dir = normalize(diff + vec2(0.0001));
    vec2 tangent = vec2(-dir.y, dir.x);
    pos.xy += (dir * 0.24 + tangent * 0.14) * force;
    pos.z += force * 0.36;

    // Scroll velocity stretch
    float velClamp = clamp(uVelocity * 0.012, -0.35, 0.35);
    pos.y += velClamp * (0.25 + aRand * 0.55);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Adaptive point sizing for razor-sharp portrait fidelity
    float baseSize = mix(4.95, 3.65, uIsMobile);
    float portraitBoost = mix(1.0, 0.86, t01);
    float lumSize = mix(0.68, 1.38, aLum);
    float morphSize = mix(lumSize, 0.94 + stageAccent * 0.56, t01);
    float exitScale = mix(1.0, 0.52, exitEase);

    float pointSize = baseSize * portraitBoost * morphSize * exitScale * (1.0 + force * 0.55 + shockBand * 0.95);
    gl_PointSize = clamp(pointSize * uPixelRatio * (4.6 / max(1.2, -mvPosition.z)), 1.4, 20.0);

    vLum = aLum;
    vRim = aRim;
    vAccent = stageAccent;
    vDisplace = clamp(force + abs(velClamp) * 0.6 + uCharge * 0.45, 0.0, 1.0);
    vShock = shockBand;
    vMorph = uMorph;
    vExit = exitEase;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vLum;
  varying float vRim;
  varying float vAccent;
  varying float vDisplace;
  varying float vShock;
  varying float vMorph;
  varying float vExit;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    // Crisp circular dot with tactile soft edge
    float core = smoothstep(0.5, 0.12, r);

    // Palette tokens: dark charcoal -> warm machined bone -> international safety orange
    vec3 colShadow = vec3(0.24, 0.26, 0.30);
    vec3 colBone = vec3(0.945, 0.929, 0.894);   // #F1EDE4
    vec3 colOrange = vec3(1.0, 0.271, 0.094);   // #FF4518

    // Portrait shading: sculptural warm bone highlights with vivid #FF4518 rim light from sculpture
    float shapedLum = smoothstep(0.08, 0.94, vLum);
    vec3 portraitCol = mix(colShadow, colBone, shapedLum);

    // Sculptural orange rim highlight preserving the raking left-profile glow + cursor turbulence
    float rimGlow = vRim * (0.62 + vDisplace * 0.55);
    portraitCol = mix(portraitCol, colOrange, clamp(rimGlow * 0.92 + vDisplace * 0.45, 0.0, 0.96));

    // Geometric stages shading: steel bone + vivid orange torque/gate accents
    vec3 stageCol = mix(vec3(0.45, 0.48, 0.54), colBone, 0.55 + shapedLum * 0.45);
    stageCol = mix(stageCol, colOrange, clamp(vAccent * 0.98 + vDisplace * 0.45, 0.0, 1.0));

    float morphBlend = smoothstep(0.05, 0.72, vMorph);
    vec3 finalCol = mix(portraitCol, stageCol, morphBlend);

    // Shockwave flares orange brightly
    finalCol = mix(finalCol, colOrange, clamp(vShock * 1.15, 0.0, 1.0));

    // Alpha control: refined overlay synergy over the sculptural portrait & chamber specimen plates
    float portraitAlpha = mix(0.32, 0.92, shapedLum);
    float stageAlpha = mix(0.28, 0.76, 0.42 + vAccent * 0.58);
    float alpha = mix(portraitAlpha, stageAlpha, morphBlend);
    alpha = mix(alpha, 0.20, vExit);
    alpha = clamp(alpha + vShock * 0.72, 0.0, 1.0);

    gl_FragColor = vec4(finalCol, core * alpha);
  }
`;

const HERO_PLANE_VERT = /* glsl */ `
  uniform float uIsMobile;
  uniform vec2 uPointer;
  uniform float uPointerActive;

  varying vec2 vUv;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vUv = uv;
    vec3 p = position;
    p.xz = rot2(uPointer.x * 0.14 * uPointerActive) * p.xz;
    p.yz = rot2(-uPointer.y * 0.10 * uPointerActive) * p.yz;
    vec3 offsetDesktop = vec3(1.56, -0.14, -0.12);
    vec3 offsetMobile = vec3(0.02, 0.72, -0.47);
    p += mix(offsetDesktop, offsetMobile, uIsMobile);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const HERO_PLANE_FRAG = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uIgnition;
  uniform float uMorph;
  uniform float uExit;

  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    // Feather edges smoothly into #090A0C obsidian void
    vec2 centered = (vUv - vec2(0.5, 0.52)) * vec2(2.1, 2.05);
    float radialMask = smoothstep(1.02, 0.44, length(centered));
    float bottomFade = smoothstep(0.03, 0.18, vUv.y);
    float ignAlpha = smoothstep(0.72, 1.0, uIgnition);
    float morphFade = 1.0 - smoothstep(0.02, 0.24, uMorph);
    float exitFade = 1.0 - smoothstep(0.0, 0.2, uExit);

    // Treat near-black background as transparent
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    float subjectMask = smoothstep(0.045, 0.14, lum);

    float alpha = radialMask * bottomFade * ignAlpha * morphFade * exitFade * subjectMask * 0.78;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(tex.rgb * 1.04, alpha);
  }
`;

function buildChemistryTarget(count: number): { positions: Float32Array; accents: Float32Array } {
  const positions = new Float32Array(count * 3);
  const accents = new Float32Array(count);

  // Double-layer hexagonal benzene + outer orbital containment rings + vertical crystal bonds
  const hexRadiusOuter = 1.24;
  const hexRadiusInner = 0.68;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const band = i / count;

    if (band < 0.34) {
      // Main double hexagonal ring (6 crisp edges)
      const edgeIdx = Math.floor(Math.random() * 6);
      const t = Math.random();
      const a0 = (edgeIdx * Math.PI) / 3;
      const a1 = ((edgeIdx + 1) * Math.PI) / 3;
      const r = Math.random() > 0.38 ? hexRadiusOuter : hexRadiusInner;
      const zLayer = Math.random() > 0.5 ? 0.24 : -0.24;
      const jitter = (Math.random() - 0.5) * 0.055;
      positions[i3] = (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * r + jitter;
      positions[i3 + 1] = (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * r + jitter;
      positions[i3 + 2] = zLayer + (Math.random() - 0.5) * 0.06;
      accents[i] = edgeIdx === 0 || edgeIdx === 3 ? 0.85 : 0.0;
    } else if (band < 0.56) {
      // 6 glowing atomic nodes + vertical bridge pillars
      const node = i % 6;
      const a = (node * Math.PI) / 3;
      const r = Math.random() > 0.35 ? hexRadiusOuter : hexRadiusInner;
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const rad = 0.13 * Math.cbrt(Math.random());
      const zOff = Math.random() > 0.5 ? 0.24 : -0.24;
      positions[i3] = Math.cos(a) * r + rad * Math.sin(v) * Math.cos(u);
      positions[i3 + 1] = Math.sin(a) * r + rad * Math.sin(v) * Math.sin(u);
      positions[i3 + 2] = zOff + rad * Math.cos(v);
      accents[i] = 1.0;
    } else if (band < 0.74) {
      // Radial spokes connecting inner to outer lattice
      const node = i % 6;
      const a = (node * Math.PI) / 3;
      const t = Math.random();
      const r = hexRadiusInner + (hexRadiusOuter - hexRadiusInner) * t;
      positions[i3] = Math.cos(a) * r + (Math.random() - 0.5) * 0.03;
      positions[i3 + 1] = Math.sin(a) * r + (Math.random() - 0.5) * 0.03;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.48;
      accents[i] = 0.0;
    } else {
      // Outer circular emissions containment field ring
      const angle = Math.random() * Math.PI * 2;
      const r = 1.56 + (Math.random() - 0.5) * 0.08;
      const tilt = (Math.random() - 0.5) * 0.18;
      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = Math.sin(angle) * r;
      positions[i3 + 2] = Math.sin(angle * 3.0) * 0.18 + tilt;
      accents[i] = Math.abs(Math.sin(angle * 3.0)) > 0.94 ? 0.9 : 0.0;
    }
  }

  return { positions, accents };
}

function buildMechanicTarget(count: number): { positions: Float32Array; accents: Float32Array } {
  const positions = new Float32Array(count * 3);
  const accents = new Float32Array(count);

  // Heavy chamfered hex nut + outer diesel flywheel gear ring + unmistakable orange torque stripe
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const band = i / count;

    if (band < 0.48) {
      // Volumetric chamfered hexagonal nut body (outer hex perimeter + depth)
      const side = Math.floor(Math.random() * 6);
      const t = Math.random();
      const a0 = (side * Math.PI) / 3;
      const a1 = ((side + 1) * Math.PI) / 3;
      const xEdge = Math.cos(a0) * (1 - t) + Math.cos(a1) * t;
      const yEdge = Math.sin(a0) * (1 - t) + Math.sin(a1) * t;
      const depth = (Math.random() - 0.5) * 0.72;
      const chamfer = 1.0 - Math.abs(depth) * 0.12;
      const radialFill = 0.74 + Math.random() * 0.26;
      const rScale = 1.28 * chamfer * radialFill;
      const x = xEdge * rScale;
      const y = yEdge * rScale;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = depth;
      // Vivid orange torque inspection stripe painted cleanly along the +X horizontal band
      const isTorqueStripe = x > 0.45 && Math.abs(y) < 0.115 && depth > -0.15;
      accents[i] = isTorqueStripe ? 1.0 : 0.0;
    } else if (band < 0.74) {
      // Inner threaded bore cylinder
      const angle = Math.random() * Math.PI * 2;
      const depth = (Math.random() - 0.5) * 0.76;
      const threadWave = Math.sin(depth * 32.0 + angle) * 0.025;
      const r = 0.58 + threadWave + (Math.random() - 0.5) * 0.03;
      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = Math.sin(angle) * r;
      positions[i3 + 2] = depth;
      accents[i] = 0.0;
    } else if (band < 0.88) {
      // Torque paint witness stripe extending across nut face & outer housing
      const t = Math.random();
      const x = 0.55 + t * 1.08;
      const y = (Math.random() - 0.5) * 0.13;
      const z = 0.34 + (Math.random() - 0.5) * 0.06;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      accents[i] = 1.0;
    } else {
      // Outer notched flywheel ring
      const angle = Math.random() * Math.PI * 2;
      const tooth = Math.sin(angle * 24.0) > 0.2 ? 0.09 : 0.0;
      const r = 1.54 + tooth + (Math.random() - 0.5) * 0.04;
      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = Math.sin(angle) * r;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.24;
      accents[i] = Math.abs(angle) < 0.08 || Math.abs(angle - Math.PI * 2) < 0.08 ? 1.0 : 0.0;
    }
  }

  return { positions, accents };
}

function buildGateMatrixTarget(count: number): { positions: Float32Array; accents: Float32Array } {
  const positions = new Float32Array(count * 3);
  const accents = new Float32Array(count);

  // 6 ordered vertical frames along X:
  // Frame 0, 1: Spec & Architecture (warm bone)
  // Frame 2, 3, 4, 5: The Four Gates (Gate 4 accented strongly in international orange!)
  const frameXs = [-1.18, -0.78, -0.26, 0.22, 0.70, 1.18];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const band = i / count;

    if (band < 0.78) {
      const fIdx = i % 6;
      const xBase = frameXs[fIdx];
      const halfH = fIdx < 2 ? 0.92 : 1.08;
      const halfZ = fIdx < 2 ? 0.62 : 0.76;

      // Perimeter rectangle + interior grid ticks
      const mode = Math.random();
      let y = 0;
      let z = 0;
      if (mode < 0.72) {
        const edge = Math.floor(Math.random() * 4);
        const t = Math.random() * 2 - 1;
        if (edge === 0) { y = halfH; z = t * halfZ; }
        else if (edge === 1) { y = -halfH; z = t * halfZ; }
        else if (edge === 2) { y = t * halfH; z = halfZ; }
        else { y = t * halfH; z = -halfZ; }
      } else {
        // Fine inner calibration dots
        y = (Math.random() * 2 - 1) * halfH * 0.88;
        z = (Math.random() * 2 - 1) * halfZ * 0.88;
      }

      positions[i3] = xBase + (Math.random() - 0.5) * 0.03;
      positions[i3 + 1] = y + (Math.random() - 0.5) * 0.025;
      positions[i3 + 2] = z + (Math.random() - 0.5) * 0.025;
      // Highlight the 4 gates subtly, and Gate 04 (human applies) intensely
      accents[i] = fIdx === 5 ? 1.0 : fIdx >= 2 && mode < 0.24 ? 0.85 : 0.0;
    } else {
      // Horizontal data streams passing cleanly through all 6 frames
      const rail = (i % 5) - 2;
      positions[i3] = (Math.random() * 2 - 1) * 1.32;
      positions[i3 + 1] = rail * 0.34 + (Math.random() - 0.5) * 0.035;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.08;
      accents[i] = rail === 0 ? 1.0 : 0.65;
    }
  }

  return { positions, accents };
}

function samplePortraitImage(img: HTMLImageElement, isMobile: boolean): {
  positions: Float32Array;
  scatter: Float32Array;
  lums: Float32Array;
  rims: Float32Array;
  rands: Float32Array;
  count: number;
} {
  const cols = isMobile ? 116 : 182;
  const aspect = img.naturalWidth / img.naturalHeight;
  const rows = Math.round(cols / aspect);

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      positions: new Float32Array(0),
      scatter: new Float32Array(0),
      lums: new Float32Array(0),
      rims: new Float32Array(0),
      rands: new Float32Array(0),
      count: 0,
    };
  }

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;

  // Precompute luminance + warm safety-orange rim grid from portrait sculpture
  const lumGrid = new Float32Array(cols * rows);
  const warmGrid = new Float32Array(cols * rows);
  const maskGrid = new Uint8Array(cols * rows);
  let validCount = 0;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const p4 = idx * 4;
      const r = pixels[p4] / 255;
      const g = pixels[p4 + 1] / 255;
      const b = pixels[p4 + 2] / 255;
      const a = pixels[p4 + 3];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const warm = Math.max(0, Math.min(1, (r - b) * 2.4));
      if (a > 110 && (lum > 0.085 || warm > 0.18)) {
        maskGrid[idx] = 1;
        lumGrid[idx] = lum;
        warmGrid[idx] = warm;
        validCount++;
      }
    }
  }

  const positions = new Float32Array(validCount * 3);
  const scatter = new Float32Array(validCount * 3);
  const lums = new Float32Array(validCount);
  const rims = new Float32Array(validCount);
  const rands = new Float32Array(validCount);

  const worldH = isMobile ? 2.35 : 3.45;
  const worldW = worldH * aspect;
  const stepX = worldW / cols;
  const stepY = worldH / rows;

  let cursor = 0;
  const maxY = Math.floor(rows * 0.95);
  for (let y = 0; y < maxY; y++) {
    const bottomFade = Math.min(1, (maxY - y) / (rows * 0.12));
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (!maskGrid[idx]) continue;
      if (bottomFade < 0.14 && Math.random() > bottomFade * 7) continue;

      const lum = lumGrid[idx];
      const warm = warmGrid[idx];
      let grad = 0;
      if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) {
        const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
        const gy = Math.abs(lumGrid[idx + cols] - lumGrid[idx - cols]);
        grad = Math.min(1.0, (gx + gy) * 2.2);
      }

      const c3 = cursor * 3;
      const rand = Math.random();
      const jx = (Math.random() - 0.5) * stepX * 0.24;
      const jy = (Math.random() - 0.5) * stepY * 0.24;

      const wx = (x / (cols - 1) - 0.5) * worldW + jx;
      const wy = (0.5 - y / (rows - 1)) * worldH + jy;
      const wz = (lum - 0.28) * 0.52 + warm * 0.16;

      positions[c3] = wx;
      positions[c3 + 1] = wy;
      positions[c3 + 2] = wz;

      scatter[c3] = (rand - 0.5) * (isMobile ? 2.6 : 6.2);
      scatter[c3 + 1] = (Math.random() - 0.5) * 0.16;
      scatter[c3 + 2] = (Math.random() - 0.5) * 1.4;

      lums[cursor] = Math.min(1.0, (Math.pow(lum, 0.85) * 1.15 + 0.05) * bottomFade);
      rims[cursor] = Math.min(1.0, (warm * 1.25 + grad * 0.35) * bottomFade);
      rands[cursor] = rand;
      cursor++;
    }
  }

  return {
    positions: positions.subarray(0, cursor * 3),
    scatter: scatter.subarray(0, cursor * 3),
    lums: lums.subarray(0, cursor),
    rims: rims.subarray(0, cursor),
    rands: rands.subarray(0, cursor),
    count: cursor,
  };
}

export async function initWebGLField(
  canvas: HTMLCanvasElement,
  portraitUrl: string,
  reducedMotion: boolean
): Promise<FieldController | null> {
  if (reducedMotion) return null;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const isMobileViewport = () => window.innerWidth < 820;
  let isMobile = isMobileViewport();
  const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(getDpr());
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);
  camera.position.set(0, 0, 5.2);

  // Load portrait image cleanly
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const loaded = await new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = portraitUrl;
  });

  if (!loaded || !img.naturalWidth) {
    renderer.dispose();
    return null;
  }

  const portraitData = samplePortraitImage(img, isMobile);
  if (portraitData.count === 0) {
    renderer.dispose();
    return null;
  }

  const chem = buildChemistryTarget(portraitData.count);
  const mech = buildMechanicTarget(portraitData.count);
  const gate = buildGateMatrixTarget(portraitData.count);

  // Store per-stage accents cleanly in a vec3 attribute (x: chem, y: mech torque stripe, z: gates)
  const stageAccents = new Float32Array(portraitData.count * 3);
  for (let i = 0; i < portraitData.count; i++) {
    const i3 = i * 3;
    stageAccents[i3] = chem.accents[i];
    stageAccents[i3 + 1] = mech.accents[i];
    stageAccents[i3 + 2] = gate.accents[i];
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(portraitData.positions, 3));
  geometry.setAttribute('aPosScatter', new THREE.BufferAttribute(portraitData.scatter, 3));
  geometry.setAttribute('aPosChem', new THREE.BufferAttribute(chem.positions, 3));
  geometry.setAttribute('aPosMech', new THREE.BufferAttribute(mech.positions, 3));
  geometry.setAttribute('aPosGate', new THREE.BufferAttribute(gate.positions, 3));
  geometry.setAttribute('aLum', new THREE.BufferAttribute(portraitData.lums, 1));
  geometry.setAttribute('aRim', new THREE.BufferAttribute(portraitData.rims, 1));
  geometry.setAttribute('aRand', new THREE.BufferAttribute(portraitData.rands, 1));
  geometry.setAttribute('aStageAccent', new THREE.BufferAttribute(stageAccents, 3));

  const uniforms = {
    uTime: { value: 0 },
    uIgnition: { value: 0 },
    uMorph: { value: 0 },
    uExit: { value: 0 },
    uVelocity: { value: 0 },
    uPixelRatio: { value: getDpr() },
    uIsMobile: { value: isMobile ? 1.0 : 0.0 },
    uCharge: { value: 0 },
    uShockwave: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPointerActive: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.renderOrder = 2;
  scene.add(points);

  // Synchronized sculptural portrait plane at the EXACT same origin & world dimensions (0px drift!)
  const portraitTex = new THREE.Texture(img);
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  portraitTex.minFilter = THREE.LinearFilter;
  portraitTex.magFilter = THREE.LinearFilter;
  portraitTex.generateMipmaps = false;
  portraitTex.needsUpdate = true;

  const imgAspect = img.naturalWidth / img.naturalHeight;
  const getPlaneDims = (mobile: boolean) => {
    const h = mobile ? 2.35 : 3.45;
    return { w: h * imgAspect, h };
  };
  const initDims = getPlaneDims(isMobile);
  const heroPlaneGeo = new THREE.PlaneGeometry(initDims.w, initDims.h, 1, 1);
  const heroPlaneMat = new THREE.ShaderMaterial({
    vertexShader: HERO_PLANE_VERT,
    fragmentShader: HERO_PLANE_FRAG,
    uniforms: {
      uTexture: { value: portraitTex },
      uIgnition: uniforms.uIgnition,
      uMorph: uniforms.uMorph,
      uExit: uniforms.uExit,
      uIsMobile: uniforms.uIsMobile,
      uPointer: uniforms.uPointer,
      uPointerActive: uniforms.uPointerActive,
    },
    transparent: true,
    depthWrite: false,
  });
  const heroPlane = new THREE.Mesh(heroPlaneGeo, heroPlaneMat);
  heroPlane.renderOrder = 1;
  scene.add(heroPlane);

  // Smooth state targets
  let targetIgnition = 0;
  let targetMorph = 0;
  let targetExit = 0;
  let targetVelocity = 0;
  let targetCharge = 0;
  let shockwaveActive = false;
  let shockwaveProgress = 0;

  const targetPointer = new THREE.Vector2(0, 0);
  let targetPointerActive = 0;

  const onPointerMove = (e: PointerEvent) => {
    targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetPointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    targetPointerActive = 1;
  };

  const onPointerLeave = () => {
    targetPointerActive = 0;
  };

  const onResize = () => {
    isMobile = isMobileViewport();
    const dpr = getDpr();
    uniforms.uPixelRatio.value = dpr;
    uniforms.uIsMobile.value = isMobile ? 1.0 : 0.0;
    const d = getPlaneDims(isMobile);
    heroPlane.scale.set(d.w / initDims.w, d.h / initDims.h, 1);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  let rafId = 0;
  let paused = document.hidden;
  let lastTime = performance.now();

  const onVisibility = () => {
    paused = document.hidden;
    if (!paused) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const tick = (now: number) => {
    if (paused) return;
    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;

    uniforms.uTime.value += dt;
    uniforms.uIgnition.value += (targetIgnition - uniforms.uIgnition.value) * Math.min(1, dt * 7.5);
    uniforms.uMorph.value += (targetMorph - uniforms.uMorph.value) * Math.min(1, dt * 6.5);
    uniforms.uExit.value += (targetExit - uniforms.uExit.value) * Math.min(1, dt * 6.0);
    uniforms.uVelocity.value += (targetVelocity - uniforms.uVelocity.value) * Math.min(1, dt * 8.0);
    uniforms.uCharge.value += (targetCharge - uniforms.uCharge.value) * Math.min(1, dt * 10.0);

    uniforms.uPointer.value.lerp(targetPointer, Math.min(1, dt * 7.0));
    uniforms.uPointerActive.value += (targetPointerActive - uniforms.uPointerActive.value) * Math.min(1, dt * 4.5);

    if (shockwaveActive) {
      shockwaveProgress += dt * 1.15;
      if (shockwaveProgress >= 1.0) {
        shockwaveActive = false;
        shockwaveProgress = 0;
      }
      uniforms.uShockwave.value = shockwaveProgress;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  canvas.classList.add('is-ready');
  rafId = requestAnimationFrame(tick);

  return {
    setIgnition: (v: number) => {
      targetIgnition = Math.max(0, Math.min(1, v));
    },
    setMorph: (v: number) => {
      targetMorph = Math.max(0, Math.min(3, v));
    },
    setExit: (v: number) => {
      targetExit = Math.max(0, Math.min(1, v));
    },
    setVelocity: (v: number) => {
      targetVelocity = v;
    },
    setCharge: (v: number) => {
      targetCharge = Math.max(0, Math.min(1, v));
    },
    triggerShockwave: () => {
      shockwaveActive = true;
      shockwaveProgress = 0.002;
    },
    destroy: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      portraitTex.dispose();
      heroPlaneGeo.dispose();
      heroPlaneMat.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
