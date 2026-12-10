// The hexagon stage. One shape, read three ways as the visitor scrolls:
// a benzene ring, a steel hex nut with a torque stripe, then a loop of six gates.
// Scrolling stays native. The section is tall, the stage is position: sticky, and
// this file only reads how far through the section we are.

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const TAU = Math.PI * 2;
const R = 1.5; // circumradius of the hexagon, in scene units
const PALE = 0xe6eeec;
const MARK = 0xffd21f;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Corner i, clockwise from the top.
const corner = (i, r = R) => {
  const a = Math.PI / 2 - (i * TAU) / 6;
  return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
};

class Helix extends THREE.Curve {
  constructor(radius, height, turns) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return target.set(Math.cos(a) * this.radius, Math.sin(a) * this.radius, (t - 0.5) * this.height);
  }
}

function rod(from, to, radius, material) {
  const len = from.distanceTo(to);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 12), material);
  mesh.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, 0);
  mesh.rotation.z = Math.atan2(to.y - from.y, to.x - from.x) - Math.PI / 2;
  mesh.scale.y = len;
  return mesh;
}

export function mountHex(section) {
  const stage = section.querySelector(".hex-stage");
  const canvas = section.querySelector(".hex-canvas");
  const steps = Array.from(section.querySelectorAll(".hex-step"));
  const labels = Array.from(section.querySelectorAll(".hex-labels li"));
  const labelBox = section.querySelector(".hex-labels");
  const gateItems = Array.from(section.querySelectorAll(".gate-list li"));
  const dots = Array.from(section.querySelectorAll(".hex-progress i"));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 6);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  const root = new THREE.Group();
  scene.add(root);

  /* 1. The line drawing: six edges, plus the three double bonds of benzene. */
  const lineMat = new THREE.MeshBasicMaterial({ color: PALE, transparent: true, toneMapped: false });
  const ring = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    ring.add(rod(corner(i), corner(i + 1), 0.032, lineMat));
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), lineMat);
    joint.position.set(corner(i).x, corner(i).y, 0);
    ring.add(joint);
  }
  root.add(ring);

  const bondMat = new THREE.MeshBasicMaterial({ color: PALE, transparent: true, toneMapped: false });
  const bonds = new THREE.Group();
  for (const i of [0, 2, 4]) {
    const a = corner(i, R * 0.79);
    const b = corner(i + 1, R * 0.79);
    bonds.add(rod(a.clone().lerp(b, 0.14), a.clone().lerp(b, 0.86), 0.032, bondMat));
  }
  root.add(bonds);

  /* 2. The nut. */
  const BEVEL = 0.07;
  const DEPTH = 0.9;
  const HOLE = 0.72;
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const v = corner(i, R - BEVEL);
    if (i === 0) shape.moveTo(v.x, v.y);
    else shape.lineTo(v.x, v.y);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, HOLE, 0, TAU, true);
  shape.holes.push(hole);

  const nutGeo = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 4,
    curveSegments: 72,
  });
  nutGeo.center();
  const steel = new THREE.MeshStandardMaterial({ color: 0xb4bfc4, metalness: 1, roughness: 0.24 });
  const threadSteel = new THREE.MeshStandardMaterial({ color: 0x8f9a9f, metalness: 1, roughness: 0.45 });
  const paint = new THREE.MeshBasicMaterial({ color: MARK, toneMapped: false });

  const nut = new THREE.Group(); // scaled along z to grow out of the drawing
  const spin = new THREE.Group(); // turned about its own axis, like tightening
  nut.add(spin);
  spin.add(new THREE.Mesh(nutGeo, steel));
  spin.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(HOLE - BEVEL + 0.01, DEPTH + BEVEL, 7), 420, 0.04, 6), threadSteel));

  // Torque stripe: a line of paint from the hole, across the face, over the edge and down one flat.
  const apothem = (R - BEVEL) * Math.cos(TAU / 12) + BEVEL;
  const top = DEPTH / 2 + BEVEL;
  const faceLen = apothem - BEVEL - (HOLE + 0.02);
  const stripeFaceGeo = new THREE.BoxGeometry(faceLen, 0.22, 0.02);
  stripeFaceGeo.translate(faceLen / 2, 0, 0);
  const stripeFace = new THREE.Mesh(stripeFaceGeo, paint);
  stripeFace.position.set(HOLE + 0.02, 0, top + 0.008);
  const stripeEdge = new THREE.Mesh(new THREE.BoxGeometry(BEVEL * 1.5, 0.22, 0.02), paint);
  stripeEdge.position.set(apothem - BEVEL / 2 + 0.006, 0, top - BEVEL / 2 + 0.006);
  stripeEdge.rotation.y = Math.PI / 4;
  const stripeSideGeo = new THREE.BoxGeometry(0.02, 0.22, DEPTH);
  stripeSideGeo.translate(0, 0, -DEPTH / 2);
  const stripeSide = new THREE.Mesh(stripeSideGeo, paint);
  stripeSide.position.set(apothem + 0.008, 0, DEPTH / 2);
  const stripe = new THREE.Group();
  stripe.add(stripeFace, stripeEdge, stripeSide);
  stripe.rotation.z = TAU / 3; // a flat that faces the viewer once the nut has turned
  spin.add(stripe);
  root.add(nut);

  /* 3. The loop: six nodes, and an edge that fills in as each gate is passed. */
  const nodes = [];
  const fills = [];
  const nodeGeo = new THREE.SphereGeometry(0.105, 28, 18);
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: PALE, toneMapped: false });
    const node = new THREE.Mesh(nodeGeo, mat);
    node.position.set(corner(i).x, corner(i).y, 0.02);
    root.add(node);
    nodes.push(node);

    const from = corner(i);
    const to = corner(i + 1);
    const geo = new THREE.CylinderGeometry(0.05, 0.05, 1, 12);
    geo.translate(0, 0.5, 0);
    const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: MARK, toneMapped: false }));
    fill.position.set(from.x, from.y, 0.01);
    fill.rotation.z = Math.atan2(to.y - from.y, to.x - from.x) - Math.PI / 2;
    fill.userData.len = from.distanceTo(to);
    root.add(fill);
    fills.push(fill);
  }
  const pale = new THREE.Color(PALE);
  const mark = new THREE.Color(MARK);

  /* Sizing. The ring always fits, with room left for the labels around it. */
  let ringPx = 0;
  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const fill = w < 560 ? 0.6 : 0.56; // share of the short side taken by the ring
    const visibleShort = (2 * R) / fill;
    const visibleHeight = aspect >= 1 ? visibleShort : visibleShort / aspect;
    camera.position.z = visibleHeight / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();

    ringPx = (R / visibleHeight) * h;
    const gap = w < 560 ? 16 : 30;
    labels.forEach((li, i) => {
      const a = Math.PI / 2 - (i * TAU) / 6;
      const cx = Math.cos(a);
      const sy = Math.sin(a);
      li.style.left = `${w / 2 + cx * (ringPx + gap)}px`;
      li.style.top = `${h / 2 - sy * (ringPx + gap)}px`;
      li.dataset.side = cx > 0.1 ? "right" : cx < -0.1 ? "left" : sy > 0 ? "top" : "bottom";
    });
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* Scroll progress drives everything. */
  let lastStep = -1;
  let lastGate = -2;
  function frame(time) {
    const rect = section.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    const p = span > 0 ? clamp01(-rect.top / span) : 0;
    const t = time / 1000;

    const grow = ramp(0.2, 0.38, p); // drawing becomes steel
    const flat = ramp(0.6, 0.76, p); // steel becomes drawing again
    const solid = grow * (1 - flat);

    // Benzene: the double bonds retract as the ring thickens.
    const bondsOn = 1 - ramp(0.17, 0.27, p);
    bonds.visible = bondsOn > 0.01;
    bondMat.opacity = bondsOn;
    bonds.scale.setScalar(0.86 + 0.14 * bondsOn);

    // The outline hides while the nut is solid and returns for the loop.
    const lineOn = Math.max(1 - ramp(0.24, 0.34, p), ramp(0.68, 0.76, p));
    ring.visible = lineOn > 0.01;
    lineMat.opacity = lineOn;

    // Nut: grows out of the page, tips back onto the bench, gets tightened half a turn.
    nut.visible = solid > 0.004;
    nut.scale.z = Math.max(solid, 0.004);
    spin.rotation.z = -Math.PI * ramp(0.26, 0.6, p);
    root.rotation.x = -1.02 * solid;
    root.rotation.y = Math.sin(t * 0.5) * 0.1 * (1 - grow) + 0.22 * solid;
    root.position.y = 0.12 * solid;

    // Paint the torque stripe once the nut has stopped turning.
    const painted = ramp(0.45, 0.53, p) * (1 - ramp(0.6, 0.64, p));
    stripe.visible = painted > 0.01;
    stripeFace.scale.x = Math.max(ramp(0, 0.6, painted), 0.001);
    const over = ramp(0.6, 1, painted);
    stripeEdge.visible = over > 0.02;
    stripeSide.visible = over > 0.02;
    stripeSide.scale.z = Math.max(over, 0.001);

    // Loop: the yellow line travels corner to corner as the visitor scrolls.
    const loopOn = ramp(0.72, 0.8, p);
    const gate = clamp01((p - 0.8) / 0.17) * 6;
    for (let i = 0; i < 6; i++) {
      const node = nodes[i];
      node.visible = loopOn > 0.01;
      const passed = gate >= i && loopOn > 0.9;
      node.scale.setScalar(loopOn * (passed ? 1.25 : 1));
      node.material.color.copy(passed ? mark : pale);
      const f = clamp01(gate - i);
      fills[i].visible = f > 0.001 && loopOn > 0.5;
      fills[i].scale.y = Math.max(f * fills[i].userData.len, 0.001);
    }

    renderer.render(scene, camera);

    // DOM side: which paragraph is showing, which gate is lit.
    const step = p < 0.29 ? 0 : p < 0.67 ? 1 : 2;
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach((el, i) => el.classList.toggle("is-on", i === step));
      dots.forEach((el, i) => el.classList.toggle("is-on", i === step));
      labelBox.classList.toggle("is-on", step === 2);
    }
    const gateIndex = step === 2 && loopOn > 0.9 ? Math.min(5, Math.floor(gate)) : -1;
    const allDone = gate >= 6;
    const gateKey = allDone ? 6 : gateIndex;
    if (gateKey !== lastGate) {
      lastGate = gateKey;
      gateItems.forEach((el, i) => el.classList.toggle("is-passed", gateIndex >= i));
      labels.forEach((el, i) => el.classList.toggle("is-passed", gateIndex >= i));
    }
  }

  let raf = 0;
  let visible = false;
  const tick = (time) => {
    frame(time);
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && !raf) raf = requestAnimationFrame(tick);
  }).observe(section);

  frame(performance.now());
  stage.classList.add("is-ready");
}
