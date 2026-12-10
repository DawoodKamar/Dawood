// The persistent object: a physically lit flip placard, mounted to DOM anchors.
// One fixed canvas. World units are CSS pixels at z = 0, so DOM rects map 1:1.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { FACES } from '../data';
import { drawFace, drawShadow } from './faces';

export type GL = ReturnType<typeof createGL>;

type AnchorRec = { el: HTMLElement; arrive: number };

const HALFTONE_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uCell;
  uniform vec2 uMouse;
  uniform float uLens;
  uniform float uGrow;
  varying vec2 vUv;
  void main() {
    vec2 px = vUv * uSize;
    // 45 degree screen, like the diamond
    vec2 g = vec2(px.x + px.y, px.y - px.x) * 0.70710678 / uCell;
    vec2 id = floor(g) + 0.5;
    vec2 cpx = vec2(id.x - id.y, id.x + id.y) * 0.70710678 * uCell;
    vec2 cuv = cpx / uSize;
    vec4 t = texture2D(uMap, cuv);
    float inside = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
    float lum = dot(t.rgb, vec3(0.299, 0.587, 0.114));
    float ink = (1.0 - lum) * t.a * inside;
    ink = smoothstep(0.10, 0.90, ink);
    ink = max(ink, 0.055 * t.a * inside);
    float r = sqrt(ink) * 0.735 * uGrow;
    float d = length(g - id);
    float aa = 1.1 / uCell;
    float dotA = (1.0 - smoothstep(r - aa, r + aa, d)) * step(0.001, r);

    // inspection lens: a diamond around the cursor shows the photograph itself
    vec2 dm = abs(px - uMouse);
    float ld = dm.x + dm.y;
    float lens = (1.0 - smoothstep(uLens - 1.0, uLens + 1.0, ld)) * step(1.0, uLens);
    vec4 photo = texture2D(uMap, vUv);
    float ring = smoothstep(uLens - 5.0, uLens - 3.5, ld) * (1.0 - smoothstep(uLens - 1.0, uLens + 1.0, ld)) * step(1.0, uLens);

    vec3 col = mix(vec3(0.0), photo.rgb, lens);
    float a = mix(dotA, photo.a, lens);
    col = mix(col, vec3(0.0), ring);
    a = max(a, ring);
    gl_FragColor = vec4(col * a, a);
  }
