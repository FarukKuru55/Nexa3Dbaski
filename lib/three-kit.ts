import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  reduced: boolean;
  onFrame: (cb: (t: number, dt: number) => void) => void;
  dispose: () => void;
};

type Options = {
  fov?: number;
  cam: [number, number, number];
  target: [number, number, number];
};

/** Şeffaf arka planlı, ortam ışıklı, imleçle döndürülebilir basit bir sahne kurar. WebGL yoksa hata fırlatır. */
export function createStage(container: HTMLElement, o: Options): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  // Sıcak stüdyo ışığı: belirgin ana ışık + nötr kontur ışığı (açık zeminde form okunurluğu)
  const key = new THREE.DirectionalLight(0xfff6ec, 1.9);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.7);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);
  const ambient = new THREE.HemisphereLight(0xffffff, 0x8a837a, 0.25);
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
  const cbs: ((t: number, dt: number) => void)[] = [];
  let visible = true;
  let raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  io.observe(container);

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) {
      clock.getDelta();
      return;
    }
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    cbs.forEach((cb) => cb(t, dt));
    controls.update(dt);
    renderer.render(scene, camera);
  }
  tick();

  return {
    scene,
    camera,
    renderer,
    controls,
    reduced,
    onFrame: (cb) => {
      cbs.push(cb);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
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

/** Nesnenin altındaki yumuşak temas gölgesi (açık stüdyo zemini için sıcak ton). */
export function shadowPlane(radius: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(40,32,24,0.55)");
  g.addColorStop(0.45, "rgba(40,32,24,0.22)");
  g.addColorStop(1, "rgba(40,32,24,0)");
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
