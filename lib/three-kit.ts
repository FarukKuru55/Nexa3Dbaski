import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Meshopt ile sıkıştırılmış modelleri de açan yükleyici (bust-pla.glb böyle paketlenir). */
export const createLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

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
  /** Masaüstünde en düşük çizim yoğunluğu: standart ekranda da kenarlar merdivenlenmez. */
  minRatio?: number;
  /** Ekran kartı bağlamı sonradan kaybolursa çağrılır (fotoğraf/siluet yedeğine dönmek için). */
  onContextLost?: () => void;
};

/** Şeffaf arka planlı, stüdyo ışıklı sahne. WebGL yoksa hata fırlatır. */
export function createStage(container: HTMLElement, o: Options): Stage {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const weak = touch && (memory <= 4 || (navigator.hardwareConcurrency || 8) <= 4);

  const renderer = new THREE.WebGLRenderer({
    antialias: !weak,
    alpha: true,
    powerPreference: touch ? "default" : "high-performance",
  });
  const ratio = window.devicePixelRatio || 1;
  renderer.setPixelRatio(
    touch ? Math.min(ratio, weak ? 1.25 : 1.5) : Math.min(Math.max(ratio, o.minRatio ?? 1), 2),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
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
  m.dispose();
}

/** globals.css renk değişkenini three.js için okur; palet tek yerden yönetilir. */
export const cssColor = (el: Element, name: `--color-${string}`) =>
  new THREE.Color(getComputedStyle(el).getPropertyValue(name).trim() || "#808080");

type PlaOptions = {
  color: THREE.ColorRepresentation;
  /** Modelde kıvrım gölgesi köşe rengi olarak kayıtlı mı (büst: evet, kaide: hayır). */
  shaded?: boolean;
  /** Sahneye özel gölgelendirici eki (ör. tarama bandı). */
  extend?: (shader: THREE.WebGLProgramParametersWithUniforms) => void;
};

/**
 * Gerçek PLA+ baskı malzemesi: metalsiz, kadifemsi mat-saten. 0.12 mm katman çıplak gözle çizgi olarak
 * görünmediği için yüzeyde doku yoktur; alın, burun ve omuzda yalnızca geniş, yumuşak bir ışık kırılması olur.
 */
export function createFdmPrintMaterial({ color, shaded = false, extend }: PlaOptions) {
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: shaded,
    metalness: 0,
    sheen: 0.2,
    sheenRoughness: 0.7,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    envMapIntensity: STUDIO_ENV,
    // Kapalı modelde gölgeyi arka yüzler düşürür; aydınlık yüzeyde benek (shadow acne) oluşmaz
    shadowSide: THREE.BackSide,
  });
  setFilament(mat, color);
  if (extend) {
    mat.onBeforeCompile = extend;
    mat.customProgramCacheKey = () => `pla${extend.toString()}`;
  }
  return mat;
}

/** Filament rengini uygular. Koyu filamentte parlama daha çok göründüğü için pürüz bir tık yüksektir. */
export function setFilament(mat: THREE.MeshPhysicalMaterial, color: THREE.ColorRepresentation) {
  mat.color.set(color);
  const { r, g, b } = mat.color;
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  mat.roughness = 0.68 - 0.08 * THREE.MathUtils.smoothstep(light, 0.22, 0.55);
  mat.sheenColor.set(0xfff1e0).lerp(mat.color, 0.5);
}

/** Yumuşak stüdyo ortam ışığının gücü (RoomEnvironment). */
const STUDIO_ENV = 0.16;

/**
 * Heykel fotoğrafı ışığı: `az` derece yandan süzülen sıcak ana ışık (raking light) göz kapağı, bıyık, saç ve
 * yaka kıvrımlarına gölge düşürür; ön dolgu kısıktır, ince arka ışık silueti zeminden ayırır.
 * `shadow` verilirse (merkez x genişliği) yüz hatlarına yumuşak gölge düşer; dokunmatikte `touchShadow` ister.
 */
export function softboxLights(
  { scene, renderer, touch }: Pick<Stage, "scene" | "renderer" | "touch">,
  { key = 2.7, fill = 0.1, rim = 1.5, sky = 0, shadow = 0, height = 1, touchShadow = false, az = 57, el = 38, env = STUDIO_ENV } = {},
) {
  // Nötr tonlama filament rengini griye çekmez, parlak bölgede de patlatmaz
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.15;
  // scene.environment kullanıldığında yansıma gücünü malzeme değil bu değer belirler
  scene.environmentIntensity = env;
  const rad = Math.PI / 180;
  scene.traverse((o) => {
    if (o instanceof THREE.HemisphereLight) {
      o.color.set(0xfaf6ef);
      o.groundColor.set(0x3a3d46);
      o.intensity = sky;
    } else if (o instanceof THREE.DirectionalLight && o.position.z > 0) {
      o.color.set(0xfff3e6);
      o.position.set(
        Math.sin(az * rad) * Math.cos(el * rad) * 5.5,
        height / 2 + Math.sin(el * rad) * 5.5,
        Math.cos(az * rad) * Math.cos(el * rad) * 5.5,
      );
      o.target.position.set(0, height / 2, 0);
      o.intensity = key;
      scene.add(o.target);
      if (shadow > 0 && (!touch || touchShadow)) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        o.castShadow = true;
        o.shadow.mapSize.setScalar(touch ? 1024 : 2048);
        o.shadow.radius = 6;
        o.shadow.bias = -0.0005;
        o.shadow.normalBias = 0.01;
        const c = o.shadow.camera;
        c.left = -shadow;
        c.right = shadow;
        c.top = height * 0.85;
        c.bottom = -height * 0.85;
        c.near = 0.5;
        c.far = 12;
      }
    } else if (o instanceof THREE.DirectionalLight) {
      o.color.set(0xffe9d2);
      o.position.set(-3.2, 2.8, -3);
      o.intensity = rim;
    }
  });
  const soft = new THREE.DirectionalLight(0xffdfc6, fill);
  soft.position.set(-3, 1.2, 3.6);
  scene.add(soft);
}

/** Nesnenin altındaki yumuşak temas gölgesi (sıcak koyu kil). */
export function shadowPlane(radius: number, tint = "30,14,6", strength = 0.78) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${tint},${strength})`);
  g.addColorStop(0.48, `rgba(${tint},${strength * 0.44})`);
  g.addColorStop(1, `rgba(${tint},0)`);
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
