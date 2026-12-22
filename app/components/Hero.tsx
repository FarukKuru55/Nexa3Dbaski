"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { addToCart } from "@/lib/store";
import { findProduct } from "@/lib/products";

const VaseViewer = dynamic(() => import("@/app/components/VaseViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted">3D model yükleniyor</div>
  ),
});

const facts = ["Samsun içi 24 saatte teslimat", "Hızlı ve güvenli kargo", "Ödeme Shopier güvencesiyle"];

const swatches = [
  { name: "Kahve", hex: "#a47c4f" },
  { name: "Siyah", hex: "#1d1e24" },
  { name: "Beyaz", hex: "#e9e6df" },
  { name: "Bej", hex: "#cdb592" },
  { name: "Gri", hex: "#8a8f98" },
];

export default function Hero() {
  const product = findProduct("modern-spiral-vazo")!;
  const [mode, setMode] = useState<"3d" | "foto">("3d");
  const [color, setColor] = useState(swatches[0]);
  const [replay, setReplay] = useState(0);
  const [failed, setFailed] = useState(false);
  const handleError = useCallback(() => setFailed(true), []);
  const show3d = mode === "3d" && !failed;

  const seg = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm transition-colors ${
      active ? "bg-foreground text-background font-medium" : "text-muted hover:text-foreground"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-10 pt-10 md:px-8 md:pb-14 md:pt-16">
      <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <h1 className="max-w-[14ch] text-[clamp(3rem,8.2vw,6.6rem)] font-medium leading-[0.95] tracking-[-0.05em]">
            Katman katman, sizin için basılır.
          </h1>
          <p className="mt-7 max-w-[34rem] font-serif text-xl leading-relaxed text-foreground/80 md:text-[1.4rem]">
            Samsun’daki atölyemizde tasarlayıp bastığımız vazolar, saksılar ve kişiye özel hediyeler.
            Fotoğrafınızdan portre büst de yapıyoruz.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/urunler"
              className="inline-flex items-center rounded-full bg-accent px-8 py-3.5 text-base font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
            >
              Mağazaya git
            </Link>
            <Link
              href="/ozel-bust"
              className="inline-flex items-center rounded-full border border-line px-8 py-3.5 text-base font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              Büstünü tasarla
            </Link>
          </div>

          <ul className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-[15px] text-muted sm:flex-row sm:gap-8">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <div className="relative overflow-hidden rounded-xl border border-border bg-secondary/70">
            <div className="absolute left-3 top-3 z-10 flex rounded-full border border-border bg-background/80 p-1 backdrop-blur" role="group" aria-label="Görünüm">
              <button className={seg(show3d)} aria-pressed={show3d} onClick={() => setMode("3d")} disabled={failed}>
                3D
              </button>
              <button className={seg(!show3d)} aria-pressed={!show3d} onClick={() => setMode("foto")}>
                Fotoğraf
              </button>
            </div>

            {show3d && (
              <button
                onClick={() => setReplay((n) => n + 1)}
                className="absolute right-3 top-3 z-10 flex h-9 items-center gap-1.5 rounded-full border border-border bg-background/80 px-3.5 text-sm text-muted backdrop-blur transition-colors hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Yeniden bas
              </button>
            )}

            <div className="relative aspect-[4/5] w-full">
              {show3d ? (
                <VaseViewer key={replay} color={color.hex} onError={handleError} />
              ) : (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              )}
            </div>

            <div className="border-t border-border px-4 py-3">
              {show3d ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2" role="radiogroup" aria-label="Renk önizlemesi">
                    {swatches.map((s) => (
                      <button
                        key={s.name}
                        role="radio"
                        aria-checked={s.name === color.name}
                        aria-label={s.name}
                        title={s.name}
                        onClick={() => setColor(s)}
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
                          s.name === color.name ? "scale-110 border-accent" : "border-line hover:scale-105"
                        }`}
                        style={{ background: s.hex }}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted">
                    {color.name} · sürükleyerek döndürün
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted">Ürün fotoğrafı</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link
                href={`/urunler/${product.slug}`}
                className="line-clamp-2 text-lg font-medium leading-snug transition-colors hover:text-accent"
              >
                {product.name}
              </Link>
              <p className="mt-1 font-semibold tabular-nums">{product.price}</p>
            </div>
            <button
              onClick={() => addToCart(product.slug)}
              className="shrink-0 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
            >
              Sepete ekle
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">3D görünüm ürünün yaklaşık formudur, renkler önizleme amaçlıdır.</p>
        </div>
      </div>
    </section>
  );
}
