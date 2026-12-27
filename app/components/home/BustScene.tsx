"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { THREE, createStage } from "@/lib/three-kit";

const MODEL_URL = "/models/bust-sample.glb";

/** Tel kafes için köşe birleştirme aralığı (büst yüksekliği = 1). */
const WIRE_CELL = 0.03;

type Shot = {
  /** Kaydırma konumu (0..1) */
  at: number;
  /** Büst çevresindeki kamera açısı (derece) */
  az: number;
  el: number;
  /** Büst boyunun sahne yüksekliğine oranı */
  fill: number;
  /** Bakılan yükseklik (0 taban, 1 tepe) */
  look: number;
  /** Bakılan noktanın ekrandaki yeri (-1..1, y yukarı) */
  sx: number;
  sy: number;
};

/** Geniş ekranda büst hep sağda kalır; solda başlık ve düğmeler durur. */
const WIDE_SHOTS: Shot[] = [
  { at: 0, az: 0, el: 3, fill: 0.92, look: 0.5, sx: 0.34, sy: -0.02 },
  { at: 0.5, az: -34, el: 7, fill: 0.94, look: 0.5, sx: 0.34, sy: -0.02 },
  { at: 1, az: 16, el: 2, fill: 0.92, look: 0.5, sx: 0.34, sy: -0.02 },
];

const NARROW_SHOTS: Shot[] = [
  { at: 0, az: 0, el: 3, fill: 0.68, look: 0.5, sx: 0, sy: 0.24 },
  { at: 0.3, az: -12, el: 3, fill: 0.76, look: 0.5, sx: 0, sy: 0.06 },
  { at: 0.6, az: -48, el: 8, fill: 0.88, look: 0.6, sx: 0, sy: 0.16 },
  { at: 1, az: 22, el: 3, fill: 0.74, look: 0.58, sx: 0, sy: 0.44 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function shotAt(shots: Shot[], p: number): Shot {
  let i = 0;
  while (i < shots.length - 2 && p > shots[i + 1].at) i++;
  const a = shots[i];
  const b = shots[i + 1];
  const t = smooth(a.at, b.at, p);
  const mix = (k: keyof Shot) => a[k] + (b[k] - a[k]) * t;
  return {
    at: p,
    az: mix("az"),
    el: mix("el"),
    fill: mix("fill"),
    look: mix("look"),
    sx: mix("sx"),
    sy: mix("sy"),
  };
}

/**
 * Yoğun modelden seyrek bir tel kafes çıkarır: yakın köşeler tek noktada birleşir,
 * çöken üçgenler atılır. Ek dosya indirmeden birkaç bin çizgilik temiz bir kafes verir.
 */
function buildWire(geo: THREE.BufferGeometry) {
  const pos = geo.getAttribute("position");
  const index = geo.getIndex();
  const cells = new Map<number, number>();
  const sum: number[] = [];
  const remap = new Uint32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key =
      Math.floor((x + 1) / WIRE_CELL) +
      Math.floor((y + 1) / WIRE_CELL) * 1000 +
      Math.floor((z + 1) / WIRE_CELL) * 1000000;
    let id = cells.get(key);
    if (id === undefined) {
      id = sum.length / 4;
      cells.set(key, id);
      sum.push(0, 0, 0, 0);
    }
    remap[i] = id;
    sum[id * 4] += x;
    sum[id * 4 + 1] += y;
    sum[id * 4 + 2] += z;
    sum[id * 4 + 3] += 1;
  }
  const n = sum.length / 4;
  const points = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) points[i * 3 + k] = sum[i * 4 + k] / sum[i * 4 + 3];
  }
  const count = index ? index.count : pos.count;
  const at = (i: number) => remap[index ? index.getX(i) : i];
  const faces: number[] = [];
  const lines: number[] = [];
  const seen = new Set<number>();
  const edge = (a: number, b: number) => {
    const key = a < b ? a * n + b : b * n + a;
    if (seen.has(key)) return;
    seen.add(key);
    lines.push(a, b);
  };
  for (let i = 0; i < count; i += 3) {
    const a = at(i);
    const b = at(i + 1);
    const c = at(i + 2);
    if (a === b || b === c || a === c) continue;
    faces.push(a, b, c);
    edge(a, b);
    edge(b, c);
    edge(c, a);
  }
  const attr = new THREE.BufferAttribute(points, 3);
  const solid = new THREE.BufferGeometry();
  solid.setAttribute("position", attr);
  solid.setIndex(faces);
  const wire = new THREE.BufferGeometry();
  wire.setAttribute("position", attr);
  wire.setIndex(lines);
  return { solid, wire };
}

