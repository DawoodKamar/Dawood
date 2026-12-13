// Persistent 3D WebGL scene for studio tango ("The Witness Mark"):
// 1) A heavy-duty forged 18-wheeler threaded stud, hardened washer collar, flanged hex nut,
//    and live glossy yellow tamper-evident torque-seal witness stripe mapped 1:1 to DOM anchors.
// 2) A subtle wind-driven Canadian winter snow-drift shader layer catching warm amber van
//    work-lamp light, automatically fading cleanly when stepping inside the warm cab work order.
// Strict frame budget: DPR capped at 2, pauses when tab hidden or settled with snow faded.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type FastenerAnchorMode = 'hero' | 'van' | 'diagnose' | 'bench' | 'workorder' | 'closing';

export interface FastenerGL {
  resize(): void;
  bind(anchors: HTMLElement[]): void;
  setPointer(x: number, y: number): void;
  addScrollVel(v: number): void;
  setTorque(progress: number): void; // 0..1 on the interactive workbench
  setStripe(progress: number, userCompleted?: boolean): void; // 0..1 paint bead sweep
  setDiagOffset(amount: number): void; // 0..1 offset slip demonstration in winter diagnosis
  triggerBreakKick(): void;
  triggerVibrationTest(): void;
  wake(): void;
  destroy(): void;
}

interface AnchorSpec {
  el: HTMLElement;
  mode: FastenerAnchorMode;
  arrive: number;
}

const SNOW_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uScrollShift;
  uniform float uPixelRatio;
  varying float vWarmth;
  varying float vAlpha;

  void main() {
    // Wind-driven Canadian winter drift (diagonal right-to-left & downward)
    float halfW = uWidth * 0.56;
    float halfH = uHeight * 0.56;

    float x = position.x - uTime * (28.0 + aSpeed * 42.0) + sin(uTime * 0.7 + aPhase) * 14.0;
    float y = position.y - uTime * (42.0 + aSpeed * 54.0) + uScrollShift * (0.28 + aSpeed * 0.45);

    // Wrap smoothly inside viewport bounds
    x = mod(x + halfW, halfW * 2.0) - halfW;
    y = mod(y + halfH, halfH * 2.0) - halfH;

    // Warm overhead van work-lamp cone centered top-right / upper center
    vec2 lampPos = vec2(uWidth * 0.16, uHeight * 0.24);
    float distLamp = length((vec2(x, y) - lampPos) / vec2(uWidth * 0.42, uHeight * 0.52));
    vWarmth = clamp(1.0 - distLamp * 0.85, 0.0, 1.0);

    // Subtle distance fade
    vAlpha = (0.18 + aSpeed * 0.34) * (0.65 + vWarmth * 0.55);

    vec4 mvPos = modelViewMatrix * vec4(x, y, position.z, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * uPixelRatio * (0.85 + vWarmth * 0.35);
  }
`;

const SNOW_FRAG = /* glsl */ `
  precision mediump float;
  uniform float uOpacity;
  varying float vWarmth;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, r);
    // Cool Canadian winter slate-blue in dark night, warming to amber van floodlight in beam
    vec3 coldSnow = vec3(0.76, 0.85, 0.96);
    vec3 warmSnow = vec3(0.98, 0.84, 0.42);
    vec3 col = mix(coldSnow, warmSnow, vWarmth * 0.78);
    gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
  }
