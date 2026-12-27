"use client";

import { useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { THREE, createStage, shadowPlane } from "@/lib/three-kit";

export type ProductFinish = {
  id: string;
  name: string;
  hex: string;
};

export const PRODUCT_FINISHES: ProductFinish[] = [
  { id: "beyaz", name: "Mat Beyaz", hex: "#f4f4f2" },
  { id: "siyah", name: "Mat Siyah", hex: "#202531" },
  { id: "gri", name: "Çelik Gri", hex: "#8d949c" },
  { id: "kum", name: "Kum / Kil", hex: "#b89c82" },
];

export default function ProductModelViewer({
  modelUrl,
  color = PRODUCT_FINISHES[0].hex,
  name,
  onError,
}: {
  modelUrl: string;
  color?: string;
  name: string;
  onError?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const stageRef = useRef<ReturnType<typeof createStage> | null>(null);
  const initialColor = useRef(color);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initialColor.current = color;
    if (matRef.current) {
      matRef.current.color.set(color);
      stageRef.current?.invalidate();
    }
  }, [color]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, {
        fov: 30,
        cam: [0, 1.35, 4.1],
        target: [0, 0.78, 0],
        onContextLost: () => onError?.(),
      });
    } catch {
      onError?.();
      return;
    }

    stageRef.current = stage;
    const { scene, controls } = stage;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = 1.68;
    controls.autoRotate = !stage.reduced;
    controls.autoRotateSpeed = 0.85;

    const root = new THREE.Group();
    scene.add(root);

    // Fırçalanmış koyu çelik baskı tablası
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.07, 0.036, 80),
      new THREE.MeshStandardMaterial({ color: 0x0e1524, roughness: 0.55, metalness: 0.35 }),
    );
    bed.position.y = -0.02;
    root.add(bed);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.045, 0.0055, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x7fa6d1 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.001;
    root.add(ring);

    root.add(shadowPlane(1.2));

    let disposed = false;
    const loader = new GLTFLoader();

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;

        const mat = new THREE.MeshPhysicalMaterial({
          color: initialColor.current,
          roughness: 0.56,
          metalness: 0.0,
          clearcoat: 0.05,
          clearcoatRoughness: 0.78,
          envMapIntensity: 0.38,
          side: THREE.DoubleSide,
        });
        matRef.current = mat;

        const model = gltf.scene;
        let meshCount = 0;
        model.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.isMesh && m.geometry) {
            if (!m.geometry.getAttribute("normal")) {
              m.geometry.computeVertexNormals();
            }
            m.material = mat;
            meshCount++;
          }
        });

        if (meshCount === 0) {
          setLoading(false);
          onError?.();
          return;
        }

        // Modeli otomatik ölçekle ve tabla üzerine ortala
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.65 / maxDim;
        model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);
        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        model.position.y -= scaledBox.min.y;

        root.add(model);
        stage.invalidate();
        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) {
          setLoading(false);
          onError?.();
        }
      },
    );

    const onDown = () => {
      controls.autoRotate = false;
    };
    el.addEventListener("pointerdown", onDown);

    return () => {
      disposed = true;
      matRef.current = null;
      stageRef.current = null;
      el.removeEventListener("pointerdown", onDown);
      stage.dispose();
    };
  }, [modelUrl, onError]);

  return (
    <div className="relative h-full w-full bg-stage">
      <div
        ref={host}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`${name} etkileşimli 3D model önizlemesi`}
      />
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
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-stage/80 text-xs tabular-nums text-muted">
          3D model yükleniyor…
        </div>
      )}
    </div>
  );
}