`;

const HALFTONE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function halfShape(c = 0.075) {
  const k = Math.SQRT1_2;
  const sh = new THREE.Shape();
  sh.moveTo(-1 + 0.3536 * c, 0);
  sh.quadraticCurveTo(-1 + 0.5 * c * k, 0.5 * c * k, -1 + c * k, c * k);
  sh.lineTo(-c * k, 1 - c * k);
  sh.quadraticCurveTo(0, 1, c * k, 1 - c * k);
  sh.lineTo(1 - c * k, c * k);
  sh.quadraticCurveTo(1 - 0.5 * c * k, 0.5 * c * k, 1 - 0.3536 * c, 0);
  sh.lineTo(-1 + 0.3536 * c, 0);
  return sh;
}

function fullShape(c = 0.075, s = 1) {
  const k = Math.SQRT1_2;
  const sh = new THREE.Shape();
  sh.moveTo(-s + c * k, -c * k);
  sh.quadraticCurveTo(-s, 0, -s + c * k, c * k);
  sh.lineTo(-c * k, s - c * k);
  sh.quadraticCurveTo(0, s, c * k, s - c * k);
  sh.lineTo(s - c * k, c * k);
  sh.quadraticCurveTo(s, 0, s - c * k, -c * k);
  sh.lineTo(c * k, -s + c * k);
  sh.quadraticCurveTo(0, -s, -c * k, -s + c * k);
  sh.lineTo(-s + c * k, -c * k);
  return sh;
}

function setUV(geo: THREE.BufferGeometry, mirrorV = false) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = (x + 1) / 2;
    uv[i * 2 + 1] = ((mirrorV ? -y : y) + 1) / 2;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function createGL(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  (scene as any).environmentIntensity = 0.5;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(26, 1, 10, 20000);
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(-0.55, 0.9, 1.3);
  scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.62));

  let W = 1;
  let H = 1;
  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const dist = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, dist);
    camera.near = dist / 20;
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
  }

  // ----- placard -----
  const root = new THREE.Group(); // position + size from the DOM
  const tilt = new THREE.Group(); // cursor, scroll and slam
  root.add(tilt);
  scene.add(root);
  root.visible = false;

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: (THREE.CanvasTexture | null)[] = FACES.map(() => null);
  let wearImg: CanvasImageSource | null = null;
  function tex(i: number) {
    if (!textures[i]) {
      const t = new THREE.CanvasTexture(drawFace(FACES[i], wearImg));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      textures[i] = t;
    }
    return textures[i]!;
  }

  const faceMat = () =>
    new THREE.MeshPhysicalMaterial({
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.4,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.42,
      emissive: 0xffffff,
      emissiveIntensity: 0.34,
    });
  const paint = (m: THREE.MeshPhysicalMaterial, t: THREE.Texture) => {
    m.map = t;
    m.emissiveMap = t;
    m.needsUpdate = true;
  };

  const topGeo = setUV(new THREE.ShapeGeometry(halfShape(), 10));
  const botGeo = setUV(new THREE.ShapeGeometry(halfShape(), 10).rotateZ(Math.PI));
  const backGeo = setUV(new THREE.ShapeGeometry(halfShape(), 10), true);

  const matTop = faceMat();
  const matBot = faceMat();
  const matLeafF = faceMat();
  const matLeafB = faceMat();
  matLeafB.side = THREE.BackSide;

  const topStatic = new THREE.Mesh(topGeo, matTop);
  const botStatic = new THREE.Mesh(botGeo, matBot);
  tilt.add(topStatic, botStatic);

  const leaf = new THREE.Group();
  leaf.position.z = 0.012;
  const leafF = new THREE.Mesh(topGeo, matLeafF);
  leafF.position.z = 0.004;
  const leafB = new THREE.Mesh(backGeo, matLeafB);
  leafB.position.z = -0.004;
  leaf.add(leafF, leafB);
  leaf.visible = false;
  tilt.add(leaf);

  // aluminium holder behind the plates
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 1, roughness: 0.34, envMapIntensity: 1.25 });
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(fullShape(0.1, 1.055), { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 }),
    metal,
  );
  frame.position.z = -0.075;
  tilt.add(frame);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 1.9, 12), metal);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.z = 0.01;
  tilt.add(hinge);
  for (const x of [-0.62, 0, 0.62]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.13, 12), metal);
    k.rotation.z = Math.PI / 2;
    k.position.set(x, 0, 0.012);
    tilt.add(k);
  }
  const shadowTex = new THREE.CanvasTexture(drawShadow());
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.36, depthWrite: false, color: 0x000000 }),
  );
  shadow.renderOrder = -1;
  root.add(shadow);

  // ----- face state + flips -----
  let cur = 0;
  let target = 0;
  let flipping = false;
  let onFlip: ((i: number) => void) | null = null;
  const spring = { x: 0, v: 0 };

  function showStatic(i: number) {
    paint(matTop, tex(i));
    paint(matBot, tex(i));
  }
  showStatic(0);

  function runFlip() {
    if (flipping || cur === target) return;
    const from = cur;
    const to = target;
    const forward = to > from || (from === FACES.length - 1 && to === 0);
    flipping = true;
    const a = { v: 0 };
    const hurry = Math.abs(target - cur) > 1;
    if (forward) {
      // top leaf falls forward and down
      paint(matLeafF, tex(from));
      paint(matLeafB, tex(to));
      paint(matTop, tex(to));
      leaf.rotation.x = 0;
    } else {
      // bottom leaf lifts back up
      paint(matLeafF, tex(to));
      paint(matLeafB, tex(from));
      paint(matBot, tex(to));
      leaf.rotation.x = Math.PI;
    }
    leaf.visible = true;
    const set = () => {
      leaf.rotation.x = forward ? a.v * Math.PI : (1 - a.v) * Math.PI;
    };
    const tl = gsap.timeline({
      onComplete() {
        if (forward) paint(matBot, tex(to));
        else paint(matTop, tex(to));
        leaf.visible = false;
        cur = to;
        flipping = false;
        if (cur !== target) runFlip();
      },
    });
    const d = hurry ? 0.5 : 1;
    tl.to(a, { v: 1, duration: 0.44 * d, ease: 'power2.in', onUpdate: set })
      .add(() => {
        spring.v += forward ? 2.6 : -2.6;
        onFlip?.(to);
      })
      .to(a, { v: 0.93, duration: 0.09 * d, ease: 'power1.out', onUpdate: set })
      .to(a, { v: 1, duration: 0.11 * d, ease: 'power2.in', onUpdate: set });
  }

  function flipTo(i: number) {
    if (i === target) return;
    target = i;
    runFlip();
  }
  function setFace(i: number) {
    target = cur = i;
    showStatic(i);
  }

  // ----- halftone portrait -----
  let portraitEl: HTMLElement | null = null;
  let portraitMesh: THREE.Mesh | null = null;
  const portraitUniforms = {
    uMap: { value: null as THREE.Texture | null },
    uSize: { value: new THREE.Vector2(1, 1) },
    uCell: { value: 9 },
    uMouse: { value: new THREE.Vector2(-9999, -9999) },
    uLens: { value: 0 },
    uGrow: { value: 1 },
  };
  const portraitState = { cell: 9, grow: 1, lens: 0 };

  function setPortrait(el: HTMLElement | null, src?: string) {
    portraitEl = el;
    if (!el) {
      if (portraitMesh) portraitMesh.visible = false;
      return Promise.resolve();
    }
    if (portraitMesh) {
      portraitMesh.visible = true;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      new THREE.TextureLoader().load(
        src!,
        (t) => {
          t.colorSpace = THREE.NoColorSpace;
          t.minFilter = THREE.LinearFilter;
          t.generateMipmaps = false;
          portraitUniforms.uMap.value = t;
          const mat = new THREE.ShaderMaterial({
            uniforms: portraitUniforms,
            vertexShader: HALFTONE_VERT,
            fragmentShader: HALFTONE_FRAG,
            transparent: true,
            premultipliedAlpha: true,
            depthTest: false,
            depthWrite: false,
          });
          portraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
          portraitMesh.renderOrder = -2;
          scene.add(portraitMesh);
          resolve();
        },
        undefined,
        () => resolve(),
      );
    });
  }

  // ----- anchors -----
  let anchors: AnchorRec[] = [];
  function bind(list: HTMLElement[]) {
    anchors = list.map((el) => ({ el, arrive: Number(el.dataset.arrive || 0.7) }));
    if (anchors.length) {
      const f = Number(anchors[0].el.dataset.face || 0);
      if (!root.visible) setFace(f);
    }
    snap = true;
  }

  const pointer = { x: -9999, y: -9999, has: false };
  const state = { x: 0, y: 0, s: 100, rx: 0, ry: 0, spin: 0 };
  let snap = true;
  let scrollVel = 0;
  let visible = false;
  let lastRender = 0;
  const ease = (t: number) => t * t * (3 - 2 * t);

  function setVisible(v: boolean, slam = true) {
    visible = v;
    if (v && slam) spring.v += 3.4;
  }

  function update(time: number, dtMs: number) {
    const dt = Math.min(0.05, dtMs / 1000 || 0.016);
    const vh = window.innerHeight;
    let active = false;

    if (anchors.length && visible) {
      // which mount owns the placard right now: a mount takes over while it
      // travels from the bottom edge of the viewport to its arrival line
      let idx = 0;
      let p = 1;
      for (let i = 1; i < anchors.length; i++) {
        const r = anchors[i].el.getBoundingClientRect();
        if (r.width === 0) continue;
        const cy = r.top + r.height / 2;
        const startY = vh + r.height / 2;
        const pi = Math.min(1, Math.max(0, (startY - cy) / (startY - anchors[i].arrive * vh)));
        if (pi > 0) {
          idx = i;
          p = pi;
        }
      }
      const rb = anchors[idx].el.getBoundingClientRect();
      let tx = rb.left + rb.width / 2;
      let ty = rb.top + rb.height / 2;
      let ts = rb.width / 2;
      let spin = 0;
      let face = Number(anchors[idx].el.dataset.face || 0);
      if (idx > 0 && p < 1) {
        const ra = anchors[idx - 1].el.getBoundingClientRect();
        const e = ease(p);
        const ay = Math.max(-ra.height, Math.min(vh + ra.height, ra.top + ra.height / 2));
        tx = (ra.left + ra.width / 2) * (1 - e) + tx * e;
        ty = ay * (1 - e) + ty * e;
        ts = (ra.width / 2) * (1 - e) + ts * e;
        spin = Math.sin(e * Math.PI);
        if (p < 0.5) face = Number(anchors[idx - 1].el.dataset.face || 0);
      }
      if (snap) {
        state.x = tx;
        state.y = ty;
        state.s = ts;
        setFace(face);
        snap = false;
      } else {
        const k = 1 - Math.pow(0.0006, dt);
        state.x += (tx - state.x) * k;
        state.y += (ty - state.y) * k;
        state.s += (ts - state.s) * k;
        flipTo(face);
      }
      state.spin += (spin - state.spin) * (1 - Math.pow(0.002, dt));

      root.position.set(state.x - W / 2, H / 2 - state.y, 0);
      root.scale.setScalar(Math.max(0.001, state.s));
      active = state.y > -state.s * 1.6 && state.y < vh + state.s * 1.6;
      root.visible = true;

      // tilt toward the pointer, lean with scroll, wobble after a slam
      let gx = 0;
      let gy = 0;
      if (pointer.has) {
        gx = Math.max(-1, Math.min(1, (pointer.x - state.x) / (W * 0.5)));
        gy = Math.max(-1, Math.min(1, (pointer.y - state.y) / (vh * 0.5)));
      }
      const idleY = Math.sin(time * 0.7) * 0.05;
      const idleX = Math.cos(time * 0.53) * 0.03;
      const k2 = 1 - Math.pow(0.02, dt);
      state.ry += (gx * 0.42 + idleY - state.ry) * k2;
      state.rx += (gy * 0.3 + idleX + Math.max(-0.5, Math.min(0.5, scrollVel * 0.012)) - state.rx) * k2;
      spring.v += (-spring.x * 150 - spring.v * 9) * dt;
      spring.x += spring.v * dt;
      tilt.rotation.set(state.rx + spring.x * 0.16 - state.spin * 0.5, state.ry + state.spin * 0.95, state.spin * 0.42);

      shadow.position.set(0.085 - state.ry * 0.12, -0.125 + state.rx * 0.1, -0.5);
    } else {
      root.visible = false;
    }
    scrollVel *= Math.pow(0.02, dt);

    // portrait plane follows its DOM slot
    let pActive = false;
    if (portraitMesh && portraitEl && visible) {
      const r = portraitEl.getBoundingClientRect();
      pActive = r.bottom > -40 && r.top < vh + 40 && r.width > 0;
      portraitMesh.visible = pActive;
      if (pActive) {
        portraitMesh.position.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top + r.height / 2), 0);
        portraitMesh.scale.set(r.width, r.height, 1);
        portraitUniforms.uSize.value.set(r.width, r.height);
        portraitUniforms.uCell.value = portraitState.cell;
        portraitUniforms.uGrow.value = portraitState.grow;
        portraitUniforms.uLens.value = portraitState.lens;
        portraitUniforms.uMouse.value.set(pointer.x - r.left, r.bottom - pointer.y);
      }
    }

    if (document.hidden) return;
    if (active || pActive) {
      renderer.render(scene, camera);
      lastRender = 1;
    } else if (lastRender) {
      renderer.clear();
      lastRender = 0;
    }
  }

  resize();

  return {
    resize,
    update,
    bind,
    flipTo,
    setFace,
    setVisible,
    setPortrait,
    portraitState,
    setPointer(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
      pointer.has = true;
    },
    addScrollVel(v: number) {
      scrollVel = v;
    },
    onFlip(cb: (i: number) => void) {
      onFlip = cb;
    },
    slam(v = 3) {
      spring.v += v;
    },
    snapNext() {
      snap = true;
    },
    setWear(img: CanvasImageSource) {
      wearImg = img;
      textures.forEach((t, i) => {
        if (t) {
          t.image = drawFace(FACES[i], wearImg);
          t.needsUpdate = true;
        }
      });
    },
    get face() {
      return target;
    },
    preload(ids: number[]) {
      ids.forEach((i) => tex(i));
    },
  };
}
