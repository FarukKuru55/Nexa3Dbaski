"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { THREE, cssColor, createFdmPrintMaterial, createLoader, createStage, setFilament, softboxLights } from "@/lib/three-kit";

const MODEL_URL = "/models/bust-pla.glb";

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
  { at: 1, az: 0, el: 3, fill: 0.92, look: 0.5, sx: 0.34, sy: -0.02 },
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

/** Ortak PLA+ malzemesi. Tarama sürerken baskının üst kenarında ince, temiz bir ışık bandı gezer. */
function bustMaterial(color: string, uCut: { value: number }) {
  const mat = createFdmPrintMaterial({
    color,
    shaded: true,
    extend: (s) => {
      s.uniforms.uCut = uCut;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vWorldY;")
        .replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;",
        );
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vWorldY;\nuniform float uCut;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          if (!gl_FrontFacing) diffuseColor.rgb *= 0.2;`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float below = uCut - vWorldY;
          float band = (1.0 - smoothstep(0.004, 0.012, below)) * 0.55 + (1.0 - smoothstep(0.0, 0.07, below)) * 0.1;
          totalEmissiveRadiance += vec3(0.85, 0.72, 0.55) * band * step(uCut, 0.998);`,
        );
    },
  });
  // Tarama kesitinde modelin içi de görünür
  mat.side = THREE.DoubleSide;
  return mat;
}

