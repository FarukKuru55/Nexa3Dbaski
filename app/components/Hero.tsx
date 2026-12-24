"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import {
  bustFinishes,
  bustImages,
  bustSizes,
  buildWhatsAppLink,
  defaultBustMessage,
  formatPrice,
} from "@/data/bust";

const BustViewer = dynamic(() => import("@/app/components/BustViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted">
      3D önizleme hazırlanıyor
    </div>
  ),
});

const trustItems = [
  "Fotoğraftan sıfırdan 3D modelleme",
  "Ücretsiz ön değerlendirme",
  "Türkiye geneli güvenli kargo",
];

export default function Hero() {
  const cover = bustImages[0] ?? {
    src: "/images/bust.png",
    alt: "Kişiye özel 3D portre büst atölye örnekleri",
  };
  const minPrice = Math.min(...bustSizes.map((s) => s.price));

  const [mode, setMode] = useState<"foto" | "3d">("foto");
  const [finish, setFinish] = useState(bustFinishes[0]);
  const [replay, setReplay] = useState(0);
  const [glFailed, setGlFailed] = useState(false);

  const handleGlError = useCallback(() => setGlFailed(true), []);
  const show3d = mode === "3d" && !glFailed;

  const tabClass = (active: boolean) =>
    `min-h-[34px] rounded-md px-3 text-[13px] font-medium transition-colors duration-150 sm:min-h-[36px] sm:px-3.5 ${
      active
        ? "bg-foreground text-background"
        : "text-muted hover:text-foreground"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-10 pt-5 md:px-8 md:pb-16 md:pt-14">
      <div className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0">
        {/* 1) Başlık Bloğu — Mobilde en üstte, görsel hemen altında görünsün */}
        <div className="order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Kişiye Özel Üretim · Samsun Atölye
          </p>

          <h1 className="mt-2.5 max-w-[15ch] text-[clamp(1.9rem,7.2vw,4.35rem)] font-medium leading-[1.02] tracking-[-0.04em] text-foreground lg:mt-4 lg:leading-[0.98]">
            İki fotoğraftan, kalıcı 3D portre büst.
          </h1>
        </div>

        {/* 2) İnteraktif Büst Vitrini — Mobilde hemen başlığın altında (ilk ekranda görünür) */}
        <div className="order-2 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:self-center">
          <div className="overflow-hidden rounded-xl border border-border bg-secondary/70">
            {/* Üst Kontrol Şeridi */}
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 sm:px-4 sm:py-2.5">
              <div
                className="inline-flex rounded-lg border border-border bg-background/80 p-0.5"
                role="group"
                aria-label="Görünüm seçimi"
              >
                <button
                  type="button"
                  onClick={() => setMode("foto")}
                  aria-pressed={!show3d}
                  className={tabClass(!show3d)}
                >
                  Gerçek Baskı
                </button>
                <button
                  type="button"
                  onClick={() => setMode("3d")}
                  aria-pressed={show3d}
                  disabled={glFailed}
                  className={tabClass(show3d)}
                >
                  3D Önizleme
                </button>
              </div>

              {show3d ? (
                <button
                  type="button"
                  onClick={() => setReplay((n) => n + 1)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-muted transition-colors duration-150 hover:border-line hover:text-foreground sm:min-h-[36px] sm:px-3 sm:text-[13px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Yeniden bas
                </button>
              ) : (
                <span className="text-[11px] tabular-nums text-muted sm:text-xs">
                  15 · 20 · 25 cm
                </span>
              )}
            </div>

            {/* Görsel / 3D Sahne Alanı */}
            <div
              className={`relative w-full overflow-hidden ${
                show3d
                  ? "aspect-[16/10] min-h-[240px] bg-stage sm:min-h-[320px]"
                  : "aspect-[16/10] bg-secondary"
              }`}
            >
              {show3d ? (
                <BustViewer
                  key={replay}
                  sizeId="20"
                  text="NEXA3D"
                  single
                  color={finish.hex}
                  animatePrint
                  onError={handleGlError}
                />
              ) : (
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              )}
            </div>

            {/* 3D Renk Seçenekleri & Bilgilendirme */}
            {show3d && (
              <div className="border-t border-border bg-background/40 px-3.5 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div
                    className="flex items-center gap-2"
                    role="radiogroup"
                    aria-label="Filament rengi"
                  >
                    {bustFinishes.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={f.id === finish.id}
                        aria-label={f.name}
                        title={f.name}
                        onClick={() => setFinish(f)}
                        className={`h-7 w-7 rounded-full border-2 transition-transform duration-150 ${
                          f.id === finish.id
                            ? "scale-110 border-bronze"
                            : "border-line hover:scale-105"
                        }`}
                        style={{ backgroundColor: f.hex }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted">
                    <span className="text-foreground">{finish.name}</span> · sürükleyerek döndürün
                  </p>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Gerçek atölye 3D portre örneği · kendi büstünüz fotoğraflarınızdan sıfırdan
                  modellenir.
                </p>
              </div>
            )}

            {/* Masaüstü Kart Alt Bandı (Mobilde altta zaten ana butonlar olduğu için tekrarı önle) */}
            <div className="hidden items-center justify-between gap-3 border-t border-border px-5 py-3.5 lg:flex">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Kişiye Özel 3D Portre Büst
                </p>
                <p className="mt-0.5 text-xs tabular-nums text-muted">
                  {formatPrice(minPrice)}’den başlayan fiyatlarla
                </p>
              </div>
              <Link
                href="/ozel-bust"
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line px-4 text-[13px] font-medium text-foreground transition-colors duration-150 hover:border-foreground/50 hover:bg-foreground/[0.04]"
              >
                Ön Değerlendirme Al
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3) Detay, Fiyat ve Aksiyonlar — Mobilde fiyat+butonlar hemen görselin altında */}
        <div className="order-3 flex flex-col lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          {/* Açıklama: Masaüstünde üstte, mobilde butonların altında */}
          <p className="order-3 mt-5 max-w-[33rem] text-[15px] leading-relaxed text-foreground/75 sm:text-[17px] lg:order-1 lg:mt-5">
            Önden ve yandan çekilmiş iki fotoğrafınızdan sıfırdan 3D modelleme yaparak portre
            büstünüzü basıyoruz. İsteğe bağlı isme özel kaide, çiftli tasarımlar ve evcil hayvan
            figürleri de üretiyoruz.
          </p>

          {/* Ölçü & Fiyat Özeti */}
          <div className="order-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-b border-border pb-3.5 text-[13px] tabular-nums text-muted sm:text-sm lg:order-2 lg:mt-6 lg:border-y lg:py-3.5">
            {bustSizes.map((s, idx) => (
              <span key={s.id} className="inline-flex items-baseline gap-1.5">
                <span className={s.popular ? "font-medium text-foreground" : ""}>
                  {s.height}
                  {s.popular && (
                    <span className="ml-1 text-xs font-normal text-bronze">(Önerilen)</span>
                  )}
                </span>
                {idx < bustSizes.length - 1 && (
                  <span aria-hidden="true" className="text-line">
                    ·
                  </span>
                )}
              </span>
            ))}
            <span aria-hidden="true" className="hidden text-line sm:inline">
              —
            </span>
            <span className="w-full text-foreground sm:w-auto">
              <strong className="font-semibold">{formatPrice(minPrice)}’den</strong> başlayan
              fiyatlarla
            </span>
          </div>

          {/* Aksiyon Butonları — Mobilde yan yana (tek satır), masaüstünde ferah */}
          <div className="order-2 mt-3.5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:items-center sm:gap-3 lg:order-3 lg:mt-7">
            <Link
              href="/ozel-bust"
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-[14px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim sm:min-h-[48px] sm:gap-2 sm:px-7 sm:text-[15px]"
            >
              Büstünü Tasarla
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
            <a
              href={buildWhatsAppLink(defaultBustMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-line px-4 text-[14px] font-medium text-foreground transition-colors duration-150 hover:border-foreground/50 hover:bg-foreground/[0.04] sm:min-h-[48px] sm:px-7 sm:text-[15px]"
            >
              Fotoğraf Gönder
            </a>
          </div>

          {/* Alt Güven Satırı */}
          <ul className="order-4 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-muted sm:gap-x-4 sm:text-[13px] lg:mt-8">
            {trustItems.map((item, idx) => (
              <li key={item} className="inline-flex items-center gap-3 sm:gap-4">
                <span>{item}</span>
                {idx < trustItems.length - 1 && (
                  <span aria-hidden="true" className="text-line">
                    ·
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
