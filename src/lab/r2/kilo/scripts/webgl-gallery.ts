import * as THREE from 'three';

export interface GalleryController {
  setVelocity: (v: number) => void;
  destroy: () => void;
}

const PLANE_VERT = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Smooth world-pixel velocity wave bend synchronized to Lenis scroll speed
    float bend = clamp(uVelocity * 0.38, -15.0, 15.0);
    float arch = sin(uv.x * 3.14159);
    worldPos.y += arch * bend;
    worldPos.z += arch * abs(bend) * 0.35;

    // Subtle liquid hover ripple around pointer UV
    float dist = distance(uv, uMouse);
    float ripple = sin(dist * 20.0 - uTime * 5.0) * exp(-dist * 4.0) * uHover;
    worldPos.z += ripple * 14.0;

    vWave = ripple;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const PLANE_FRAG = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageSize;
  uniform vec2 uPlaneSize;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying float vWave;

  vec2 coverUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
    float planeRatio = planeSize.x / max(1.0, planeSize.y);
    float imageRatio = imageSize.x / max(1.0, imageSize.y);
    vec2 ratio = vec2(
      min(planeRatio / imageRatio, 1.0),
      min(imageRatio / planeRatio, 1.0)
    );
    return vec2(
      uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      uv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
  }

  void main() {
    vec2 uv = coverUv(vUv, uPlaneSize, uImageSize);

    // Subtle pointer ripple UV displacement
    vec2 dir = uv - uMouse;
    float dist = length(dir);
    float waveDisp = sin(dist * 22.0 - uTime * 5.2) * exp(-dist * 4.4) * 0.010 * uHover;
    uv += normalize(dir + vec2(0.0001)) * waveDisp;

    // Subtle zoom on hover
    uv = (uv - 0.5) * (1.0 - uHover * 0.04) + 0.5;

    // Tasteful chromatic RGB edge glint driven by scroll velocity + hover ripple
    float chroma = clamp(abs(uVelocity) * 0.00014, 0.0, 0.0042) + abs(vWave) * 0.0035;
    float r = texture2D(uTexture, uv + vec2(chroma, 0.0)).r;
    float g = texture2D(uTexture, uv).g;
    float b = texture2D(uTexture, uv - vec2(chroma, 0.0)).b;
    vec3 color = vec3(r, g, b);

    // Rich editorial colour grade at rest -> crisp bloom & hairline orange frame on hover
    float lum = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 graded = mix(vec3(lum) * vec3(0.96, 0.95, 0.93), color, 0.80);
    float revealMask = smoothstep(0.75, 0.0, dist - uHover * 0.85) * uHover;
    vec3 finalCol = mix(graded, color * 1.04, clamp(revealMask + uHover * 0.82, 0.0, 1.0));

    // Subtle top/bottom vignette polish + safety-orange border glint on hover
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float border = smoothstep(0.975, 1.0, max(edge.x, edge.y));
    finalCol = mix(finalCol, vec3(1.0, 0.271, 0.094), border * (0.14 + uHover * 0.78));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

interface SyncedItem {
  el: HTMLElement;
  img: HTMLImageElement;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  targetHover: number;
  currentHover: number;
  targetMouse: THREE.Vector2;
  currentMouse: THREE.Vector2;
}

export function initWebGLGallery(
  canvas: HTMLCanvasElement,
  sectionEl: HTMLElement,
  reducedMotion: boolean
): GalleryController | null {
  if (reducedMotion) return null;

  const mediaEls = Array.from(sectionEl.querySelectorAll<HTMLElement>('.kilo-gl-media'));
  if (!mediaEls.length) return null;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);
  let width = window.innerWidth;
  let height = window.innerHeight;

  renderer.setPixelRatio(getDpr());
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    -500,
    500
  );
  camera.position.z = 250;

  const loader = new THREE.TextureLoader();
  const sharedGeo = new THREE.PlaneGeometry(1, 1, 20, 20);
  const items: SyncedItem[] = [];
  const listeners: Array<() => void> = [];

  for (const el of mediaEls) {
    const img = el.querySelector<HTMLImageElement>('img');
    if (!img) continue;
    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) continue;

    const material = new THREE.ShaderMaterial({
      vertexShader: PLANE_VERT,
      fragmentShader: PLANE_FRAG,
      uniforms: {
        uTexture: { value: null },
        uImageSize: { value: new THREE.Vector2(1200, 750) },
        uPlaneSize: { value: new THREE.Vector2(600, 375) },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
      transparent: true,
    });

    const mesh = new THREE.Mesh(sharedGeo, material);
    mesh.visible = false;
    scene.add(mesh);

    const item: SyncedItem = {
      el,
      img,
      mesh,
      targetHover: 0,
      currentHover: 0,
      targetMouse: new THREE.Vector2(0.5, 0.5),
      currentMouse: new THREE.Vector2(0.5, 0.5),
    };
    items.push(item);

    loader.load(src, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      material.uniforms.uTexture.value = tex;
      const imageObj = tex.image as HTMLImageElement | undefined;
      if (imageObj && imageObj.naturalWidth) {
        material.uniforms.uImageSize.value.set(imageObj.naturalWidth, imageObj.naturalHeight);
      }
      mesh.visible = true;
      el.classList.add('is-webgl-synced');
    });

    const onEnter = () => {
      item.targetHover = 1;
    };
    const onLeave = () => {
      item.targetHover = 0;
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        item.targetMouse.set(
          (e.clientX - rect.left) / rect.width,
          1.0 - (e.clientY - rect.top) / rect.height
        );
      }
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointermove', onMove, { passive: true });
    listeners.push(() => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointermove', onMove);
    });
  }

  let targetVelocity = 0;
  let smoothedVelocity = 0;
  let inViewport = false;
  let paused = document.hidden;
  let rafId = 0;
  let lastTime = performance.now();

  const observer = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((entry) => entry.isIntersecting);
      if (inViewport && !paused) {
        lastTime = performance.now();
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (!inViewport) {
        renderer.clear();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    },
    { rootMargin: '240px 0px 240px 0px' }
  );
  observer.observe(sectionEl);

  const onVisibility = () => {
    paused = document.hidden;
    if (!paused && inViewport && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onResize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getDpr());
    renderer.setSize(width, height, false);
  };
  window.addEventListener('resize', onResize, { passive: true });

  const tick = (now: number) => {
    if (paused || !inViewport) {
      rafId = 0;
      return;
    }

    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    smoothedVelocity += (targetVelocity - smoothedVelocity) * Math.min(1, dt * 8.0);

    for (const item of items) {
      if (!item.mesh.material.uniforms.uTexture.value) continue;
      const rect = item.el.getBoundingClientRect();

      const visible = rect.bottom > -120 && rect.top < height + 120 && rect.width > 10;
      item.mesh.visible = visible;
      if (!visible) continue;

      item.currentHover += (item.targetHover - item.currentHover) * Math.min(1, dt * 7.5);
      item.currentMouse.lerp(item.targetMouse, Math.min(1, dt * 9.0));

      const x = rect.left - width / 2 + rect.width / 2;
      const y = height / 2 - rect.top - rect.height / 2;

      item.mesh.position.set(x, y, 0);
      item.mesh.scale.set(rect.width, rect.height, 1);

      const u = item.mesh.material.uniforms;
      u.uPlaneSize.value.set(rect.width, rect.height);
      u.uVelocity.value = smoothedVelocity;
      u.uHover.value = item.currentHover;
      u.uTime.value += dt;
      u.uMouse.value.copy(item.currentMouse);
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  return {
    setVelocity: (v: number) => {
      targetVelocity = v;
    },
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      listeners.forEach((fn) => fn());
      for (const item of items) {
        const tex = item.mesh.material.uniforms.uTexture.value as THREE.Texture | null;
        if (tex) tex.dispose();
        item.mesh.material.dispose();
        item.el.classList.remove('is-webgl-synced');
      }
      sharedGeo.dispose();
      renderer.dispose();
    },
  };
}