`;

// Fast procedural metallic textures (generated once in ~4ms, zero network roundtrips)
function makeForgedSteelMaps() {
  const size = 256;
  const colorCv = document.createElement('canvas');
  const roughCv = document.createElement('canvas');
  const bumpCv = document.createElement('canvas');
  colorCv.width = roughCv.width = bumpCv.width = size;
  colorCv.height = roughCv.height = bumpCv.height = size;

  const cCtx = colorCv.getContext('2d')!;
  const rCtx = roughCv.getContext('2d')!;
  const bCtx = bumpCv.getContext('2d')!;

  cCtx.fillStyle = '#6c737f';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#787878';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 2.1;
    const shade = Math.floor(68 + rand() * 58);
    cCtx.fillStyle = `rgba(${shade}, ${shade + 3}, ${shade + 7}, 0.3)`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const b = Math.floor(76 + rand() * 104);
    bCtx.fillStyle = `rgba(${b}, ${b}, ${b}, 0.42)`;
    bCtx.fillRect(x, y, r * 1.4, r * 1.4);

    const rg = Math.floor(80 + rand() * 100);
    rCtx.fillStyle = `rgba(${rg}, ${rg}, ${rg}, 0.3)`;
    rCtx.fillRect(x, y, r * 1.6, r * 1.6);
  }

  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const w = 16 + rand() * 58;
    const bright = rand() > 0.42 ? 158 : 48;
    cCtx.fillStyle = `rgba(${bright}, ${bright + 2}, ${bright + 5}, 0.2)`;
    cCtx.fillRect(x, y, w, 1);
    rCtx.fillStyle = `rgba(${bright > 90 ? 44 : 172}, ${bright > 90 ? 44 : 172}, ${bright > 90 ? 44 : 172}, 0.25)`;
    rCtx.fillRect(x, y, w, 1);
    bCtx.fillStyle = `rgba(${bright > 90 ? 174 : 84}, ${bright > 90 ? 174 : 84}, ${bright > 90 ? 174 : 84}, 0.3)`;
    bCtx.fillRect(x, y, w, 1);
  }

  const makeTex = (cv: HTMLCanvasElement, srgb = false) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    map: makeTex(colorCv, true),
    roughnessMap: makeTex(roughCv),
    bumpMap: makeTex(bumpCv),
  };
}

function makeThreadMaps(turns: number) {
  const w = 64;
  const h = 512;
  const cCv = document.createElement('canvas');
  const rCv = document.createElement('canvas');
  cCv.width = rCv.width = w;
  cCv.height = rCv.height = h;
  const cCtx = cCv.getContext('2d')!;
  const rCtx = rCv.getContext('2d')!;

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const wave = Math.cos(v * Math.PI * 2 * turns);
    const crest = Math.pow(Math.max(0, wave * 0.5 + 0.5), 1.35);
    const base = Math.round(52 + crest * 114);
    cCtx.fillStyle = `rgb(${base}, ${base + 3}, ${base + 7})`;
    cCtx.fillRect(0, y, w, 1);

    const rough = Math.round(148 - crest * 102);
    rCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`;
    rCtx.fillRect(0, y, w, 1);
  }

  const map = new THREE.CanvasTexture(cCv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(rCv);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

function makeShadowTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, 'rgba(0,0,0,0.52)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}

function createThreadedStudGeometry(length = 2.25, baseRadius = 0.42, threadDepth = 0.056, turns = 15) {
  const radialSegs = 44;
  const heightSegs = turns * 8;
  const geo = new THREE.CylinderGeometry(baseRadius, baseRadius, length, radialSegs, heightSegs, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.001) continue;

    const t = (y + length / 2) / length;
    let chamfer = 1;
    if (t > 0.94) {
      chamfer = 1 - ((t - 0.94) / 0.06) * 0.24;
    } else if (t < 0.08) {
      chamfer = 1.04;
    }

    const angle = Math.atan2(z, x);
    const phase = t * turns + angle / (Math.PI * 2);
    const frac = phase - Math.floor(phase);
    const tooth = 1 - Math.abs(frac * 2 - 1);
    const shaped = Math.pow(tooth, 0.82);

    const threadMask =
      THREE.MathUtils.smoothstep(t, 0.08, 0.14) * (1 - THREE.MathUtils.smoothstep(t, 0.9, 0.96));

    const targetR = baseRadius * chamfer + shaped * threadDepth * threadMask;
    const scale = targetR / r;
    pos.setX(i, x * scale);
    pos.setZ(i, z * scale);
  }

  geo.computeVertexNormals();
  geo.rotateZ(-Math.PI / 2);
  return geo;
}

