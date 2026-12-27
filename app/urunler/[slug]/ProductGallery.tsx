"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const PRODUCT_FINISHES = [
  { id: "beyaz", name: "Mat Beyaz", hex: "#f4f4f2" },
  { id: "siyah", name: "Mat Siyah", hex: "#202531" },
  { id: "gri", name: "Çelik Gri", hex: "#8d949c" },
  { id: "kum", name: "Kum / Kil", hex: "#b89c82" },
] as const;

const ProductModelViewer = dynamic(() => import("@/app/components/ProductModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-stage text-xs tabular-nums text-muted">
      3D görüntüleyici hazırlanıyor…
    </div>
  ),
});

export default function ProductGallery({
  images,
  name,
  modelUrl,
}: {
  images: string[];
  name: string;
  modelUrl?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<"foto" | "3d">("foto");
  const [finish, setFinish] = useState<(typeof PRODUCT_FINISHES)[number]>(PRODUCT_FINISHES[0]);
  const [glFailed, setGlFailed] = useState(false);

  const handleGlError = useCallback(() => {
    setGlFailed(true);
    setMode("foto");
  }, []);

  const canShow3d = Boolean(modelUrl) && !glFailed;
  const show3d = canShow3d && mode === "3d";

  return (
    <div className="flex flex-col gap-3">
      {canShow3d && (
        <div className="flex items-center justify-between gap-3">
          <div role="group" aria-label="Ürün görünüm modu" className="well inline-flex p-0.5">
            <button
              type="button"
              aria-pressed={!show3d}
              onClick={() => setMode("foto")}
              className="segment"
            >
              Fotoğraflar
            </button>
            <button
              type="button"
              aria-pressed={show3d}
              onClick={() => setMode("3d")}
              className="segment"
            >
              3D Görünüm
            </button>
          </div>
          {show3d && <span className="text-xs text-muted">Sürükleyerek döndürün</span>}
        </div>
      )}

      {show3d && modelUrl ? (
        <div className="glass overflow-hidden">
          <div className="relative aspect-square w-full overflow-hidden bg-stage md:aspect-square">
            <ProductModelViewer
              modelUrl={modelUrl}
              color={finish.hex}
              name={name}
              onError={handleGlError}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2">
            <div className="-ml-2 flex items-center" role="radiogroup" aria-label="Filament rengi">
              {PRODUCT_FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={f.id === finish.id}
                  aria-label={f.name}
                  title={f.name}
                  onClick={() => setFinish(f)}
                  className="group flex h-11 w-11 items-center justify-center"
                >
                  <span
                    className={`h-7 w-7 rounded-full border-2 transition-shadow duration-150 ${
                      f.id === finish.id
                        ? "border-[#9fc3ec] shadow-[0_0_16px_-1px_rgba(127,166,209,0.8)]"
                        : "border-line group-hover:border-steel"
                    }`}
                    style={{ backgroundColor: f.hex }}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs text-muted">
              Renk önizlemesi: <span className="text-foreground">{finish.name}</span>
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <div className="glass p-1.5 sm:p-2">
            <div className="layer-texture relative aspect-square w-full overflow-hidden rounded-[0.7rem] bg-secondary">
              <Image
                key={images[idx]}
                src={images[idx]}
                alt={`${name} - fotoğraf ${idx + 1}`}
                fill
                preload
                className="anim-fade object-cover"
                sizes="(max-width: 768px) 100vw, 55vw"
              />
              <span aria-hidden="true" className="studio-light" />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[0.7rem] shadow-[inset_0_0_0_1px_rgba(180,198,224,0.18),inset_0_1px_0_rgba(232,238,247,0.24)]"
              />
            </div>
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5" role="group" aria-label="Ürün fotoğrafları">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Fotoğraf ${i + 1}`}
                  aria-pressed={i === idx}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-[opacity,border-color] ${
                    i === idx
                      ? "border-[#9fc3ec] shadow-[0_0_20px_-6px_rgba(127,166,209,0.9)]"
                      : "border-line opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill className="object-cover" sizes="80px" />
                  <span aria-hidden="true" className="studio-light" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
