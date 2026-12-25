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
          <div
            role="group"
            aria-label="Ürün görünüm modu"
            className="inline-flex rounded-lg border border-border bg-secondary p-0.5"
          >
            <button
              type="button"
              aria-pressed={!show3d}
              onClick={() => setMode("foto")}
              className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                !show3d ? "bg-accent text-accent-ink" : "text-muted hover:text-foreground"
              }`}
            >
              Fotoğraflar
            </button>
            <button
              type="button"
              aria-pressed={show3d}
              onClick={() => setMode("3d")}
              className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                show3d ? "bg-accent text-accent-ink" : "text-muted hover:text-foreground"
              }`}
            >
              3D Görünüm
            </button>
          </div>
          {show3d && (
            <span className="text-xs text-muted">Sürükleyerek döndürün</span>
          )}
        </div>
      )}

      {show3d && modelUrl ? (
        <div className="steel-panel overflow-hidden rounded-xl bg-secondary">
          <div className="relative aspect-square w-full overflow-hidden bg-stage md:aspect-[5/6]">
            <ProductModelViewer
              modelUrl={modelUrl}
              color={finish.hex}
              name={name}
              onError={handleGlError}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/70 px-4 py-3">
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Filament rengi">
              {PRODUCT_FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={f.id === finish.id}
                  aria-label={f.name}
                  title={f.name}
                  onClick={() => setFinish(f)}
                  className={`h-6 w-6 rounded-full border-2 transition-transform duration-150 ${
                    f.id === finish.id
                      ? "scale-110 border-steel"
                      : "border-line hover:scale-105"
                  }`}
                  style={{ backgroundColor: f.hex }}
                />
              ))}
            </div>
            <span className="text-xs text-muted">
              Renk önizlemesi: <span className="text-foreground">{finish.name}</span>
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 md:flex-row-reverse">
          <div className="steel-panel layer-texture relative aspect-square w-full overflow-hidden rounded-xl bg-secondary md:aspect-[5/6]">
            <Image
              key={images[idx]}
              src={images[idx]}
              alt={`${name} - fotoğraf ${idx + 1}`}
              fill
              preload
              className="anim-fade object-cover"
              sizes="(max-width: 768px) 100vw, 55vw"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 md:flex-col" role="group" aria-label="Ürün fotoğrafları">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Fotoğraf ${i + 1}`}
                  aria-pressed={i === idx}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity ${
                    i === idx ? "border-steel" : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