export default function BustScene({
  progress,
  flow,
  color,
  paused,
  onReady,
  onError,
}: {
  /** 0..1 tel kafes taraması; yalnızca düğme sürer. */
  progress: MotionValue<number>;
  /** 0..1 telefonda kaydırma; yalnızca kamerayı gezdirir. */
  flow: MotionValue<number>;
  /** Filament rengi. */
  color: string;
  /** Fotoğraf görünümündeyken sahne çizilmez. */
  paused: boolean;
  onReady: () => void;
  onError: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const wake = useRef<(() => void) | null>(null);
  const colorRef = useRef(color);
  const paint = useRef<((hex: string) => void) | null>(null);

  useEffect(() => {
    colorRef.current = color;
    paint.current?.(color);
  }, [color]);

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
        minRatio: 1.5,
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

    softboxLights(stage, { shadow: 0.75, touchShadow: true });
    // Gölge haritası her karede değil, yalnızca büst dönünce ya da kesilince yenilenir
    renderer.shadowMap.autoUpdate = false;

    const uCut = { value: 2 };
    const wireClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    // Basılmamış bölüm gölge de düşürmez
    const printClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2);
    renderer.localClippingEnabled = true;

    const turn = new THREE.Group();
    scene.add(turn);

    // Tarama düzlemi: ince çerçeve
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
        new THREE.LineBasicMaterial({ color: cssColor(el, "--color-foreground"), transparent: true, opacity: 0.95 }),
      ),
    );
    const film = new THREE.Mesh(
      new THREE.PlaneGeometry(half[0] * 2, half[1] * 2),
      new THREE.MeshBasicMaterial({
        color: cssColor(el, "--color-sand"),
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    film.rotation.x = -Math.PI / 2;
    film.position.z = -0.06;
    plate.add(film);
    plate.visible = false;
    turn.add(plate);

    let wireGroup: THREE.Group | null = null;
    let makeWire: (() => void) | null = null;
    let shadowKey = NaN;
    let disposed = false;
    let ready = false;

    createLoader().load(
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
        const mat = bustMaterial(colorRef.current, uCut);
        mat.clippingPlanes = [printClip];
        mat.clipShadows = true;
        const bust = new THREE.Mesh(g, mat);
        bust.castShadow = bust.receiveShadow = true;
        turn.add(bust);
        paint.current = (hex) => {
          setFilament(mat, hex);
          stage.invalidate();
        };

        // Kafes yalnızca tarama ilk başladığında kurulur; açılışta telefonu bekletmez
        makeWire = () => {
          const { solid, wire } = buildWire(g);
          wireGroup = new THREE.Group();
          const mask = new THREE.Mesh(
            solid,
            new THREE.MeshBasicMaterial({
              color: cssColor(el, "--color-stage"),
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
              color: cssColor(el, "--color-accent"),
              transparent: true,
              opacity: 0.62,
              clippingPlanes: [wireClip],
            }),
          );
          lines.renderOrder = 2;
          wireGroup.add(mask, lines);
          turn.add(wireGroup);
        };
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
    let f = flow.get();
    let px = 0;
    let py = 0;
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);

    stage.onFrame((t, dt) => {
      if (!ready || pausedRef.current) return false;
      const goal = progress.get();
      const step = Math.min(dt, 0.05);
      const follow = 1 - Math.exp(-step * 9);
      const ease = 1 - Math.exp(-step * 4.5);
      // 0 ve 1 aynı bitmiş baskıdır; tarama baştan başlarken geriye sarılmaz
      p = stage.reduced || Math.abs(goal - p) > 0.9 ? goal : p + (goal - p) * follow;
      if (Math.abs(goal - p) < 0.0004) p = goal;
      const flowGoal = flow.get();
      f = stage.reduced ? flowGoal : f + (flowGoal - f) * follow;
      if (Math.abs(flowGoal - f) < 0.0004) f = flowGoal;
      px += (mx - px) * ease;
      py += (my - py) * ease;
      spin += (spinGoal - spin) * follow;

      // 1) Baskı yukarıdan aşağı taranıp tel kafese çözülür, 2) katman katman yeniden basılır
      const strip = smooth(0.06, 0.4, p);
      const build = clamp01((p - 0.44) / 0.38);
      const cut = p < 0.42 ? 1.02 - strip * 1.04 : -0.02 + build * 1.04;
      const cutting = cut < 1.01;
      uCut.value = cutting ? cut : 2;
      printClip.constant = uCut.value;
      if (cutting && !wireGroup) makeWire?.();
      if (wireGroup) wireGroup.visible = cutting;
      wireClip.constant = -cut;
      plate.visible = cutting && cut > 0 && cut < 1;
      plate.position.y = cut;

      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      const wide = window.innerWidth >= 768;
      const s = wide ? shotAt(WIDE_SHOTS, p) : shotAt(NARROW_SHOTS, f);
      // Dar ekranda omuzlar kenardan taşmasın
      const fill = wide
        ? Math.min(s.fill, (w * 0.6) / h / 0.82)
        : Math.min(s.fill, (s.fill / 0.68) * ((w * 0.98) / h / 0.82));
      const dist = 1 / (2 * tanHalf * fill);
      const swaying = !stage.reduced && dragId < 0 && (!stage.touch || t < 9);
      const sway = swaying ? Math.sin(t * 0.55) * 0.09 : 0;
      turn.rotation.y += (sway + spin + px * 0.24 - turn.rotation.y) * (dragId < 0 ? ease : 0.6);
      turn.rotation.x = py * 0.045;
      const pose = Math.round((turn.rotation.y + turn.rotation.x) * 160) + uCut.value * 1000;
      if (pose !== shadowKey) {
        shadowKey = pose;
        renderer.shadowMap.needsUpdate = true;
      }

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
        f !== flowGoal ||
        Math.abs(mx - px) + Math.abs(my - py) > 0.002 ||
        Math.abs(spinGoal - spin) > 0.001 ||
        Math.abs(sway + spin + px * 0.24 - turn.rotation.y) > 0.0008;
      return swaying || moving;
    });

    wake.current = stage.invalidate;

    return () => {
      disposed = true;
      wake.current = null;
      paint.current = null;
      scope.removeEventListener("pointermove", onMove);
      scope.removeEventListener("pointerdown", onDown);
      scope.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stage.dispose();
    };
  }, [progress, flow, onReady, onError]);

  return <div ref={host} className="h-full w-full" aria-hidden="true" />;
}
