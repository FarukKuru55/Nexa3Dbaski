"use client";

import { useEffect, useRef } from "react";
import { THREE, createStage, shadowPlane } from "@/lib/three-kit";

const SIZES = [
  { id: "15", cm: 15, x: -2.3 },
  { id: "20", cm: 20, x: 0 },
  { id: "25", cm: 25, x: 2.65 },
];

/** Örnek büst formu: katman izli, yüzsüz bir dönel gövde. Müşterinin yüzünü temsil etmez. */
function bustGeometry() {
  const pts = [
    [0, 0], [0.5, 0], [0.52, 0.04], [0.5, 0.11], [0.42, 0.19], [0.3, 0.26], [0.17, 0.31],
    [0.125, 0.36], [0.12, 0.42], [0.15, 0.47], [0.19, 0.54], [0.21, 0.64], [0.21, 0.74],
    [0.19, 0.85], [0.14, 0.94], [0.07, 0.99], [0, 1.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(pts);
  const smooth = curve.getPoints(260).map((p) => {
    const ripple = 1 + 0.006 * Math.sin(p.y * 70 * Math.PI * 2);
    return new THREE.Vector2(Math.max(0, p.x) * ripple, p.y);
  });
  return new THREE.LatheGeometry(smooth, 80);
}

function drawPlaque(canvas: HTMLCanvasElement, text: string, font: string) {
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#171b27";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  if (!text.trim()) return;
  let size = 96;
  ctx.fillStyle = "#eceff6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  do {
    ctx.font = `600 ${size}px ${font}`;
    size -= 4;
  } while (ctx.measureText(text).width > canvas.width - 90 && size > 24);
  ctx.fillText(text.trim(), canvas.width / 2, canvas.height / 2 + 4);
}

type Api = {
  select: (id: string) => void;
  setText: (t: string) => void;
};

export default function BustViewer({
  sizeId,
  text,
  single = false,
  onError,
}: {
  sizeId: string;
  text: string;
  single?: boolean;
  onError?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const initial = useRef({ sizeId, text });

  useEffect(() => {
    api.current?.select(sizeId);
  }, [sizeId]);
  useEffect(() => {
    api.current?.setText(text);
  }, [text]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: ReturnType<typeof createStage>;
    try {
      stage = createStage(el, { fov: 30, cam: [0, 1.6, 9], target: [0, 1.0, 0] });
    } catch {
      onError?.();
      return;
    }
    const { scene, controls, camera } = stage;
    controls.minPolarAngle = 1.0;
    controls.maxPolarAngle = 1.7;
    controls.minAzimuthAngle = -0.9;
    controls.maxAzimuthAngle = 0.9;

    const fontFamily = getComputedStyle(document.body).fontFamily || "sans-serif";
    const geo = bustGeometry();
    const list = single ? SIZES.filter((s) => s.id === "20").map((s) => ({ ...s, x: 0 })) : SIZES;

    const root = new THREE.Group();
    root.position.x = single ? 0 : -0.435;
    scene.add(root);

    const items = list.map((s) => {
      const sc = (s.cm / 25) * 2.0;
      const g = new THREE.Group();
      g.position.x = s.x;
      g.scale.setScalar(sc);

      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 190;
      drawPlaque(canvas, "", fontFamily);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const plainMat = new THREE.MeshStandardMaterial({ color: 0x171b27, roughness: 0.6 });
      const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 0.7), [
        plainMat, plainMat, plainMat, plainMat, faceMat, plainMat,
      ]);
      plinth.position.y = 0.14;
      const bustMat = new THREE.MeshPhysicalMaterial({
        color: 0x39404f,
        roughness: 0.5,
        clearcoat: 0.12,
        clearcoatRoughness: 0.6,
      });
      const bust = new THREE.Mesh(geo, bustMat);
      bust.position.y = 0.28;
      bust.scale.set(1.0, 1.0, 0.82);
      g.add(plinth, bust);
      root.add(g);
      return { id: s.id, g, bustMat, canvas, tex, sc };
    });

    root.add(shadowPlane(single ? 2.2 : 5.2));

    const apply = (id: string) => {
      items.forEach((it) => {
        it.bustMat.color.set(it.id === id ? 0xe6eaf3 : 0x39404f);
        it.bustMat.emissive.set(it.id === id ? 0x0a1224 : 0x000000);
      });
    };
    const setText = (t: string) => {
      const sel = items.find((it) => it.id === (single ? "20" : currentId));
      if (!sel) return;
      drawPlaque(sel.canvas, t, fontFamily);
      sel.tex.needsUpdate = true;
    };
    let currentId = initial.current.sizeId;
    let currentText = initial.current.text;
    api.current = {
      select: (id) => {
        currentId = id;
        apply(id);
        items.forEach((it) => {
          drawPlaque(it.canvas, it.id === id ? currentText : "", fontFamily);
          it.tex.needsUpdate = true;
        });
      },
      setText: (t) => {
        currentText = t;
        setText(t);
      },
    };
    api.current.select(currentId);
    api.current.setText(currentText);

    const totalW = single ? 3.2 : 7.9;
    let interacted = false;
    el.addEventListener("pointerdown", () => {
      interacted = true;
    });

    stage.onFrame((t) => {
      const h = Math.tan((camera.fov * Math.PI) / 360);
      const dist = Math.max(totalW / 2 / (h * camera.aspect), 5.2);
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (Math.abs(camera.position.distanceTo(controls.target) - dist) > 0.05) {
        camera.position.copy(controls.target).addScaledVector(dir, dist);
      }
      if (!interacted && !stage.reduced) root.rotation.y = Math.sin(t * 0.5) * 0.5;
      else if (interacted) root.rotation.y *= 0.96;
    });

    return () => {
      api.current = null;
      items.forEach((it) => it.tex.dispose());
      stage.dispose();
    };
  }, [single, onError]);

  return (
    <div
      ref={host}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Seçtiğiniz boyuta göre 3 boyutlu örnek büst önizlemesi"
    />
  );
}
