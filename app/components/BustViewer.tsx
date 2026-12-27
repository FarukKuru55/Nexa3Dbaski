"use client";

import { useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { THREE, createFdmPrintMaterial, createStage, shadowPlane, softboxLights } from "@/lib/three-kit";

/** Seçili olmayan boylar: geri planda duran ama yüzü okunan mat taş grisi. */
const IDLE_COLOR = "#8c8983";
/** Kaide: mat koyu antrasit PLA. */
const PLINTH_COLOR = "#343941";
/** Santimetre başına görünen katman (gerçek 0.12 mm ekranda piksel altı kalır). */
const LAYERS_PER_CM = 5;

const MODEL_URL = "/models/bust-sample.glb";

const SIZES = [
  { id: "15", cm: 15, x: -1.55 },
  { id: "20", cm: 20, x: 0 },
  { id: "25", cm: 25, x: 1.85 },
];

// Y (0..1) yüksekliğine göre gerçek büstün yatay kontur yarıçapları (nozul takibi için)
const CONTOUR: [number, number][] = [
  [0.22, 0.19], [0.25, 0.21], [0.26, 0.22], [0.29, 0.24], [0.31, 0.27],
  [0.34, 0.29], [0.36, 0.31], [0.38, 0.32], [0.37, 0.32], [0.27, 0.30],
  [0.17, 0.29], [0.12, 0.27], [0.13, 0.29], [0.15, 0.30], [0.17, 0.32],
  [0.19, 0.33], [0.20, 0.33], [0.19, 0.32], [0.17, 0.30], [0.13, 0.26],
  [0.09, 0.20],
];

function sampleContour(t: number): [number, number] {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (CONTOUR.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(CONTOUR.length - 1, idx + 1);
  const f = scaled - idx;
  return [
    CONTOUR[idx][0] + (CONTOUR[next][0] - CONTOUR[idx][0]) * f,
    CONTOUR[idx][1] + (CONTOUR[next][1] - CONTOUR[idx][1]) * f,
  ];
}

let cachedGeometryPromise: Promise<THREE.BufferGeometry> | null = null;

function loadBustGeometry(): Promise<THREE.BufferGeometry> {
  if (!cachedGeometryPromise) {
    cachedGeometryPromise = new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.load(
        MODEL_URL,
        (gltf) => {
          let found: THREE.BufferGeometry | null = null;
          gltf.scene.traverse((obj) => {
            if (!found && (obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              if (mesh.geometry) {
                found = mesh.geometry.clone();
                if (!found.getAttribute("normal")) {
                  found.computeVertexNormals();
                }
              }
            }
          });
          if (found) {
            resolve(found);
          } else {
            cachedGeometryPromise = null;
            reject(new Error("GLB içinde mesh bulunamadı."));
          }
        },
        undefined,
        (err) => {
          cachedGeometryPromise = null;
          reject(err);
        },
      );
    });
  }
  return cachedGeometryPromise;
}

function drawPlaque(canvas: HTMLCanvasElement, text: string, font: string, active = false) {
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = PLINTH_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = active ? "#7fa6d1" : "rgba(180,198,224,0.22)";
  ctx.lineWidth = active ? 6 : 3;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  if (!text.trim()) return;
  let size = 96;
  ctx.fillStyle = "#e8eef7";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  do {
    ctx.font = `600 ${size}px ${font}`;
    size -= 4;
  } while (ctx.measureText(text).width > canvas.width - 96 && size > 24);
  ctx.fillText(text.trim(), canvas.width / 2, canvas.height / 2 + 4);
}

/** Üç boylu önizlemedeki bir tam salınımın süresi (sn). */
const SWAY_PERIOD = (2 * Math.PI) / 0.45;

type Api = {
  select: (id: string) => void;
  setText: (t: string) => void;
  setColor: (hex: string) => void;
  setProgress: (p: number | null) => void;
};

export default function BustViewer({
  sizeId,
  text,
  single = false,
  color = "#EAE7E0",
  animatePrint = false,
  /** null: otomatik baskı animasyonu, 0..1: manuel Z-ekseni katman tarama */
  manualProgress = null,
  onProgress,
  onError,
}: {
  sizeId: string;
  text: string;
  single?: boolean;
  color?: string;
  animatePrint?: boolean;
  manualProgress?: number | null;
  onProgress?: (p: number) => void;
  onError?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const initial = useRef({ sizeId, text, color, manualProgress });
  const onProgressRef = useRef(onProgress);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    initial.current.sizeId = sizeId;
    api.current?.select(sizeId);
  }, [sizeId]);

  useEffect(() => {
    initial.current.text = text;
    api.current?.setText(text);
  }, [text]);

  useEffect(() => {
    initial.current.color = color;
    api.current?.setColor(color);
  }, [color]);

  useEffect(() => {
    initial.current.manualProgress = manualProgress;
    api.current?.setProgress(manualProgress);
  }, [manualProgress]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, {
        fov: 28,
        cam: single ? [0, 1.38, 4.35] : [0, 1.45, 7.6],
        target: single ? [0, 0.96, 0] : [0, 1.0, 0],
        onContextLost: () => onError?.(),
      });
    } catch {
      onError?.();
      return;
    }

    const { scene, controls, camera } = stage;

    softboxLights(stage, { shadow: single ? 1.4 : 3.2, height: 2.2 });

    controls.minPolarAngle = 0.85;
    controls.maxPolarAngle = 1.72;
    if (!single) {
      controls.minAzimuthAngle = -0.95;
      controls.maxAzimuthAngle = 0.95;
    } else {
      controls.autoRotate = !stage.reduced;
      controls.autoRotateSpeed = 0.75;
    }

    const fontFamily = getComputedStyle(document.body).fontFamily || "sans-serif";
    const list = single
      ? SIZES.filter((s) => s.id === "20").map((s) => ({ ...s, x: 0 }))
      : SIZES;

    const root = new THREE.Group();
    root.position.x = single ? 0 : -0.25;
    scene.add(root);

    // Tekli Hero sahnesinde fare hareketine yumuşak paralaks tepkisi veren iç grup
    const parallaxGroup = new THREE.Group();
    root.add(parallaxGroup);

    if (single) {
      // Fırçalanmış koyu çelik baskı tablası
      const bed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.96, 0.98, 0.038, 80),
        new THREE.MeshStandardMaterial({ color: 0x0e1524, roughness: 0.55, metalness: 0.35 }),
      );
      bed.position.y = -0.02;
      parallaxGroup.add(bed);

      // Teknik çelik kalibrasyon halkaları (#7FA6D1 dış halka + sönük iç halka)
      const bedRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.955, 0.0055, 8, 96),
        new THREE.MeshBasicMaterial({ color: 0x7fa6d1 }),
      );
      bedRing.rotation.x = Math.PI / 2;
      bedRing.position.y = -0.001;
      parallaxGroup.add(bedRing);

      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.003, 6, 72),
        new THREE.MeshBasicMaterial({ color: 0x2a3b55 }),
      );
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = -0.001;
      parallaxGroup.add(innerRing);
    }

    parallaxGroup.add(shadowPlane(single ? 1.25 : 4.2));

    let disposed = false;
    let instanceGeo: THREE.BufferGeometry | null = null;
    let totalIdx = 0;
    let nozzle: THREE.Group | null = null;
    const canScrubOrAnimate = animatePrint && single;
    const singleScale = 1.65;
    const plinthH = 0.16;

    const items: {
      id: string;
      bustMat: THREE.MeshStandardMaterial;
      canvas: HTMLCanvasElement;
      tex: THREE.CanvasTexture;
    }[] = [];

    let currentId = initial.current.sizeId;
    let currentText = initial.current.text;
    let currentColor = initial.current.color;
    let currentManual: number | null = initial.current.manualProgress;

    const applyVisuals = () => {
      items.forEach((it) => {
        const active = single || it.id === currentId;
        it.bustMat.color.set(active ? currentColor : IDLE_COLOR);
        drawPlaque(it.canvas, active ? currentText : "", fontFamily, active && !single);
        it.tex.needsUpdate = true;
      });
      stage.invalidate();
    };

    const applyLayerProgress = (p: number, timeForAngle: number) => {
      if (!instanceGeo) return;
      stage.invalidate();
      const clamped = Math.min(1, Math.max(0, p));
      if (clamped >= 0.999) {
        instanceGeo.setDrawRange(0, totalIdx);
      } else {
        const drawTris = Math.floor((clamped * totalIdx) / 3);
        instanceGeo.setDrawRange(0, drawTris * 3);
      }
      if (nozzle) {
        if (clamped > 0.005 && clamped < 0.995) {
          nozzle.visible = true;
          nozzle.scale.setScalar(1);
          const [rx, rz] = sampleContour(clamped);
          const angle = timeForAngle;
          nozzle.position.set(
            Math.cos(angle) * rx * singleScale,
            (plinthH + clamped) * singleScale,
            Math.sin(angle) * rz * singleScale,
          );
        } else if (currentManual !== null) {
          nozzle.visible = false;
        }
      }
    };

    api.current = {
      select: (id) => {
        currentId = id;
        applyVisuals();
      },
      setText: (t) => {
        currentText = t;
        applyVisuals();
      },
      setColor: (hex) => {
        currentColor = hex;
        applyVisuals();
      },
      setProgress: (p) => {
        currentManual = p;
        if (p !== null) {
          applyLayerProgress(p, p * 44);
        }
      },
    };

    let printStart = -1;
    let lastReported = -1;
    const DURATION = 2.8;

    loadBustGeometry()
      .then((masterGeo) => {
        if (disposed) return;

        instanceGeo = masterGeo.clone();
        const indexAttr = instanceGeo.getIndex();
        totalIdx = indexAttr ? indexAttr.count : instanceGeo.getAttribute("position").count;

        list.forEach((s) => {
          const sc = single ? singleScale : (s.cm / 25) * 2.0;
          const g = new THREE.Group();
          g.position.x = s.x;
          g.scale.setScalar(sc);

          const canvas = document.createElement("canvas");
          canvas.width = 1024;
          canvas.height = 240;
          drawPlaque(canvas, "", fontFamily);
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;

          const layers = s.cm * LAYERS_PER_CM;
          const plainMat = createFdmPrintMaterial({ color: PLINTH_COLOR, layers, bump: 0.004 });
          const faceMat = createFdmPrintMaterial({ color: 0xffffff, map: tex, layers, bump: 0.004 });
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, plinthH, 0.54), [
            plainMat,
            plainMat,
            plainMat,
            plainMat,
            faceMat,
            plainMat,
          ]);
          plinth.position.y = plinthH / 2;

          const bustMat = createFdmPrintMaterial({ color: currentColor, layers, bump: 0.004 });
          const bust = new THREE.Mesh(instanceGeo!, bustMat);
          bust.position.y = plinthH;
          plinth.castShadow = plinth.receiveShadow = true;
          bust.castShadow = bust.receiveShadow = true;

          g.add(plinth, bust);
          parallaxGroup.add(g);
          items.push({ id: s.id, bustMat, canvas, tex });
        });

        if (canScrubOrAnimate) {
          nozzle = new THREE.Group();
          const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.056, 0.056, 0.05, 24),
            new THREE.MeshStandardMaterial({ color: 0x1c2b42, metalness: 0.6, roughness: 0.35 }),
          );
          collar.position.y = 0.14;
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(0.05, 0.12, 24),
            new THREE.MeshStandardMaterial({ color: 0xbcc8db, metalness: 0.88, roughness: 0.24 }),
          );
          cone.rotation.x = Math.PI;
          cone.position.y = 0.06;
          const tip = new THREE.Mesh(
            new THREE.SphereGeometry(0.017, 14, 14),
            new THREE.MeshBasicMaterial({ color: 0x7fa6d1 }),
          );
          nozzle.add(collar, cone, tip);
          parallaxGroup.add(nozzle);

          if (currentManual !== null) {
            applyLayerProgress(currentManual, currentManual * 44);
          } else if (stage.reduced) {
            instanceGeo.setDrawRange(0, totalIdx);
            nozzle.visible = false;
            onProgressRef.current?.(1);
          } else {
            instanceGeo.setDrawRange(0, 0);
          }
        } else {
          instanceGeo.setDrawRange(0, totalIdx);
        }

        currentId = initial.current.sizeId;
        currentText = initial.current.text;
        currentColor = initial.current.color;
        applyVisuals();
        setLoading(false);
      })
      .catch(() => {
        if (!disposed) {
          setLoading(false);
          onError?.();
        }
      });

    const totalW = single ? 2.15 : 5.4;
    let interacted = false;
    let pointerDragging = false;
    let targetPx = 0;
    let targetPy = 0;

    const onDown = () => {
      interacted = true;
      pointerDragging = true;
      controls.autoRotate = false;
    };
    const onUp = () => {
      pointerDragging = false;
    };
    const parallaxScope = (single ? el.closest("section") : null) ?? el;
    const onMove = (e: Event) => {
      if (!single || stage.reduced || pointerDragging) return;
      const pe = e as PointerEvent;
      if (pe.pointerType !== "mouse") return;
      const rect = parallaxScope.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((pe.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((pe.clientY - rect.top) / rect.height) * 2 - 1;
      targetPx = Math.max(-1, Math.min(1, nx));
      targetPy = Math.max(-1, Math.min(1, ny));
    };
    const onLeave = () => {
      targetPx = 0;
      targetPy = 0;
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    if (single) {
      parallaxScope.addEventListener("pointermove", onMove);
      parallaxScope.addEventListener("pointerleave", onLeave);
    }

    stage.onFrame((t, dt) => {
      let active = false;
      const h = Math.tan((camera.fov * Math.PI) / 360);
      const minDist = single ? 3.85 : 5.1;
      const dist = Math.max(totalW / 2 / (h * camera.aspect), minDist);
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (Math.abs(camera.position.distanceTo(controls.target) - dist) > 0.05) {
        camera.position.copy(controls.target).addScaledVector(dir, dist);
      }

      if (single && !stage.reduced) {
        const smooth = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5);
        const goalRotY = pointerDragging ? 0 : targetPx * 0.22;
        const goalRotX = pointerDragging ? 0 : targetPy * 0.075;
        parallaxGroup.rotation.y += (goalRotY - parallaxGroup.rotation.y) * smooth;
        parallaxGroup.rotation.x += (goalRotX - parallaxGroup.rotation.x) * smooth;
        active =
          Math.abs(goalRotY - parallaxGroup.rotation.y) +
            Math.abs(goalRotX - parallaxGroup.rotation.x) >
          0.0005;
      }

      if (!single) {
        // Dokunmatik cihazda tek bir tanıtım salınımı yapıp durur, masaüstünde sürer
        const swaying = !interacted && !stage.reduced && (!stage.touch || t < SWAY_PERIOD);
        if (swaying) {
          root.rotation.y = Math.sin(t * 0.45) * 0.35;
          active = true;
        } else if (Math.abs(root.rotation.y) > 0.0005) {
          root.rotation.y *= 0.96;
          active = true;
        }
      }

      if (canScrubOrAnimate && instanceGeo && nozzle && currentManual === null && !stage.reduced) {
        if (printStart < 0) printStart = t;
        const p = Math.min(1, (t - printStart) / DURATION);
        if (p < 1) {
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          applyLayerProgress(e, t * 28);
          if (Math.abs(e - lastReported) >= 0.012) {
            lastReported = e;
            onProgressRef.current?.(e);
          }
        } else {
          if (lastReported < 1) {
            lastReported = 1;
            onProgressRef.current?.(1);
          }
          if (nozzle.visible) {
            instanceGeo.setDrawRange(0, totalIdx);
            nozzle.position.y += 0.045;
            nozzle.scale.multiplyScalar(0.9);
            if (nozzle.scale.x < 0.05) nozzle.visible = false;
            active = true;
          }
        }
      }
      return active;
    });

    return () => {
      disposed = true;
      api.current = null;
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      if (single) {
        parallaxScope.removeEventListener("pointermove", onMove);
        parallaxScope.removeEventListener("pointerleave", onLeave);
      }
      items.forEach((it) => it.tex.dispose());
      stage.dispose();
    };
  }, [single, animatePrint, onError]);

  return (
    <div className={`relative h-full w-full ${single ? "bg-stage" : ""}`}>
      <div
        ref={host}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label="Gerçek 3D portre büst modeli etkileşimli önizlemesi"
      />
      {/* 4 köşe teknik kalibrasyon işaretleri (+) */}
      {single && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 flex flex-col justify-between text-[13px] font-light leading-none text-steel/55 select-none"
        >
          <div className="flex justify-between">
            <span>+</span>
            <span>+</span>
          </div>
          <div className="flex justify-between">
            <span>+</span>
            <span>+</span>
          </div>
        </div>
      )}
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs tabular-nums text-foreground/70">
          3D büst modeli yükleniyor…
        </div>
      )}
    </div>
  );
}