type Uniforms = {
  uCut: { value: number };
  uLayers: { value: number };
  uSteel: { value: number };
};

/** Tek malzeme: koyu seramik, katman çizgili baskı ve fırçalanmış çelik arasında kesintisiz geçer. */
function bustMaterial(u: Uniforms) {
  // Koyu seramik: ışığı yakalayan yarı parlak yüzey, gölgede çelik mavisine düşer
  const mat = new THREE.MeshStandardMaterial({
    color: 0x646a74,
    roughness: 0.42,
    metalness: 0.3,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vLocal;
        uniform float uCut;
        uniform float uLayers;
        uniform float uSteel;
        float hash1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
        float brushed(float y) {
          float a = floor(y);
          return mix(hash1(a), hash1(a + 1.0), smoothstep(0.0, 1.0, fract(y)));
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        if (vLocal.y > uCut) discard;
        // Modelde ters dönmüş üçgenler var; ön/arka ayrımı sarım yerine köşe normalinden yapılır
        vec3 outward = normalize(vNormal);
        float facing = dot(outward, normalize(vViewPosition));
        bool inside = facing < -0.2;
        float layerPos = vLocal.y * 120.0;
        float layerAA = clamp(1.4 - fwidth(layerPos) * 1.6, 0.0, 1.0);
        float groove = smoothstep(0.55, 1.0, abs(fract(layerPos) - 0.5) * 2.0) * layerAA;
        float grainPos = vLocal.y * 620.0 + vLocal.x * 4.0;
        float grain = mix(0.5, brushed(grainPos), clamp(1.3 - fwidth(grainPos) * 0.7, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.4, 0.45, 0.52), uSteel);
        diffuseColor.rgb *= 1.0 - groove * 0.42 * uLayers;
        diffuseColor.rgb *= mix(1.0, 0.93 + grain * 0.14, uSteel);
        if (inside && uCut < 1.01) diffuseColor.rgb = vec3(0.05, 0.075, 0.12);`,
      )
      .replace(
        "#include <normal_fragment_begin>",
        `#include <normal_fragment_begin>
        normal = facing < 0.0 ? -outward : outward;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.36 + grain * 0.12, uSteel);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, inside ? 0.0 : 0.92, uSteel);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // Lazer kesiti: ince parlak çizgi + altına yayılan ısı izi
        float below = uCut - vLocal.y;
        float scan = uCut < 0.998 ? 1.0 : 0.0;
        float hot = (1.0 - smoothstep(0.0, 0.012, below)) * 2.6 + exp(-below * 16.0) * 0.55;
        totalEmissiveRadiance += vec3(0.24, 0.5, 0.95) * hot * scan;`,
      );
  };
  return mat;
}

export default function BustScene({
  progress,
  paused,
  lite,
  onReady,
  onError,
}: {
  /** 0..1 tarama ilerlemesi (mobilde kaydırma, geniş ekranda düğme sürer). */
  progress: MotionValue<number>;
  /** Fotoğraf görünümündeyken sahne çizilmez. */
  paused: boolean;
  /** Telefon: sahne düşük çözünürlükte çizilir. */
  lite: boolean;
  onReady: () => void;
  onError: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const wake = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    wake.current?.();
  }, [paused]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, {
        fov: 24,
        cam: [0, 0.5, 5],
        target: [0, 0.5, 0],
        onContextLost: onError,
      });
    } catch {
      onError();
      return;
    }
    const { scene, camera, controls, renderer } = stage;
    // Kamerayı kaydırma yönetir; tuval dokunuşları hiç yakalamaz, sayfa hep serbest kayar
    controls.enabled = false;
    controls.enableDamping = false;
    renderer.domElement.style.pointerEvents = "none";
    renderer.domElement.style.touchAction = "pan-y";

    if (lite) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    // Sinematik stüdyo: sıcak ana ışık + arkadan güçlü soğuk çelik kenar ışıkları
    scene.environmentIntensity = 0.3;
    scene.traverse((o) => {
      if (o instanceof THREE.DirectionalLight && o.position.z > 0) {
        o.color.set(0xffc48c);
        o.position.set(3.6, 3, 2.3);
        o.intensity = 3.6;
      } else if (o instanceof THREE.HemisphereLight) o.intensity = 0.22;
    });
    const rimLeft = new THREE.DirectionalLight(0x5f9dff, 7);
    rimLeft.position.set(-3.6, 1.6, -1.5);
    const rimRight = new THREE.DirectionalLight(0x9cc6ff, 3.4);
    rimRight.position.set(2.8, 2.6, -3.2);
    const coolFill = new THREE.DirectionalLight(0x6f95c8, 0.35);
    coolFill.position.set(-2.4, 0.6, 3.4);
    scene.add(rimLeft, rimRight, coolFill);

    const uniforms: Uniforms = {
      uCut: { value: 2 },
      uLayers: { value: 0 },
      uSteel: { value: 0 },
    };
    const wireClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    renderer.localClippingEnabled = true;

    const turn = new THREE.Group();
    scene.add(turn);

    // Tarama düzlemi: ince çelik çerçeve
    const plate = new THREE.Group();
    const half = [0.46, 0.33];
    plate.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([x, z]) => new THREE.Vector3(x * half[0], 0, z * half[1] - 0.06)),
        ),
        new THREE.LineBasicMaterial({ color: 0xa9cdf8, transparent: true, opacity: 0.95 }),
      ),
    );
    const film = new THREE.Mesh(
      new THREE.PlaneGeometry(half[0] * 2, half[1] * 2),
      new THREE.MeshBasicMaterial({
        color: 0x7fa6d1,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    film.rotation.x = -Math.PI / 2;
    film.position.z = -0.06;
    plate.add(film);
    // Tarama sırasında yüzeye vuran lazer ışığı
    const laser = new THREE.PointLight(0x5ea2ff, 1.6, 1.4, 1.6);
    laser.position.set(0, 0.02, 0.5);
    plate.add(laser);
    plate.visible = false;
    turn.add(plate);

    let steelMat: THREE.MeshStandardMaterial | null = null;
    let wireGroup: THREE.Group | null = null;
    let disposed = false;
    let ready = false;

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        let geo: THREE.BufferGeometry | null = null;
        gltf.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!geo && m.isMesh) geo = m.geometry;
        });
        if (disposed) return;
        if (!geo) {
          onError();
          return;
        }
        const g = geo as THREE.BufferGeometry;
        steelMat = bustMaterial(uniforms);
        turn.add(new THREE.Mesh(g, steelMat));

        const { solid, wire } = buildWire(g);
        wireGroup = new THREE.Group();
        const mask = new THREE.Mesh(
          solid,
          new THREE.MeshBasicMaterial({
            color: 0x0a101d,
            transparent: true,
            opacity: 0.72,
            polygonOffset: true,
            polygonOffsetFactor: 2,
            polygonOffsetUnits: 2,
            clippingPlanes: [wireClip],
          }),
        );
        mask.renderOrder = 1;
        const lines = new THREE.LineSegments(
          wire,
          new THREE.LineBasicMaterial({
            color: 0x8fb4dd,
            transparent: true,
            opacity: 0.62,
            clippingPlanes: [wireClip],
          }),
        );
        lines.renderOrder = 2;
        wireGroup.add(mask, lines);
        wireGroup.visible = false;
        turn.add(wireGroup);
        ready = true;
        stage.invalidate();
        onReady();
      },
      undefined,
      () => {
        if (!disposed) onError();
      },
    );

    // Fare paralaksı ve yatay sürükleyerek döndürme (dikey hareket sayfaya kalır)
    const scope = el.closest("section") ?? el;
    let mx = 0;
    let my = 0;
    let dragId = -1;
    let dragX = 0;
    let spin = 0;
    let spinGoal = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerId === dragId) {
        spinGoal += (e.clientX - dragX) * 0.008;
        dragX = e.clientX;
      } else if (e.pointerType === "mouse" && !stage.reduced) {
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = (e.clientY / window.innerHeight) * 2 - 1;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (pausedRef.current || (e.target as HTMLElement).closest("a, button")) return;
      dragId = e.pointerId;
      dragX = e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      dragId = -1;
      // Bırakınca en yakın tam tura döner; büst yine öne bakar
      spin -= Math.round(spinGoal / (Math.PI * 2)) * Math.PI * 2;
      spinGoal = 0;
    };
    const onLeave = () => {
      mx = 0;
      my = 0;
    };
    scope.addEventListener("pointermove", onMove);
    scope.addEventListener("pointerdown", onDown);
    scope.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    let p = progress.get();
    let px = 0;
    let py = 0;
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);

    stage.onFrame((t, dt) => {
      if (!ready || pausedRef.current) return false;
      const goal = progress.get();
      const step = Math.min(dt, 0.05);
      const follow = 1 - Math.exp(-step * 9);
      const ease = 1 - Math.exp(-step * 4.5);
      p = stage.reduced ? goal : p + (goal - p) * follow;
      if (Math.abs(goal - p) < 0.0004) p = goal;
      px += (mx - px) * ease;
      py += (my - py) * ease;
      spin += (spinGoal - spin) * follow;

      // 1) Seramik yukarıdan aşağı taranıp çözülür, 2) katman katman yeniden basılır, 3) çeliğe döner
      const strip = smooth(0.06, 0.4, p);
      const build = clamp01((p - 0.44) / 0.38);
      const cut = p < 0.42 ? 1.02 - strip * 1.04 : -0.02 + build * 1.04;
      const cutting = cut < 1.01;
      uniforms.uCut.value = cutting ? cut : 2;
      uniforms.uLayers.value = p < 0.42 ? 0.3 : 1 - smooth(0.84, 0.97, p) * 0.85;
      uniforms.uSteel.value = p < 0.42 ? 0 : 0.35 + smooth(0.8, 0.95, p) * 0.65;
      if (steelMat) steelMat.envMapIntensity = 1 + uniforms.uSteel.value * 1.2;
      if (wireGroup) wireGroup.visible = cutting;
      wireClip.constant = -cut;
      plate.visible = cutting && cut > 0 && cut < 1;
      plate.position.y = cut;

      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      const wide = window.innerWidth >= 768;
      const s = shotAt(wide ? WIDE_SHOTS : NARROW_SHOTS, p);
      // Dar ekranda omuzlar kenardan taşmasın
      const fill = wide
        ? Math.min(s.fill, (w * 0.6) / h / 0.82)
        : Math.min(s.fill, (s.fill / 0.68) * ((w * 0.98) / h / 0.82));
      const dist = 1 / (2 * tanHalf * fill);
      const swaying = !stage.reduced && dragId < 0 && (!stage.touch || t < 9);
      const sway = swaying ? Math.sin(t * 0.55) * 0.09 : 0;
      turn.rotation.y += (sway + spin + px * 0.24 - turn.rotation.y) * (dragId < 0 ? ease : 0.6);
      turn.rotation.x = py * 0.045;

      const az = (s.az * Math.PI) / 180;
      const elv = (s.el * Math.PI) / 180;
      controls.target.set(0, s.look, 0);
      camera.position.set(
        Math.sin(az) * Math.cos(elv) * dist,
        s.look + Math.sin(elv) * dist,
        Math.cos(az) * Math.cos(elv) * dist,
      );
      camera.setViewOffset(w, h, (-s.sx * w) / 2, (s.sy * h) / 2, w, h);

      const moving =
        p !== goal ||
        Math.abs(mx - px) + Math.abs(my - py) > 0.002 ||
        Math.abs(spinGoal - spin) > 0.001 ||
        Math.abs(sway + spin + px * 0.24 - turn.rotation.y) > 0.0008;
      return swaying || moving;
    });

    wake.current = stage.invalidate;

    return () => {
      disposed = true;
      wake.current = null;
      scope.removeEventListener("pointermove", onMove);
      scope.removeEventListener("pointerdown", onDown);
      scope.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stage.dispose();
    };
  }, [progress, lite, onReady, onError]);

  return <div ref={host} className="h-full w-full" aria-hidden="true" />;
}
