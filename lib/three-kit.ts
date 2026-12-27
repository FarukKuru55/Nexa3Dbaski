import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  reduced: boolean;
  /** Kaba işaretçili (dokunmatik) cihaz: sürekli süs hareketleri kısaltılır. */
  touch: boolean;
  /** Sahne değiştiğinde bir kare çizdirir (renk, yazı, katman vb.). */
  invalidate: () => void;
  /** Geri çağrı `true` döndürdüğü sürece sahne çizilmeye devam eder. */
  onFrame: (cb: (t: number, dt: number) => boolean) => void;
  dispose: () => void;
};

type Options = {
  fov?: number;
  cam: [number, number, number];
  target: [number, number, number];
  /** Ekran kartı bağlamı sonradan kaybolursa çağrılır (fotoğraf/siluet yedeğine dönmek için). */
  onContextLost?: () => void;
};

/** Şeffaf arka planlı, fırçalanmış çelik stüdyo ışıklı sahne. WebGL yoksa hata fırlatır. */
export function createStage(container: HTMLElement, o: Options): Stage {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const weak = touch && (memory <= 4 || (navigator.hardwareConcurrency || 8) <= 4);

  const renderer = new THREE.WebGLRenderer({
    antialias: !weak,
    alpha: true,
    powerPreference: touch ? "default" : "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, weak ? 1.25 : touch ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.48;

  // Nötr-soğuk atölye ışığı: koyu gece çeliği zeminde tüm filament renkleri yüksek kontrastlı görünür
  const key = new THREE.DirectionalLight(0xf7faff, 1.85);
  key.position.set(2.6, 5.4, 3.8);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xbfd4ec, 0.65);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const ambient = new THREE.HemisphereLight(0xf0f5fb, 0x0d1422, 0.32);
  scene.add(ambient);

  const camera = new THREE.PerspectiveCamera(o.fov ?? 32, 1, 0.1, 50);
  camera.position.set(...o.cam);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...o.target);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.update();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cbs: ((t: number, dt: number) => boolean)[] = [];
  let raf = 0;
  let dirty = true;
  let last = performance.now();
  let elapsed = 0;

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Sürükleme sırasında OrbitControls kendi güncellemesini yapar; değişimi olayla yakala
  controls.addEventListener("change", () => {
    dirty = true;
  });

  // Yalnızca değişiklik olan kareleri çizer; sahne durunca ekran kartı boşta kalır
  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
    last = now;
    elapsed += dt;
    let active = false;
    for (const cb of cbs) active = cb(elapsed, dt) || active;
    const moved = controls.update(dt);
    if (!dirty && !active && !moved) return;
    dirty = false;
    renderer.render(scene, camera);
  }
  function start() {
    if (raf) return;
    last = performance.now();
    dirty = true;
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  // Ekran dışındayken döngü tamamen durur, geri gelince kaldığı yerden sürer
  const io = new IntersectionObserver((entries) => {
    if (entries[entries.length - 1].isIntersecting) start();
    else stop();
  });
  io.observe(container);

  const handleLost = (e: Event) => {
    e.preventDefault();
    stop();
    o.onContextLost?.();
  };
  renderer.domElement.addEventListener("webglcontextlost", handleLost);

  return {
    scene,
    camera,
    renderer,
    controls,
    reduced,
    touch,
    invalidate: () => {
      dirty = true;
    },
    onFrame: (cb) => {
      cbs.push(cb);
    },
    dispose: () => {
      stop();
      renderer.domElement.removeEventListener("webglcontextlost", handleLost);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => disposeMaterial(x));
        else if (mat) disposeMaterial(mat);
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function disposeMaterial(m: THREE.Material) {
  const mm = m as THREE.MeshStandardMaterial;
  mm.map?.dispose();
  mm.bumpMap?.dispose();
  m.dispose();
}

/** Dokunun bir tekrarındaki katman sayısı ve kenar uzunluğu (px). */
const GRAIN_LAYERS = 16;
const GRAIN_SIZE = 256;
const grainTextures = new Map<number, THREE.CanvasTexture>();

/**
 * Tekrarlı FDM katman dokusu. R kanalı katman yüksekliğini (bump), G kanalı hafif mat farkını (roughness) taşır;
 * böylece tek doku iki işe yarar. Sahne kapanınca ekran kartından silinir, yeniden gerekince kendiliğinden yüklenir.
 */
function layerTexture(layers: number) {
  const cached = grainTextures.get(layers);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRAIN_SIZE;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
  const px = GRAIN_SIZE / GRAIN_LAYERS;
  const hash = (n: number) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const wave = (Math.PI * 2) / GRAIN_SIZE;
  for (let y = 0; y < GRAIN_SIZE; y++) {
    const layer = Math.floor(y / px);
    const across = ((y % px) + 0.5) / px;
    // Ekstrüzyon ipi: üstü yayvan, yalnızca iki katmanın birleştiği yerde ince oluk
    const bead = Math.pow(1 - Math.pow(Math.abs(across * 2 - 1), 3), 0.5);
    const width = hash(layer + 1);
    for (let x = 0; x < GRAIN_SIZE; x++) {
      const flow =
        Math.sin(x * wave * 3 + width * 40) * 0.5 + Math.sin(x * wave * 11 + width * 90) * 0.5;
      const speck = hash(x * 1.7 + y * 311.3) - 0.5;
      const height = 0.2 + bead * 0.62 + (width - 0.5) * 0.14 + flow * 0.05 + speck * 0.05;
      const matte = 0.95 + (1 - bead) * 0.05 - width * 0.03 + speck * 0.03;
      const i = (y * GRAIN_SIZE + x) * 4;
      img.data[i] = img.data[i + 2] = height * 255;
      img.data[i + 1] = matte * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, layers / GRAIN_LAYERS);
  tex.anisotropy = 4;
  grainTextures.set(layers, tex);
  return tex;
}

type FdmOptions = {
  color: THREE.ColorRepresentation;
  /** Bir birim yükseklikteki katman sayısı. */
  layers?: number;
  /** Katman kabartısının şiddeti. */
  bump?: number;
  map?: THREE.Texture | null;
  /** Sahneye özel gölgelendirici eki (ör. tarama kesiti). */
  extend?: (shader: THREE.WebGLProgramParametersWithUniforms) => void;
};

/**
 * Ham, mat FDM baskı (PLA / PLA+) malzemesi. Metal ve ayna yansıması yoktur; ince yatay katmanlar yandan
 * gelen ışıkta belirir. Doku modelin kendi yüksekliğinden hesaplandığı için UV gerekmez, renk değişince
 * yalnızca `material.color` güncellenir.
 */
export function createFdmPrintMaterial({
  color,
  layers = 190,
  bump = 0.0036,
  map = null,
  extend,
}: FdmOptions) {
  const grain = layerTexture(layers);
  const mat = new THREE.MeshStandardMaterial({
    color,
    map,
    metalness: 0,
    roughness: 0.9,
    roughnessMap: grain,
    bumpMap: grain,
    bumpScale: bump,
    envMapIntensity: 0.16,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
        vLocal = position;
        vBumpMapUv = (bumpMapTransform * vec3(position.x + position.z, position.y, 1.0)).xy;
        vRoughnessMapUv = vBumpMapUv;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb *= 0.86 + 0.18 * texture2D(bumpMap, vBumpMapUv).r;`,
      )
      .replace(
        "#include <normal_fragment_begin>",
        `#include <normal_fragment_begin>
        // Modelde ters dönmüş üçgenler var; ön/arka ayrımı sarım yerine köşe normalinden yapılır
        vec3 outward = normalize(vNormal);
        normal = dot(outward, normalize(vViewPosition)) < 0.0 ? -outward : outward;
        faceDirection = 1.0;`,
      );
    extend?.(s);
  };
  mat.customProgramCacheKey = () => `fdm${extend ? extend.toString() : ""}`;
  return mat;
}

/**
 * Ürün fotoğrafı ışığı: yandan 40-45° gelen yumuşak sıcak ana ışık katmanları belirginleştirir, soğuk dolgu
 * gölgeleri açar, ölçülü kenar ışığı omuz ve saç konturunu zeminden ayırır.
 * `shadow` verilirse (merkez x genişliği) masaüstünde yüz hatlarına yumuşak gölge düşer.
 */
export function softboxLights(
  { scene, renderer, touch }: Pick<Stage, "scene" | "renderer" | "touch">,
  { key = 2.3, fill = 0.32, rim = 0.9, sky = 0.36, shadow = 0, height = 1 } = {},
) {
  // Işık toplamı beyazda bile patlamadığı için tonlama kapalı: ekrandaki renk filamentin kendi rengidir
  renderer.toneMapping = THREE.NoToneMapping;
  // scene.environment kullanıldığında yansıma gücünü malzeme değil bu değer belirler
  scene.environmentIntensity = 0.16;
  scene.traverse((o) => {
    if (o instanceof THREE.HemisphereLight) {
      o.color.set(0xf3f1ec);
      o.groundColor.set(0x2a3140);
      o.intensity = sky;
    } else if (o instanceof THREE.DirectionalLight && o.position.z > 0) {
      o.color.set(0xfff5ea);
      o.position.set(3.4, 3.2 + height / 2, 3.2);
      o.target.position.set(0, height / 2, 0);
      o.intensity = key;
      scene.add(o.target);
      if (shadow > 0 && !touch) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        o.castShadow = true;
        o.shadow.mapSize.set(2048, 2048);
        o.shadow.radius = 5;
        o.shadow.bias = -0.0004;
        o.shadow.normalBias = 0.012;
        const c = o.shadow.camera;
        c.left = -shadow;
        c.right = shadow;
        c.top = height * 0.85;
        c.bottom = -height * 0.85;
        c.near = 0.5;
        c.far = 12;
      }
    } else if (o instanceof THREE.DirectionalLight) {
      o.color.set(0xd5e3f5);
      o.position.set(-3.2, 2.8, -3);
      o.intensity = rim;
    }
  });
  const soft = new THREE.DirectionalLight(0xcfdcf0, fill);
  soft.position.set(-3, 1.2, 3.6);
  scene.add(soft);
}

/** Nesnenin altındaki yumuşak temas gölgesi (derin gece çeliği sahnesi için). */
export function shadowPlane(radius: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(2,5,12,0.78)");
  g.addColorStop(0.48, "rgba(2,5,12,0.34)");
  g.addColorStop(1, "rgba(2,5,12,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.002;
  return mesh;
}

export { THREE };
