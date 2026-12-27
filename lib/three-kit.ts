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
  m.dispose();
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