function createHexNutGeometry(outerRadius = 0.84, boreRadius = 0.43, depth = 0.68) {
  const shape = new THREE.Shape();
  const sides = 6;
  const cornerRound = 0.09;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / 6;
    pts.push(new THREE.Vector2(Math.cos(a) * outerRadius, Math.sin(a) * outerRadius));
  }
  for (let i = 0; i < sides; i++) {
    const prev = pts[(i - 1 + sides) % sides];
    const curr = pts[i];
    const next = pts[(i + 1) % sides];
    const v1 = prev.clone().sub(curr).normalize().multiplyScalar(cornerRound);
    const v2 = next.clone().sub(curr).normalize().multiplyScalar(cornerRound);
    const pStart = curr.clone().add(v1);
    const pEnd = curr.clone().add(v2);
    if (i === 0) shape.moveTo(pStart.x, pStart.y);
    else shape.lineTo(pStart.x, pStart.y);
    shape.quadraticCurveTo(curr.x, curr.y, pEnd.x, pEnd.y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.085,
    bevelSize: 0.075,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createWitnessStripeSegments(paintMat: THREE.MeshPhysicalMaterial) {
  const nutBeads: THREE.Mesh[] = [];
  const studBeads: THREE.Mesh[] = [];
  const nutGroup = new THREE.Group();
  const studGroup = new THREE.Group();

  // Outer flat face of the beveled hex nut sits proud at apothem (0.82 * cos(30deg)) + bevelSize (0.075) ~= 0.785
  const flatZ = 0.82 * Math.cos(Math.PI / 6) + 0.088;

  // 1) Thick glossy squeeze-tube yellow lacquer bead cleanly proud across the hex nut flat
  const nutSteps = 14;
  for (let i = 0; i < nutSteps; i++) {
    const t = i / (nutSteps - 1);
    const x = THREE.MathUtils.lerp(-0.32, 0.34, t);
    const wobbleY = Math.sin(t * Math.PI * 2.4) * 0.011;
    const radius = 0.068 + Math.sin(t * Math.PI) * 0.012;
    const beadGeo = new THREE.CapsuleGeometry(radius, 0.064, 5, 10);
    beadGeo.rotateZ(Math.PI / 2);
    const mesh = new THREE.Mesh(beadGeo, paintMat);
    // Hug the front and rear chamfers neatly without sinking inside the steel
    const edgeDrop = t > 0.84 ? ((t - 0.84) / 0.16) * 0.045 : t < 0.12 ? ((0.12 - t) / 0.12) * 0.04 : 0;
    mesh.position.set(x, wobbleY, flatZ - edgeDrop);
    mesh.scale.set(1, 1.0, 0.56);
    nutGroup.add(mesh);
    nutBeads.push(mesh);
  }

  // 2) Continuous bridge dripping cleanly down the front hex bevel toward the threads
  const dropSteps = 6;
  for (let i = 0; i < dropSteps; i++) {
    const t = i / (dropSteps - 1);
    const z = THREE.MathUtils.lerp(flatZ - 0.055, 0.495, t);
    const x = THREE.MathUtils.lerp(0.35, 0.435, t);
    const beadGeo = new THREE.SphereGeometry(0.056 - t * 0.008, 10, 10);
    const mesh = new THREE.Mesh(beadGeo, paintMat);
    mesh.position.set(x, Math.sin(t * 4) * 0.007, z);
    mesh.scale.set(0.86, 1.08, 0.92);
    nutGroup.add(mesh);
    nutBeads.push(mesh);
  }

  // 3) Bead pressed boldly across the exposed steel thread crests and valleys (+X side)
  const studSteps = 12;
  for (let i = 0; i < studSteps; i++) {
    const t = i / (studSteps - 1);
    const x = THREE.MathUtils.lerp(0.45, 0.96, t);
    const crestRipple = Math.sin(t * Math.PI * 9) * 0.016;
    const taper = 1 - Math.pow(t, 2.4) * 0.52;
    const beadGeo = new THREE.CapsuleGeometry(0.05 * taper, 0.046, 5, 10);
    beadGeo.rotateZ(Math.PI / 2);
    const mesh = new THREE.Mesh(beadGeo, paintMat);
    mesh.position.set(x, Math.cos(t * 5) * 0.007, 0.484 + crestRipple);
    mesh.scale.set(1, 1.08, 0.64);
    studGroup.add(mesh);
    studBeads.push(mesh);
  }

  return { nutGroup, studGroup, nutBeads, studBeads };
}

export function createFastenerGL(canvas: HTMLCanvasElement): FastenerGL {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.95;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 10, 20000);

  // Warm overhead mobile-van halogen/amber work lamp + freezing Canadian winter blue rim light + front fill
  const keyLight = new THREE.DirectionalLight(0xffe6b8, 2.9);
  keyLight.position.set(-0.55, 1.2, 1.55);
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xc2d5ec, 1.15);
  frontFill.position.set(0.35, -0.25, 1.8);
  scene.add(frontFill);

  const winterRim = new THREE.DirectionalLight(0x8bc0f4, 2.2);
  winterRim.position.set(1.25, 0.55, -0.8);
  scene.add(winterRim);

  const warmBounce = new THREE.PointLight(0xf3c418, 0.62, 0);
  warmBounce.position.set(0.25, -1.1, 1.3);
  scene.add(warmBounce);

  scene.add(new THREE.AmbientLight(0xd9e5f5, 0.58));

  // ----- Canadian winter snow-drift particle field (in world pixel coordinates) -----
  const snowCount = window.innerWidth < 768 ? 110 : 210;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSizes = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  const snowSpeeds = new Float32Array(snowCount);
  let snowSeed = 9187;
  const sRand = () => {
    snowSeed = (snowSeed * 16807) % 2147483647;
    return (snowSeed - 1) / 2147483646;
  };
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (sRand() - 0.5) * 2000;
    snowPositions[i * 3 + 1] = (sRand() - 0.5) * 1200;
    snowPositions[i * 3 + 2] = -140 - sRand() * 180;
    snowSizes[i] = 1.6 + sRand() * 2.4;
    snowPhases[i] = sRand() * Math.PI * 2;
    snowSpeeds[i] = 0.25 + sRand() * 0.95;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowSizes, 1));
  snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(snowPhases, 1));
  snowGeo.setAttribute('aSpeed', new THREE.BufferAttribute(snowSpeeds, 1));

  const snowUniforms = {
    uTime: { value: 0 },
    uWidth: { value: window.innerWidth },
    uHeight: { value: window.innerHeight },
    uScrollShift: { value: 0 },
    uPixelRatio: { value: dpr },
    uOpacity: { value: 0.72 },
  };
  const snowMat = new THREE.ShaderMaterial({
    uniforms: snowUniforms,
    vertexShader: SNOW_VERT,
    fragmentShader: SNOW_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.renderOrder = -5;
  scene.add(snowPoints);

  // ----- Forged heavy-duty hex nut & threaded stud assembly -----
  const forgedMaps = makeForgedSteelMaps();
  const threadMaps = makeThreadMaps(15);

  const forgedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2b0,
    map: forgedMaps.map,
    roughnessMap: forgedMaps.roughnessMap,
    bumpMap: forgedMaps.bumpMap,
    bumpScale: 0.03,
    metalness: 0.78,
    roughness: 0.42,
    envMapIntensity: 1.35,
  });

  const brightSteelMat = new THREE.MeshStandardMaterial({
    color: 0xbac2cf,
    map: threadMaps.map,
    roughnessMap: threadMaps.roughnessMap,
    metalness: 0.85,
    roughness: 0.3,
    envMapIntensity: 1.4,
  });

  const darkCollarMat = new THREE.MeshStandardMaterial({
    color: 0x5c6370,
    map: forgedMaps.map,
    roughnessMap: forgedMaps.roughnessMap,
    metalness: 0.76,
    roughness: 0.48,
    envMapIntensity: 1.15,
  });

  const torquePaintMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7c510,
    emissive: 0x6b4b00,
    emissiveIntensity: 0.34,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.98,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.15,
  });

  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);
  scene.add(root);

  const studGroup = new THREE.Group();
  tilt.add(studGroup);

  const studGeo = createThreadedStudGeometry(2.35, 0.41, 0.056, 15);
  const studMesh = new THREE.Mesh(studGeo, brightSteelMat);
  studMesh.position.x = 0.06;
  studGroup.add(studMesh);

  const washerGeo = new THREE.CylinderGeometry(0.95, 0.98, 0.14, 48);
  washerGeo.rotateZ(Math.PI / 2);
  const washerMesh = new THREE.Mesh(washerGeo, darkCollarMat);
  washerMesh.position.x = -0.58;
  studGroup.add(washerMesh);

  const hubGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.36, 36);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, forgedSteelMat);
  hubMesh.position.x = -0.84;
  studGroup.add(hubMesh);

  const nutGroup = new THREE.Group();
  tilt.add(nutGroup);

  const hexGeo = createHexNutGeometry(0.82, 0.42, 0.64);
  const hexMesh = new THREE.Mesh(hexGeo, forgedSteelMat);
  nutGroup.add(hexMesh);

  const flangeGeo = new THREE.CylinderGeometry(0.86, 0.89, 0.11, 40);
  flangeGeo.rotateZ(Math.PI / 2);
  const flangeMesh = new THREE.Mesh(flangeGeo, forgedSteelMat);
  flangeMesh.position.x = -0.37;
  nutGroup.add(flangeMesh);

  const chamferRingGeo = new THREE.TorusGeometry(0.56, 0.028, 12, 36);
  chamferRingGeo.rotateY(Math.PI / 2);
  const chamferRing = new THREE.Mesh(chamferRingGeo, brightSteelMat);
  chamferRing.position.x = 0.36;
  nutGroup.add(chamferRing);

  const stripe = createWitnessStripeSegments(torquePaintMat);
  nutGroup.add(stripe.nutGroup);
  studGroup.add(stripe.studGroup);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: makeShadowTexture(),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.8), shadowMat);
  shadowMesh.position.set(0.08, -0.22, -1.15);
  shadowMesh.renderOrder = -1;
  root.add(shadowMesh);

  let W = 1;
  let H = 1;
  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const dist = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, dist);
    camera.near = Math.max(10, dist / 20);
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
    snowUniforms.uWidth.value = W;
    snowUniforms.uHeight.value = H;
    wake();
  }

  // Snow fades cleanly inside the fitted-out van interior (subtle) and completely inside the warm cab work order!
  const MODE_POSE: Record<
    FastenerAnchorMode,
    { rx: number; ry: number; rz: number; shadowOpacity: number; snowOpacity: number }
  > = {
    hero: { rx: 0.24, ry: -0.46, rz: -0.14, shadowOpacity: 0.44, snowOpacity: 0.46 },
    van: { rx: 0.16, ry: -0.58, rz: -0.06, shadowOpacity: 0.36, snowOpacity: 0.12 },
    diagnose: { rx: 0.34, ry: 0.36, rz: 0.08, shadowOpacity: 0.38, snowOpacity: 0.52 },
    bench: { rx: 0.18, ry: -0.24, rz: -0.04, shadowOpacity: 0.46, snowOpacity: 0.32 },
    workorder: { rx: 0.56, ry: -0.32, rz: 0.24, shadowOpacity: 0.26, snowOpacity: 0.0 },
    closing: { rx: 0.22, ry: -0.4, rz: -0.1, shadowOpacity: 0.42, snowOpacity: 0.3 },
  };

  let anchors: AnchorSpec[] = [];
  let snap = true;
  let lastAnchorIdx = -1;

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, has: false };
  const state = {
    x: window.innerWidth * 0.72,
    y: window.innerHeight * 0.48,
    s: 160,
    rx: MODE_POSE.hero.rx,
    ry: MODE_POSE.hero.ry,
    rz: MODE_POSE.hero.rz,
    nutSpin: 0,
    nutX: -0.06,
    stripeVisual: 1,
    snowOpacity: MODE_POSE.hero.snowOpacity,
  };

  let benchTorque = 0;
  let benchStripe = 0;
  let userCompletedStripe = false;
  let diagOffsetTarget = 0;
  let scrollVel = 0;
  let snowClock = 0;

  const spring = { x: 0, v: 0 };
  let vibrationTime = 0;

  let rafId = 0;
  let destroyed = false;
  let lastTs = 0;
  let settleFrames = 0;
  let hasRenderedClear = false;
  let lastScrollY = window.scrollY;

  function applyStripeReveal(amount: number) {
    const total = stripe.nutBeads.length + stripe.studBeads.length;
    const clamped = Math.max(0, Math.min(1, amount));
    for (let i = 0; i < total; i++) {
      const bead = i < stripe.nutBeads.length ? stripe.nutBeads[i] : stripe.studBeads[i - stripe.nutBeads.length];
      const segStart = i / total;
      const segEnd = (i + 1.4) / total;
      const local = THREE.MathUtils.clamp((clamped - segStart) / (segEnd - segStart), 0, 1);
      bead.visible = local > 0.01;
      if (bead.visible) {
        const s = 0.2 + 0.8 * local;
        bead.scale.set(s, 1.05 * s, 0.62 * s);
      }
    }
    warmBounce.intensity = 0.28 + clamped * 0.55;
  }

  function wake() {
    if (destroyed) return;
    settleFrames = 0;
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function bind(list: HTMLElement[]) {
    anchors = list.map((el) => ({
      el,
      mode: (el.dataset.fastenerMode as FastenerAnchorMode) || 'hero',
      arrive: Number(el.dataset.arrive || 0.64),
    }));
    lastAnchorIdx = -1;
    snap = true;
    wake();
  }

  function loop(now: number) {
    rafId = 0;
    if (destroyed) return;
    if (document.hidden) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    const vh = window.innerHeight;
    let activeOnScreen = false;
    let moving = false;

    if (Math.abs(window.scrollY - lastScrollY) > 0.25) {
      lastScrollY = window.scrollY;
      moving = true;
    }

    let targetSnowOpacity = 0;

    if (anchors.length > 0) {
      // Pick the anchor currently closest to the viewport center so the 3D fastener
      // NEVER flies blindly across unrelated text sections (especially on mobile!).
      const viewMid = vh * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < anchors.length; i++) {
        const r = anchors[i].el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cy = r.top + r.height / 2;
        const dist = Math.abs(cy - viewMid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      const cur = anchors[bestIdx];
      const rc = cur.el.getBoundingClientRect();
      const tx = rc.left + rc.width / 2;
      const ty = rc.top + rc.height / 2;
      const ts = Math.min(rc.width, rc.height) * 0.39;
      const pose = { ...MODE_POSE[cur.mode] };
      const activeMode: FastenerAnchorMode = cur.mode;

      // Also check if the warm cab Work Order section itself is dominating the screen,
      // so winter snow fades smoothly to 0 across the entire light paper ledger!
      const woEl = document.getElementById('beat-workorder');
      if (woEl) {
        const wr = woEl.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(vh, wr.bottom) - Math.max(0, wr.top)) / Math.max(1, vh);
        pose.snowOpacity *= Math.max(0, 1 - overlap * 2.4);
      }

      // If switching cleanly between two anchors that are NOT both visible on screen simultaneously,
      // snap position immediately to the new anchor's entering DOM rect so it rides cleanly inside its slot!
      if (lastAnchorIdx !== bestIdx) {
        const prevRect = lastAnchorIdx >= 0 ? anchors[lastAnchorIdx]?.el.getBoundingClientRect() : null;
        const bothVisible =
          W >= 960 &&
          prevRect &&
          prevRect.bottom > 0 &&
          prevRect.top < vh &&
          rc.bottom > 0 &&
          rc.top < vh;
        if (!bothVisible) {
          snap = true;
        }
        lastAnchorIdx = bestIdx;
      }

      targetSnowOpacity = pose.snowOpacity;

      let gx = 0;
      let gy = 0;
      if (pointer.has && W >= 960) {
        gx = THREE.MathUtils.clamp((pointer.x - tx) / (W * 0.55), -1, 1);
        gy = THREE.MathUtils.clamp((pointer.y - ty) / (vh * 0.55), -1, 1);
      }

      const targetRx = pose.rx + gy * 0.15 + THREE.MathUtils.clamp(scrollVel * 0.008, -0.24, 0.24);
      const targetRy = pose.ry + gx * 0.22;
      const targetRz = pose.rz;

      let targetNutX = -0.06;
      let targetNutSpin = 0;
      let targetStripe = 1;

      if (activeMode === 'bench') {
        targetNutX = THREE.MathUtils.lerp(0.24, -0.06, benchTorque);
        targetNutSpin = (1 - benchTorque) * Math.PI * 4;
        targetStripe = benchStripe;
      } else if (activeMode === 'diagnose') {
        targetNutX = -0.01;
        targetNutSpin = 0.26 * diagOffsetTarget;
        targetStripe = 1;
      } else if (activeMode === 'workorder' || activeMode === 'closing') {
        targetNutX = -0.06;
        targetNutSpin = 0;
        targetStripe = userCompletedStripe ? 1 : 1;
      }

      if (snap) {
        state.x = tx;
        state.y = ty;
        state.s = ts;
        state.rx = targetRx;
        state.ry = targetRy;
        state.rz = targetRz;
        state.nutX = targetNutX;
        state.nutSpin = targetNutSpin;
        state.stripeVisual = targetStripe;
        state.snowOpacity = targetSnowOpacity;
        snap = false;
        moving = true;
      } else {
        // Lock cleanly to the DOM anchor rect so fast scrolling never drags the nut across copy,
        // while rotation, tilt, torque spin, and witness stripe retain silky physical inertia.
        const kPos = 1;
        const kRot = 1 - Math.pow(0.004, dt);
        const kMech = 1 - Math.pow(0.0002, dt);

        const dx = tx - state.x;
        const dy = ty - state.y;
        const ds = ts - state.s;
        const drx = targetRx - state.rx;
        const dry = targetRy - state.ry;
        const drz = targetRz - state.rz;
        const dnx = targetNutX - state.nutX;
        const dns = targetNutSpin - state.nutSpin;
        const dst = targetStripe - state.stripeVisual;
        const dsn = targetSnowOpacity - state.snowOpacity;

        state.x += dx * kPos;
        state.y += dy * kPos;
        state.s += ds * kPos;
        state.rx += drx * kRot;
        state.ry += dry * kRot;
        state.rz += drz * kRot;
        state.nutX += dnx * kMech;
        state.nutSpin += dns * kMech;
        state.stripeVisual += dst * (1 - Math.pow(0.001, dt));
        state.snowOpacity += dsn * (1 - Math.pow(0.01, dt));

        if (
          Math.abs(dx) > 0.15 ||
          Math.abs(dy) > 0.15 ||
          Math.abs(ds) > 0.15 ||
          Math.abs(drx) > 0.0008 ||
          Math.abs(dry) > 0.0008 ||
          Math.abs(drz) > 0.0008 ||
          Math.abs(dnx) > 0.0006 ||
          Math.abs(dns) > 0.001 ||
          Math.abs(dst) > 0.002 ||
          Math.abs(dsn) > 0.005
        ) {
          moving = true;
        }
      }

      if (Math.abs(spring.x) > 0.0005 || Math.abs(spring.v) > 0.002) {
        spring.v += (-spring.x * 240 - spring.v * 14) * dt;
        spring.x += spring.v * dt;
        moving = true;
      } else {
        spring.x = 0;
        spring.v = 0;
      }

      let vibX = 0;
      let vibY = 0;
      if (vibrationTime > 0) {
        vibrationTime = Math.max(0, vibrationTime - dt);
        const amp = Math.sin((vibrationTime / 0.65) * Math.PI) * 3.8;
        vibX = Math.sin(now * 0.11) * amp;
        vibY = Math.cos(now * 0.14) * amp * 0.7;
        moving = true;
      }

      if (Math.abs(scrollVel) > 0.05) {
        scrollVel *= Math.pow(0.015, dt);
        moving = true;
      } else {
        scrollVel = 0;
      }

      root.position.set(state.x - W / 2 + vibX, H / 2 - state.y + vibY, 0);
      root.scale.setScalar(Math.max(1, state.s));
      tilt.rotation.set(
        state.rx + spring.x * 0.09,
        state.ry - spring.x * 0.06,
        state.rz + spring.x * 0.14,
      );

      nutGroup.position.x = state.nutX;
      nutGroup.rotation.x = state.nutSpin;
      applyStripeReveal(state.stripeVisual);

      shadowMat.opacity = pose.shadowOpacity;
      shadowMesh.position.set(0.08 - state.ry * 0.16, -0.22 + state.rx * 0.12, -1.15);

      activeOnScreen =
        rc.bottom > -40 && rc.top < vh + 40 && state.y > -state.s * 2.0 && state.y < vh + state.s * 2.0 && state.s > 4;
      root.visible = activeOnScreen;
    } else {
      root.visible = false;
    }

    // Step winter snow drift when visible
    const snowVisible = state.snowOpacity > 0.01;
    snowPoints.visible = snowVisible;
    if (snowVisible) {
      snowClock += dt;
      snowUniforms.uTime.value = snowClock;
      snowUniforms.uScrollShift.value = window.scrollY;
      snowUniforms.uOpacity.value = state.snowOpacity;
      moving = true;
    }

    if (activeOnScreen || snowVisible) {
      renderer.render(scene, camera);
      hasRenderedClear = false;
    } else if (!hasRenderedClear) {
      renderer.clear();
      hasRenderedClear = true;
    }

    if (moving) {
      settleFrames = 0;
    } else {
      settleFrames++;
    }

    if (settleFrames < 18) {
      rafId = requestAnimationFrame(loop);
    }
  }

  const onVisibility = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener('visibilitychange', onVisibility);

  resize();

  return {
    resize,
    bind,
    setPointer(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
      pointer.has = true;
      wake();
    },
    addScrollVel(v: number) {
      scrollVel = v;
      wake();
    },
    setTorque(progress: number) {
      benchTorque = THREE.MathUtils.clamp(progress, 0, 1);
      wake();
    },
    setStripe(progress: number, userCompleted = false) {
      benchStripe = THREE.MathUtils.clamp(progress, 0, 1);
      if (userCompleted) userCompletedStripe = true;
      wake();
    },
    setDiagOffset(amount: number) {
      diagOffsetTarget = THREE.MathUtils.clamp(amount, 0, 1);
      wake();
    },
    triggerBreakKick() {
      spring.v += 4.6;
      wake();
    },
    triggerVibrationTest() {
      vibrationTime = 0.65;
      wake();
    },
    wake,
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      envTex.dispose();
      forgedMaps.map.dispose();
      forgedMaps.roughnessMap.dispose();
      forgedMaps.bumpMap.dispose();
      threadMaps.map.dispose();
      threadMaps.roughnessMap.dispose();
      forgedSteelMat.dispose();
      brightSteelMat.dispose();
      darkCollarMat.dispose();
      torquePaintMat.dispose();
      studGeo.dispose();
      hexGeo.dispose();
      washerGeo.dispose();
      hubGeo.dispose();
      flangeGeo.dispose();
      chamferRingGeo.dispose();
      shadowMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      renderer.dispose();
    },
  };
}
