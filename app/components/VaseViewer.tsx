"use client";

import { useEffect, useRef } from "react";
import { THREE, createStage, shadowPlane } from "@/lib/three-kit";

const H = 2.2; // vazo yüksekliği
const LAYERS = 140; // görünen katman sayısı
const ROWS_PER_LAYER = 4;
const SEG = 168;
const FLUTES = 12;

/** Profil: yükseklikle (0..1) yarıçap. Spiral kıvrımlı, boyun bölgesi daralan vazo. */
function profile() {
  const pts = [
    [0.0, 0.34],
    [0.08, 0.42],
    [0.3, 0.5],
    [0.5, 0.42],
    [0.68, 0.27],
    [0.82, 0.22],
    [0.92, 0.3],
    [1.0, 0.4],
  ].map(([t, r]) => new THREE.Vector2(r, t));
  return new THREE.SplineCurve(pts);
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function buildVase() {
  const rows = LAYERS * ROWS_PER_LAYER + 1;
  const cols = SEG + 1;
  const curve = profile();
  const positions = new Float32Array(rows * cols * 3);

  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const base = curve.getPoint(t).x;
    const layerPhase = (i / ROWS_PER_LAYER) * Math.PI * 2;
    const ripple = 1 + 0.007 * Math.sin(layerPhase);
    const amp = 0.1 * smooth(0.04, 0.3, t) * (1 - 0.55 * smooth(0.8, 1, t));
    const twist = 4.2 * t;
    const y = t * H;
    for (let j = 0; j < cols; j++) {
      const th = (j / SEG) * Math.PI * 2;
      const r = base * ripple * (1 + amp * Math.cos(FLUTES * th + twist));
      const k = (i * cols + j) * 3;
      positions[k] = Math.cos(th) * r;
      positions[k + 1] = y;
      positions[k + 2] = Math.sin(th) * r;
    }
  }

  const idx = new Uint32Array((rows - 1) * SEG * 6);
  let n = 0;
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < SEG; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      idx[n++] = a;
      idx[n++] = c;
      idx[n++] = b;
      idx[n++] = b;
      idx[n++] = c;
      idx[n++] = d;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();

  // Dikiş çizgisindeki normalleri ortala
  const nor = geo.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < rows; i++) {
    const a = i * cols;
    const b = a + SEG;
    const x = (nor.getX(a) + nor.getX(b)) / 2;
    const y = (nor.getY(a) + nor.getY(b)) / 2;
    const z = (nor.getZ(a) + nor.getZ(b)) / 2;
    nor.setXYZ(a, x, y, z);
    nor.setXYZ(b, x, y, z);
  }
  return { geo, rows, curve };
}

export default function VaseViewer({
  color,
  onError,
}: {
  color: string;
  onError?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const colorRef = useRef(color);

  useEffect(() => {
    colorRef.current = color;
    matRef.current?.color.set(color);
  }, [color]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, { cam: [0, 1.7, 5.6], target: [0, 1.0, 0] });
    } catch {
      onError?.();
      return;
    }
    const { scene, controls } = stage;

    controls.autoRotate = !stage.reduced;
    controls.autoRotateSpeed = 1.6;
    controls.minPolarAngle = 0.75;
    controls.maxPolarAngle = 1.6;

    // Baskı tablası
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.25, 0.05, 96),
      new THREE.MeshStandardMaterial({ color: 0x151823, roughness: 0.6, metalness: 0.3 }),
    );
    bed.position.y = -0.026;
    scene.add(bed);
    const bedRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.008, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x6ea8ff }),
    );
    bedRing.rotation.x = Math.PI / 2;
    scene.add(bedRing);
    scene.add(shadowPlane(1.1));

    // Vazo
    const { geo, rows, curve } = buildVase();
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorRef.current,
      roughness: 0.52,
      metalness: 0,
      clearcoat: 0.15,
      clearcoatRoughness: 0.55,
      side: THREE.DoubleSide,
    });
    matRef.current = mat;
    const vase = new THREE.Mesh(geo, mat);
    scene.add(vase);

    // Nozul
    const nozzle = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0xb9c4d8, metalness: 0.9, roughness: 0.25 }),
    );
    cone.rotation.x = Math.PI;
    cone.position.y = 0.08;
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x6ea8ff }),
    );
    nozzle.add(cone, glow);
    scene.add(nozzle);

    const totalIdx = (rows - 1) * SEG * 6;
    const DURATION = 3.4;
    let start = -1;
    const setProgress = (p: number) => {
      const r = Math.max(2, Math.floor(p * (rows - 1)));
      geo.setDrawRange(0, r * SEG * 6);
    };

    if (stage.reduced) {
      geo.setDrawRange(0, totalIdx);
      nozzle.visible = false;
    } else {
      setProgress(0.0);
    }

    stage.onFrame((t) => {
      if (stage.reduced) return;
      if (start < 0) start = t;
      const p = Math.min(1, (t - start) / DURATION);
      if (p < 1) {
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setProgress(e);
        const ty = e;
        const r = curve.getPoint(ty).x * 1.02;
        const a = t * 38;
        nozzle.position.set(Math.cos(a) * r, ty * H, Math.sin(a) * r);
      } else if (nozzle.visible) {
        geo.setDrawRange(0, totalIdx);
        nozzle.position.y += 0.06;
        nozzle.scale.multiplyScalar(0.9);
        if (nozzle.scale.x < 0.05) nozzle.visible = false;
      }
    });

    return () => {
      matRef.current = null;
      stage.dispose();
    };
  }, [onError]);

  return (
    <div
      ref={host}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Katman katman basılan, sürükleyerek döndürülebilen 3 boyutlu spiral vazo"
    />
  );
}
