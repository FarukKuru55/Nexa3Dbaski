"use client";

import { useCallback, useEffect, useState } from "react";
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
    <div className="flex h-full items-center justify-center bg-stage text-xs tabular-nums text-muted">
      3D baskı sahnesi hazırlanıyor…
    </div>
  ),
});

const TOTAL_Z_MM = 200;
const TOTAL_LAYERS = 240;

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

  // Masaüstünde (>= 1024px, WebGL destekli, reduced-motion kapalı) canlı 3D baskı sahnesiyle aç;
  // mobilde hızlı yükleme ve Instagram trafiği için gerçek fotoğraf varsayılan kalsın.
  useEffect(() => {
    if (window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hasWebGL = false;
    try {
      const c = document.createElement("canvas");
      hasWebGL = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      hasWebGL = false;
    }
    if (!hasWebGL) return;
    const raf = requestAnimationFrame(() => setMode("3d"));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Yalnızca 3D Baskı Sahnesi sekmesinde aktif Z-ekseni ilerleme ve manuel tarama durumu
  const [autoProgress, setAutoProgress] = useState(0);
  const [manualProgress, setManualProgress] = useState<number | null>(null);

  const handleGlError = useCallback(() => setGlFailed(true), []);
  const handleProgress = useCallback((p: number) => setAutoProgress(p), []);

  const show3d = mode === "3d" && !glFailed;
  const activeProgress = manualProgress ?? autoProgress;
  const currentZ = (activeProgress * TOTAL_Z_MM).toFixed(1);
  const currentLayer = Math.max(
    1,
    Math.min(TOTAL_LAYERS, Math.round(activeProgress * TOTAL_LAYERS)),
  );
  const percent = Math.round(activeProgress * 100);

  function startReplay() {
    setManualProgress(null);
    setAutoProgress(0);
    setReplay((n) => n + 1);
  }

  function open3dTab() {
    if (glFailed) return;
    if (mode !== "3d") {
      setManualProgress(null);
      setAutoProgress(0);
    }
    setMode("3d");
  }

  const tabClass = (active: boolean) =>
    `min-h-[34px] rounded-md px-2.5 text-[12px] font-medium transition-colors duration-150 sm:min-h-[36px] sm:px-3.5 sm:text-[13px] ${
      active
        ? "bg-accent text-accent-ink"
        : "text-muted hover:text-foreground"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 md:px-8 md:pb-14 md:pt-12">
      <div className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-0">
        {/* 1) Başlık Bloğu — Mobilde ilk ekranda üstte */}
        <div className="order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Kişiye Özel Üretim · Samsun Atölye
          </p>

          <h1 className="mt-2 max-w-[15ch] text-[clamp(1.85rem,7vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.04em] text-foreground lg:mt-3.5 lg:leading-[0.98]">
            İki fotoğraftan, kalıcı 3D portre büst.
          </h1>
        </div>

        {/* 2) İnteraktif Tezgâh / Önizleme Sahnesi — Mobilde hemen başlığın altında */}
        <div className="order-2 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:self-center">
          <div className="steel-panel overflow-hidden rounded-xl bg-secondary">
            {/* Üst Kontrol Şeridi */}
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 sm:px-4 sm:py-2.5">
              <div
                className="inline-flex rounded-lg border border-border bg-background/90 p-0.5"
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
                  onClick={open3dTab}
                  aria-pressed={show3d}
                  disabled={glFailed}
                  className={tabClass(show3d)}
                >
                  3D Baskı Sahnesi
                </button>
              </div>

              {show3d ? (
                <button
                  type="button"
                  onClick={startReplay}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md border border-border bg-card/70 px-2.5 text-xs text-foreground/85 transition-colors duration-150 hover:border-line hover:text-foreground sm:min-h-[36px] sm:px-3"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-steel" />
                  <span>Yeniden bas</span>
                </button>
              ) : (
                <span className="shrink-0 text-[11px] tabular-nums text-muted sm:text-xs">
                  15 · 20 · 25 cm
                </span>
              )}
            </div>

            {/* Görsel / 3D Sahne Alanı */}
            <div
              className={`relative w-full overflow-hidden ${
                show3d
                  ? "aspect-[16/10] min-h-[225px] bg-stage sm:min-h-[310px]"
                  : "aspect-[16/10] bg-stage"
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
                  manualProgress={manualProgress}
                  onProgress={handleProgress}
                  onError={handleGlError}
                />
              ) : (
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  preload
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              )}
            </div>

            {/* Z-EKSENİ SAYACI + SÜRGÜ + FİLAMENT RENKLERİ (Yalnızca 3D Baskı Sahnesi sekmesinde) */}
            {show3d && (
              <div className="border-t border-border bg-background/70 px-3.5 py-3 sm:px-4">
                {/* Z-ekseni telemetri ve sürgü */}
                <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-muted">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-steel"
                    />
                    <span className="text-muted">Z</span>
                    <span className="font-medium">
                      {currentZ} / {TOTAL_Z_MM}.0 mm
                    </span>
                  </span>
                  <span>
                    Katman{" "}
                    <span className="font-medium text-foreground">
                      {String(currentLayer).padStart(3, "0")}
                    </span>{" "}
                    / {TOTAL_LAYERS}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={percent}
                    aria-label="Z-ekseni baskı katmanı tarayıcısı"
                    onChange={(e) => setManualProgress(Number(e.target.value) / 100)}
                    className="z-scrubber w-full"
                    style={{
                      background: `linear-gradient(to right, #7FA6D1 0%, #7FA6D1 ${percent}%, rgba(180,198,224,0.14) ${percent}%, rgba(180,198,224,0.14) 100%)`,
                    }}
                  />
                  <span className="w-8 shrink-0 text-right text-[11px] tabular-nums text-steel">
                    %{percent}
                  </span>
                </div>

                {/* Filament renk seçimi */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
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
                        className={`h-6 w-6 rounded-full border-2 transition-transform duration-150 ${
                          f.id === finish.id
                            ? "scale-110 border-steel"
                            : "border-line hover:scale-105"
                        }`}
                        style={{ backgroundColor: f.hex }}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-muted">
                    <span className="text-foreground">{finish.name}</span> · sürükleyerek döndürün
                  </p>
                </div>
              </div>
            )}

            {/* Masaüstü Kart Alt Bandı */}
            <div className="hidden items-center justify-between gap-3 border-t border-border bg-card/40 px-4 py-3 lg:flex">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Kişiye Özel 3D Portre Büst
                </p>
                <p className="mt-0.5 text-xs tabular-nums text-muted">
                  {formatPrice(minPrice)}’den başlayan fiyatlarla · Ön değerlendirme ücretsiz
                </p>
              </div>
              <Link
                href="/ozel-bust"
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line px-3.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:border-steel hover:text-steel"
              >
                Tasarlayıcıyı Aç
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3) Detay, Fiyat ve Aksiyonlar — Mobilde fiyat+2 buton hemen görselin altında */}
        <div className="order-3 flex flex-col lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          {/* Açıklama: Masaüstünde üstte, mobilde butonların altında */}
          <p className="order-3 mt-4 max-w-[33rem] text-[15px] leading-relaxed text-foreground/75 sm:text-[17px] lg:order-1 lg:mt-4">
            Önden ve yandan çekilmiş iki fotoğrafınızdan sıfırdan 3D modelleme yaparak portre
            büstünüzü basıyoruz. İsteğe bağlı isme özel kaide, çiftli tasarımlar ve evcil hayvan
            figürleri de üretiyoruz.
          </p>

          {/* Ölçü & Fiyat Özeti */}
          <div className="order-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-b border-border pb-3 text-[13px] tabular-nums text-muted sm:text-sm lg:order-2 lg:mt-6 lg:border-y lg:py-3.5">
            {bustSizes.map((s, idx) => (
              <span key={s.id} className="inline-flex items-baseline gap-1.5">
                <span className={s.popular ? "font-medium text-foreground" : ""}>
                  {s.height}
                  {s.popular && (
                    <span className="ml-1 text-xs font-normal text-steel">(Önerilen)</span>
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

          {/* Aksiyon Butonları — Mobilde tek satırda 2 net buton */}
          <div className="order-2 mt-3 grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:items-center sm:gap-3 lg:order-3 lg:mt-7">
            <Link
              href="/ozel-bust"
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3.5 text-[14px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim sm:min-h-[48px] sm:gap-2 sm:px-7 sm:text-[15px]"
            >
              Büstünü Tasarla
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
            <a
              href={buildWhatsAppLink(defaultBustMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-lg border border-line px-3.5 text-[14px] font-medium text-foreground transition-colors duration-150 hover:border-foreground/50 hover:bg-secondary sm:min-h-[48px] sm:px-7 sm:text-[15px]"
            >
              Fotoğraf Gönder
            </a>
          </div>

          {/* Alt Güven Satırı */}
          <ul className="order-4 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-muted sm:gap-x-4 sm:text-[13px] lg:mt-7">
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
