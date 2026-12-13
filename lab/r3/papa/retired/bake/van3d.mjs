// The service van as a small 3D model, for the bake only. Nothing here ships to the browser: shoot.sh bundles
// this file, a headless browser renders the van from each plate's camera, and the pictures go into the plates.
//
// Units are metres. x runs across the van (the kerb side is +x), y is up from the snow, and the van's length
// runs along -z: the rear doors are at z = 0 and the nose at z = -5.9. That is scene.mjs's world with z turned
// round, because three.js looks down -z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 2400, H = 1500;
const SCALE = 2;      // drawn at twice the plate's size, so edges come out smooth when the plate scales it down
const VAN = { w: 2.0, top: 2.62, len: 5.9, rock: 0.3, wheelR: 0.365, axles: [1.2, 4.75], track: 0.862 };
const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ------------------------------------------------------------------ materials
const M = {};
function makeMaterials() {
  // white paint, with road film worked into the shader: a low band of salt and grit, heavier behind the wheels
  // and across the back, swept towards the rear. Nothing runs down the panels.
  M.paint = new THREE.MeshStandardMaterial({ color: 0xd3d9df, roughness: 0.42, metalness: 0.05 });
  M.paint.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p) { return 0.5 * vn(p) + 0.3 * vn(p * 2.1) + 0.2 * vn(p * 4.3); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        float zf = -vWp.z;
        // along the body: x across for the back, z along for the sides
        vec2 q = vec2(zf * 1.1 + vWp.x * 1.1, vWp.y * 2.6 - zf * 0.5);
        float n = fbm(q * 1.7);
        float fine = fbm(vec2(zf * 9.0 + vWp.x * 9.0, vWp.y * 9.0));
        // how high the film reaches: knee height along the sides, higher behind each wheel and across the back
        float behind = exp(-pow((zf - 0.55) / 0.55, 2.0)) + 0.8 * exp(-pow((zf - 4.05) / 0.5, 2.0));
        float back = smoothstep(0.12, -0.02, zf);
        float reach = 0.62 + 0.3 * behind + 0.42 * back + 0.22 * (n - 0.5);
        float d = clamp((reach - vWp.y) / 0.46, 0.0, 1.0);
        // solid low down; towards its top edge the spray thins to separate specks
        float along = zf + vWp.x;
        float speck = smoothstep(0.52, 0.74, 0.6 * vn(vec2(along * 34.0, vWp.y * 150.0 + along * 20.0)) + 0.4 * vn(vec2(along * 170.0, vWp.y * 170.0)));
        float film = d * mix(speck, 1.0, smoothstep(0.25, 0.9, d)) * (0.7 + 0.3 * n);
        vec3 salt = mix(vec3(0.3, 0.31, 0.32), vec3(0.5, 0.51, 0.51), fine);
        diffuseColor.rgb = mix(diffuseColor.rgb, salt, film * 0.85);
        vGrime = film;
      }`)
      .replace('#include <common>', '#include <common>\nfloat vGrime = 0.0;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, vGrime);');
  };
  M.black = new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.62, metalness: 0.1 });
  M.under = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.95 });
  M.seam = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.8 });
  M.glass = new THREE.MeshStandardMaterial({ color: 0x06090d, roughness: 0.08, metalness: 0.7 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.86 });
  M.wheel = new THREE.MeshStandardMaterial({ color: 0xb4bbc1, roughness: 0.45, metalness: 0.55, side: THREE.DoubleSide });
  M.redOff = new THREE.MeshStandardMaterial({ color: 0x4a0507, roughness: 0.3 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0xa9b1b8, roughness: 0.42, metalness: 0.75 });
  M.rack = new THREE.MeshStandardMaterial({ color: 0x39424b, roughness: 0.5, metalness: 0.6 });
  M.alu = new THREE.MeshStandardMaterial({ color: 0xb9c1c8, roughness: 0.38, metalness: 0.8 });
  // snow holds more light than paint does at night: a little of the sky's glow is kept in it
  M.snow = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x7f9cc4, emissiveIntensity: 0 });
  M.slush = new THREE.MeshStandardMaterial({ color: 0xb9c2ca, roughness: 1 });
  M.plate = new THREE.MeshStandardMaterial({ color: 0xcfd5d8, roughness: 0.6 });
  M.red = new THREE.MeshStandardMaterial({ color: 0x5a0508, roughness: 0.25, emissive: 0xff1a12, emissiveIntensity: 0 });
  M.amber = new THREE.MeshStandardMaterial({ color: 0x6b3a05, roughness: 0.25, emissive: 0xff9210, emissiveIntensity: 0 });
  M.clear = new THREE.MeshStandardMaterial({ color: 0x9aa3aa, roughness: 0.2, metalness: 0.3 });
  M.head = new THREE.MeshStandardMaterial({ color: 0xc9d2d8, roughness: 0.15, metalness: 0.4, emissive: 0xfff3da, emissiveIntensity: 0 });
  M.dome = new THREE.MeshStandardMaterial({ color: 0x8a5208, roughness: 0.3, emissive: 0xffa21a, emissiveIntensity: 0 });
  M.hole = new THREE.MeshBasicMaterial({ color: 0x000000 });
}

// ------------------------------------------------------------------ textures drawn here
function treadTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 256);
  // v runs across the section: sidewall, shoulder, tread, shoulder, sidewall
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 26, 512, 6); g.fillRect(0, 224, 512, 6);          // sidewall ribs
  for (let x = 0; x < 512; x += 32) {                                                      // tread blocks
    g.fillStyle = '#c8c8c8';
    for (let r = 0; r < 4; r++) g.fillRect(x + (r % 2 ? 4 : 18), 84 + r * 23, 22, 18);
    g.fillStyle = '#3a3a3a';
    g.fillRect(x, 70, 6, 116);
  }
  g.fillStyle = '#2a2a2a'; [106, 129, 152].forEach((y) => g.fillRect(0, y, 512, 4));       // grooves round the tyre
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(9, 1);
  return t;
}
function letteringTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 640);
  g.fillStyle = '#1d242b';
  g.textBaseline = 'alphabetic';
  g.font = '800 330px Archivo, Arial, sans-serif';
  if ('fontStretch' in g) g.fontStretch = 'condensed';
  g.fillText('DK', 24, 330);
  g.font = '600 150px Archivo, Arial, sans-serif';
  if ('fontStretch' in g) g.fontStretch = 'normal';
  g.fillText('Services', 30, 540);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function blobTexture() {
  // the dark the van's weight puts on the snow: solid under the floor, soft past its edges
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512);
  g.filter = 'blur(20px)';
  g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(62, 66, 132, 380, 26); g.fill();
  g.filter = 'blur(7px)';
  g.beginPath(); g.roundRect(72, 78, 112, 356, 16); g.fill();
  const t = new THREE.CanvasTexture(c);
  return t;
}

// ------------------------------------------------------------------ pieces
const put = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
const box = (parent, w, h, d, mat, x, y, z, r = 0) => put(parent, r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const roundRect = (w, h, r) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
// a panel standing proud of a face: a rounded rectangle with a soft edge
const panel = (w, h, depth, r = 0.03, bevel = 0.006) => new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, r), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });

function shell() {
  const { top, len, rock, wheelR, axles } = VAN;
  const ra = 0.47, dy = wheelR - rock, dx = Math.sqrt(ra * ra - dy * dy), a0 = Math.atan2(-dy, dx);
  const s = new THREE.Shape();
  s.moveTo(0.04, rock);
  s.quadraticCurveTo(0, rock, 0, rock + 0.05);
  s.lineTo(0, top - 0.17);
  s.quadraticCurveTo(0, top - 0.02, 0.15, top);
  s.lineTo(3.72, top);
  s.quadraticCurveTo(4.08, top, 4.32, top - 0.13);
  s.lineTo(5.0, top - 0.88);
  s.quadraticCurveTo(5.1, top - 0.98, 5.32, top - 1.03);
  s.lineTo(5.7, top - 1.12);
  s.quadraticCurveTo(5.88, top - 1.17, len, top - 1.4);
  s.lineTo(len, rock + 0.12);
  s.quadraticCurveTo(len, rock, len - 0.1, rock);
  [axles[1], axles[0]].forEach((u) => { s.lineTo(u + dx, rock); s.absarc(u, wheelR, ra, a0, Math.PI - a0, false); });
  s.lineTo(0.04, rock);
  const b = 0.14;
  const g = new THREE.ExtrudeGeometry(s, { depth: VAN.w - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 7, curveSegments: 22 });
  g.translate(0, 0, -(VAN.w - b * 2) / 2);
  g.rotateY(Math.PI / 2);          // the drawing's length goes to -z, its thickness across to x
  g.computeVertexNormals();
  return g;
}

function tyreGeo() {
  const R = VAN.wheelR, pts = [];
  const prof = [[0.215, -0.118], [0.25, -0.128], [0.3, -0.131], [0.335, -0.124], [0.356, -0.108], [0.364, -0.09], [R, -0.06], [R, 0.06], [0.364, 0.09], [0.356, 0.108], [0.335, 0.124], [0.3, 0.131], [0.25, 0.128], [0.215, 0.118]];
  prof.forEach(([r, a]) => pts.push(new THREE.Vector2(r, a)));
  const g = new THREE.LatheGeometry(pts, 64);
  g.rotateZ(-Math.PI / 2);         // the axle lies along x, the outer face towards +x
  return g;
}
function rimGeo() {
  const pts = [[0.001, 0.07], [0.055, 0.072], [0.07, 0.05], [0.085, 0.03], [0.17, 0.012], [0.195, 0.03], [0.205, 0.085], [0.222, 0.1], [0.222, 0.118], [0.214, 0.118]].map(([r, a]) => new THREE.Vector2(r, a));
  const g = new THREE.LatheGeometry(pts, 48);
  g.rotateZ(-Math.PI / 2);
  return g;
}
function wheel(side) {
  const w = new THREE.Group();
  const tyre = new THREE.Mesh(tyreGeo(), M.tyre);
  w.add(tyre);
  w.add(new THREE.Mesh(rimGeo(), M.wheel));
  // the dark inside of the wheel, vents in the disc and the nuts
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.216, 0.216, 0.12, 32), M.under); back.rotation.z = Math.PI / 2; back.position.x = -0.065; w.add(back);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12), M.under); v.rotation.z = Math.PI / 2; v.position.set(0.024, Math.cos(a) * 0.135, Math.sin(a) * 0.135); w.add(v);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 6), M.rack); n.rotation.z = Math.PI / 2; n.position.set(0.062, Math.cos(a) * 0.052, Math.sin(a) * 0.052); w.add(n);
  }
  // snow packed in the lower rim and on the tread
  const pack = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 10, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), M.slush); pack.scale.set(0.4, 1, 1); pack.position.x = 0.03; w.add(pack);
  if (side < 0) w.scale.x = -1;
  return w;
}

function buildVan(opts) {
  const { top, len, rock, wheelR, axles, track } = VAN;
  const van = new THREE.Group();
  const Z = (zf) => -zf;

  // ---- body
  put(van, shell(), M.paint);
  box(van, 1.62, 0.62, 5.5, M.under, 0, 0.56, Z(2.95));            // the floor and wheel wells, so nothing shows through the arches
  axles.forEach((zf) => [-1, 1].forEach((sd) => {
    const w = wheel(sd); w.position.set(sd * track, wheelR, Z(zf)); van.add(w);
    // the arch lip
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.612, 0.013, 8, 48, Math.PI + 0.2), M.black);
    lip.geometry.rotateZ(-0.1); lip.rotation.y = Math.PI / 2; lip.position.set(sd * 0.999, wheelR, Z(zf)); van.add(lip);
  }));
  // mud flaps behind the rear wheels
  [-1, 1].forEach((sd) => box(van, 0.3, 0.3, 0.02, M.black, sd * 0.84, 0.31, Z(0.69)));

  // ---- the back
  const rear = new THREE.Group(); van.add(rear);
  if (opts.doors === 'open') {
    // the doorway: the plate lays the inside of the van over this
    put(rear, new THREE.PlaneGeometry(1.6, 1.84), M.hole, 0, 1.54, 0.004);
  } else {
    [-1, 1].forEach((sd) => {
      const d = put(rear, panel(0.788, 1.84, 0.018, 0.035), M.paint, sd * 0.4, 1.54, 0.0);
      // pressed panels, a few millimetres proud
      put(d, panel(0.6, 0.62, 0.006, 0.04, 0.004), M.paint, 0, 0.5, 0.02);
      put(d, panel(0.6, 0.86, 0.006, 0.04, 0.004), M.paint, 0, -0.36, 0.02);
      // hinges on the outer edge
      [-0.62, 0, 0.62].forEach((y) => { const h = put(rear, new THREE.CylinderGeometry(0.017, 0.017, 0.1, 10), M.black, sd * 0.822, 1.54 + y, 0.02); h.castShadow = true; });
    });
    // handle and lock on the right-hand door, by the centre seam
    box(rear, 0.05, 0.24, 0.04, M.black, 0.075, 1.2, 0.045, 0.012);
    box(rear, 0.075, 0.3, 0.012, M.seam, 0.075, 1.2, 0.03);
    // the lettering, top left
    const dec = put(rear, new THREE.PlaneGeometry(0.5, 0.3125), new THREE.MeshStandardMaterial({ map: letteringTexture(), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 }), -0.46, 2.06, 0.047);
    dec.renderOrder = 2;
  }
  // tail lamps: a tall cluster at each corner, red over amber over clear
  [-1, 1].forEach((sd) => {
    const x = sd * 0.892;
    box(rear, 0.135, 0.66, 0.07, M.black, x, 1.5, -0.012, 0.02);
    box(rear, 0.105, 0.34, 0.03, M.red, x, 1.635, 0.022, 0.012);
    box(rear, 0.105, 0.15, 0.03, M.amber, x, 1.375, 0.022, 0.012);
    box(rear, 0.105, 0.09, 0.03, M.clear, x, 1.24, 0.022, 0.012);
    box(rear, 0.14, 0.024, 0.085, M.snow, x, 1.842, -0.008, 0.01);         // snow on top of the cluster
    box(rear, 0.06, 0.035, 0.012, M.redOff, sd * 0.86, 0.4, 0.14);           // reflector in the bumper
  });
  box(rear, 0.34, 0.028, 0.02, M.redOff, 0, 2.52, 0.012, 0.008);             // high stop lamp, unlit
  // bumper with its step, the plate and its lamp
  box(rear, 1.98, 0.2, 0.2, M.black, 0, 0.4, 0.045, 0.035);
  box(rear, 1.3, 0.018, 0.15, M.rack, 0, 0.505, 0.06);
  box(rear, 0.31, 0.155, 0.012, M.plate, 0, 0.4, 0.148);
  box(rear, 0.34, 0.02, 0.03, M.black, 0, 0.49, 0.15);
  // snow lying on the bumper step
  const bs = box(rear, 1.84, 0.034, 0.13, M.snow, 0, 0.528, 0.07, 0.016);
  bs.scale.y = 1;

  // ---- the sides
  [-1, 1].forEach((sd) => {
    const side = new THREE.Group(); side.position.x = sd * 1.0; van.add(side);
    const seam = (zf0, y0, zf1, y1) => {
      const dz = zf1 - zf0, dyy = y1 - y0, l = Math.hypot(dz, dyy);
      const m = box(side, 0.008, l, 0.012, M.seam, sd * 0.0005, (y0 + y1) / 2, Z((zf0 + zf1) / 2));
      m.rotation.x = Math.atan2(dz, dyy) * (1);
    };
    // sliding door on the kerb side, front door on both
    if (sd > 0) { seam(2.02, 0.52, 2.02, 2.42); seam(3.3, 0.52, 3.3, 2.42); seam(2.02, 2.42, 3.3, 2.42); box(side, 0.012, 0.035, 0.16, M.black, sd * 0.012, 1.34, Z(3.14)); }
    seam(3.42, 0.52, 3.42, 2.44); seam(3.42, 2.44, 4.3, 2.44); seam(4.52, 0.86, 4.52, 1.62); seam(4.52, 1.62, 4.98, 1.66);
    box(side, 0.012, 0.035, 0.15, M.black, sd * 0.012, 1.4, Z(3.62));
    // a pressed line along the flank at shoulder height, which catches the light
    { const sw = box(side, 0.03, 0.03, 4.1, M.paint, sd * -0.006, 1.52, Z(2.2), 0.014); sw.scale.x = 0.8; }
    // rub strip along the flank, above the arches
    box(side, 0.02, 0.06, 2.5, M.black, sd * 0.006, 1.0, Z(2.98), 0.008);
    // the cab window
    const gw = new THREE.Shape();
    gw.moveTo(3.6, 1.72); gw.lineTo(4.86, 1.72); gw.lineTo(4.36, 2.3); gw.quadraticCurveTo(4.3, 2.36, 4.2, 2.36); gw.lineTo(3.66, 2.36); gw.quadraticCurveTo(3.6, 2.36, 3.6, 2.3); gw.lineTo(3.6, 1.72);
    const gg = new THREE.ShapeGeometry(gw, 8); gg.rotateY(Math.PI / 2);
    const gm = put(side, gg, M.glass, sd * 0.004, 0, 0); gm.material = M.glass.clone(); gm.material.side = THREE.DoubleSide;
    // mirror on its arm
    box(side, 0.16, 0.03, 0.03, M.black, sd * 0.08, 1.86, Z(4.5));
    box(side, 0.07, 0.26, 0.17, M.black, sd * 0.19, 1.92, Z(4.52), 0.025);
    box(side, 0.075, 0.02, 0.175, M.snow, sd * 0.19, 2.058, Z(4.52), 0.008);
    // side markers
    box(side, 0.012, 0.035, 0.09, M.amber, sd * 0.004, 1.06, Z(5.22));
    box(side, 0.012, 0.06, 0.05, M.amber, sd * -0.03, 1.375, Z(0.02));
  });

  // ---- the nose
  const nose = new THREE.Group(); van.add(nose);
  { // windscreen on its slope
    const a = new THREE.Vector3(0, top - 0.17, Z(4.36)), b2 = new THREE.Vector3(0, top - 0.84, Z(4.97));
    const l = a.distanceTo(b2), mid = a.clone().add(b2).multiplyScalar(0.5);
    const ws = put(nose, new RoundedBoxGeometry(1.66, l, 0.012, 2, 0.005), M.glass, mid.x, mid.y + 0.006, mid.z - 0.004);
    ws.rotation.x = Math.atan2(4.97 - 4.36, 0.67);   // its top leans back towards the roof
    // snow in the corner where the glass meets the bonnet, and a film of it on the bonnet
    box(nose, 1.7, 0.05, 0.2, M.snow, 0, top - 0.93, Z(5.07), 0.022);
    const bon = box(nose, 1.56, 0.03, 0.42, M.snow, 0, top - 1.068, Z(5.5), 0.014); bon.rotation.x = 0.235;
  }
  [-1, 1].forEach((sd) => {
    box(nose, 0.34, 0.2, 0.06, M.head, sd * 0.74, 1.3, Z(len - 0.02), 0.02);
    box(nose, 0.1, 0.07, 0.05, M.amber, sd * 0.93, 1.3, Z(len - 0.05), 0.012);
  });
  box(nose, 1.08, 0.26, 0.05, M.black, 0, 1.27, Z(len - 0.01), 0.02);
  box(nose, 1.98, 0.3, 0.24, M.black, 0, 0.5, Z(len - 0.02), 0.05);
  box(nose, 0.31, 0.155, 0.012, M.plate, 0, 0.5, Z(len + 0.103));

  // ---- the roof: rack, ladder, beacon, and the snow that has settled on all of it
  const roof = new THREE.Group(); van.add(roof);
  const ry = top + 0.2;
  const bars = [0.38, 1.9, 3.42];
  bars.forEach((zf) => {
    box(roof, 2.02, 0.045, 0.06, M.rack, 0, ry, Z(zf), 0.012);
    [-1, 1].forEach((sd) => { box(roof, 0.05, 0.2, 0.06, M.rack, sd * 0.86, top + 0.09, Z(zf), 0.01); box(roof, 0.12, 0.02, 0.1, M.rack, sd * 0.86, top + 0.006, Z(zf)); });
    box(roof, 1.9, 0.03, 0.066, M.snow, 0, ry + 0.034, Z(zf), 0.014);
  });
  [-1, 1].forEach((sd) => {
    box(roof, 0.045, 0.045, 3.26, M.rack, sd * 0.99, ry, Z(1.9), 0.012);
    box(roof, 0.05, 0.026, 3.1, M.snow, sd * 0.99, ry + 0.032, Z(1.9), 0.012);
  });
  // the ladder lies on the bars, on the kerb side, inside the roof's length
  [0.36, 0.72].forEach((x) => {
    box(roof, 0.03, 0.085, 3.24, M.alu, x, ry + 0.066, Z(1.84), 0.006);
    box(roof, 0.036, 0.024, 3.2, M.snow, x, ry + 0.118, Z(1.84), 0.01);
  });
  for (let zf = 0.42; zf < 3.4; zf += 0.3) { const r = put(roof, new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8), M.alu, 0.54, ry + 0.066, Z(zf)); r.rotation.z = Math.PI / 2; }
  // beacon on the rear bar
  put(roof, new THREE.CylinderGeometry(0.075, 0.085, 0.04, 20), M.black, 0, ry + 0.042, Z(0.38));
  put(roof, new THREE.CylinderGeometry(0.062, 0.066, 0.085, 20), M.dome, 0, ry + 0.104, Z(0.38));
  const cap = put(roof, new THREE.SphereGeometry(0.062, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.dome, 0, ry + 0.146, Z(0.38));
  cap.scale.y = 0.6;
  // snow on the roof: one settled sheet, thinner at the edges, with a few drifted lumps
  const sheet = new THREE.ExtrudeGeometry(roundRect(1.6, 3.62, 0.18), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.09, bevelSegments: 5, curveSegments: 10 });
  sheet.rotateX(-Math.PI / 2);
  put(roof, sheet, M.snow, 0, top + 0.002, Z(1.84));
  const r = rnd(7);
  for (let i = 0; i < 16; i++) {
    const lump = put(roof, new THREE.SphereGeometry(1, 14, 8), M.snow, (r() - 0.5) * 1.3, top + 0.05, Z(0.3 + r() * 3.2));
    lump.scale.set(0.22 + r() * 0.3, 0.03 + r() * 0.04, 0.3 + r() * 0.5);
  }
  return van;
}

// ------------------------------------------------------------------ the scene and its lights
let renderer, scene, cam3, lights, env, vans = {}, blob;
function envMap() {
  // what the paint and glass reflect: a night sky, a paler horizon, snow underfoot, and the work lamp up ahead
  const s = new THREE.Scene();
  const g = new THREE.SphereGeometry(50, 32, 16);
  const col = [];
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    const c = new THREE.Color();
    if (y > 0) c.setRGB(0.012 + 0.05 * (1 - y) ** 3, 0.022 + 0.085 * (1 - y) ** 3, 0.05 + 0.15 * (1 - y) ** 3);
    else c.setRGB(0.045, 0.07, 0.11).multiplyScalar(1 + y * 0.5);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.6, 2.1), side: THREE.DoubleSide }));
  lamp.position.set(10, 5, -40); lamp.lookAt(0, 1, 0); s.add(lamp);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.085, 0.16), side: THREE.DoubleSide }));
  sky.position.set(-10, 40, 20); sky.lookAt(0, 0, 0); s.add(sky);
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return t;
}

async function init() {
  await document.fonts.load('800 100px Archivo'); await document.fonts.load('600 100px Archivo');
  const canvas = document.getElementById('c');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  makeMaterials();
  M.tyre = M.rubber.clone(); M.tyre.bumpMap = treadTexture(); M.tyre.bumpScale = 4;
  scene = new THREE.Scene();
  env = envMap();
  cam3 = new THREE.PerspectiveCamera();
  lights = {
    hemi: new THREE.HemisphereLight(0x5a7fb8, 0x22344f, 1),
    moon: new THREE.DirectionalLight(0x9fbbe6, 1),
    work: new THREE.PointLight(0xffc98a, 1, 0, 2),
    fill: new THREE.PointLight(0x7fa0d0, 1, 0, 2),
    beacon: new THREE.PointLight(0xffa326, 1, 0, 2),
    hazL: new THREE.PointLight(0xff9a1a, 1, 0, 2), hazR: new THREE.PointLight(0xff9a1a, 1, 0, 2),
    tailL: new THREE.PointLight(0xff2a1a, 1, 0, 2), tailR: new THREE.PointLight(0xff2a1a, 1, 0, 2),
  };
  lights.moon.position.set(-7, 11, 8);
  lights.moon.castShadow = true; lights.moon.shadow.mapSize.set(2048, 2048);
  Object.assign(lights.moon.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 });
  lights.moon.shadow.bias = -0.0015; lights.moon.shadow.radius = 5;
  lights.moon.target.position.set(0, 1, -3);
  scene.add(lights.moon.target);
  lights.work.position.set(2.35, 2.2, -11.6);
  lights.fill.position.set(6, 2.5, 6);
  // the lamp is on the rear bar; its light is taken from just behind the doors, so it washes down them
  lights.beacon.position.set(0, VAN.top + 0.42, 0.16);
  lights.hazL.position.set(-0.9, 1.375, 0.32); lights.hazR.position.set(0.9, 1.375, 0.32);
  lights.tailL.position.set(-0.9, 1.63, 0.5); lights.tailR.position.set(0.9, 1.63, 0.5);
  Object.values(lights).forEach((l) => scene.add(l));
  // the dark under the van
  blob = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.4), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, opacity: 0.9, depthWrite: false, color: 0x000000 }));
  blob.material.alphaMap = blob.material.map; blob.material.map = null;
  blob.rotation.x = -Math.PI / 2; blob.position.set(0.08, 0.004, -2.95); blob.renderOrder = -1;
  scene.add(blob);
  window.__v = { renderer, scene, lights, M, blob, THREE };
  // size the picture once and let the page show a frame of it: the first frame after a resize is presented
  // at the old size, which would spoil the first photograph
  renderer.setSize(W * SCALE, H * SCALE, false);
  renderer.render(scene, cam3);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return true;
}

function vanFor(opts) {
  const key = opts.doors === 'open' ? 'open' : 'shut';
  if (!vans[key]) {
    vans[key] = buildVan(opts);
    vans[key].traverse((o) => { if (o.isMesh && o.material !== M.hole) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(vans[key]);
  }
  Object.entries(vans).forEach(([k, v]) => { v.visible = k === key; });
}

// job: { cam: { x, y, z, yaw, f, ox, oy }, pass: 'base' | 'beacon' | 'haz', head, doors, scale }
window.renderVan = (job) => {
  const { cam, pass } = job;
  vanFor(job);
  // scene.mjs's camera: it stands at (x, y, z), turns by yaw about the vertical (positive towards +x), and its
  // picture has focal length f and centre (ox, oy), in plate pixels
  cam3.position.set(cam.x, cam.y, -cam.z);
  cam3.rotation.set(0, (-(cam.yaw || 0) * Math.PI) / 180, 0);
  cam3.updateMatrixWorld(true);
  const n = 0.2, far = 120;
  cam3.projectionMatrix.makePerspective((-cam.ox * n) / cam.f, ((W - cam.ox) * n) / cam.f, (cam.oy * n) / cam.f, (-(H - cam.oy) * n) / cam.f, n, far);
  cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert();

  const L = lights, off = () => Object.values(L).forEach((l) => { l.intensity = 0; });
  off();
  const base = pass === 'base';
  scene.environment = base ? env : null;
  scene.environmentIntensity = 1.0;
  blob.visible = base;
  M.red.emissiveIntensity = 0; M.amber.emissiveIntensity = 0; M.head.emissiveIntensity = 0; M.dome.emissiveIntensity = 0; M.snow.emissiveIntensity = 0;
  renderer.toneMappingExposure = 1;
  if (base) {
    L.hemi.intensity = 0.75; L.moon.intensity = 0.5; L.work.intensity = 62; L.fill.intensity = 7;
    L.tailL.intensity = L.tailR.intensity = 0.035;
    M.red.emissiveIntensity = 0.55;
    M.dome.emissiveIntensity = 0.12;
    M.snow.emissiveIntensity = 0.13;
    if (job.head) M.head.emissiveIntensity = 6;
  } else if (pass === 'beacon') {
    L.beacon.intensity = 6.5;
    M.dome.emissiveIntensity = 5;
  } else if (pass === 'haz') {
    L.hazL.intensity = L.hazR.intensity = 0.16;
    M.amber.emissiveIntensity = 5;
  }
  renderer.render(scene, cam3);
  return true;
};
// the finished picture, handed to the photographer as a file (a screenshot of a canvas this size is not reliable)
window.saveVan = (name) => new Promise((done) => {
  renderer.domElement.toBlob((b) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove();
    done(true);
  }, 'image/png');
});
window.vanReady = init();
