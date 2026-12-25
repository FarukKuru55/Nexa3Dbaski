"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ImagePlus, Upload, X } from "lucide-react";
import { buildWhatsAppLink, formatPrice } from "@/data/bust";
import {
  DEFAULT_HUEFORGE_SIZE,
  HUEFORGE_EXAMPLE_IMAGE,
  HUEFORGE_LEAD_TIME,
  hueforgeFrames,
  hueforgePromptSuggestions,
  hueforgeSizes,
} from "@/data/hueforge";

type TabId = "photo" | "concept";
type PreviewMode = "relief" | "original";
type RGB = [number, number, number];

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024;
const WORK_WIDTH = 560;

// 4x4 Bayer matrisi: 4 renk arasında pürüzsüz ton geçişi (yumuşak dither) için
const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

function perceptualDistSq(a: RGB, b: RGB): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
}

function rgbToHex([r, g, b]: RGB): string {
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function luminance([r, g, b]: RGB): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Fotoğraf piksellerinden deterministik k-means kümeleme ile en baskın 4 rengi
 * çıkarır ve koyudan açığa sıralı olarak döner.
 */
function extractFourColors(data: Uint8ClampedArray, totalPixels: number): RGB[] {
  const targetSamples = 3200;
  const stride = Math.max(1, Math.floor(totalPixels / targetSamples));
  const samples: RGB[] = [];

  for (let i = 0; i < totalPixels; i += stride) {
    const o = i * 4;
    samples.push([data[o], data[o + 1], data[o + 2]]);
  }

  if (samples.length === 0) {
    return [
      [20, 20, 19],
      [90, 86, 80],
      [165, 160, 152],
      [242, 239, 233],
    ];
  }

  const sortedByLum = samples
    .map((s, idx) => ({ idx, lum: luminance(s) }))
    .sort((a, b) => a.lum - b.lum);
  const darkIdx = sortedByLum[Math.floor(sortedByLum.length * 0.05)]?.idx ?? 0;
  const centroids: RGB[] = [[...samples[darkIdx]] as RGB];

  for (let k = 1; k < 4; k++) {
    let bestIdx = 0;
    let bestDist = -1;
    for (let i = 0; i < samples.length; i++) {
      let minDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = perceptualDistSq(samples[i], centroids[c]);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestDist) {
        bestDist = minDist;
        bestIdx = i;
      }
    }
    centroids.push([...samples[bestIdx]] as RGB);
  }

  const sums: [number, number, number][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const counts = new Uint32Array(4);

  for (let iter = 0; iter < 12; iter++) {
    for (let c = 0; c < 4; c++) {
      sums[c][0] = 0;
      sums[c][1] = 0;
      sums[c][2] = 0;
      counts[c] = 0;
    }

    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let nearest = 0;
      let minDist = perceptualDistSq(p, centroids[0]);
      for (let c = 1; c < 4; c++) {
        const d = perceptualDistSq(p, centroids[c]);
        if (d < minDist) {
          minDist = d;
          nearest = c;
        }
      }
      sums[nearest][0] += p[0];
      sums[nearest][1] += p[1];
      sums[nearest][2] += p[2];
      counts[nearest]++;
    }

    for (let c = 0; c < 4; c++) {
      if (counts[c] > 0) {
        centroids[c] = [
          sums[c][0] / counts[c],
          sums[c][1] / counts[c],
          sums[c][2] / counts[c],
        ];
      }
    }
  }

  return centroids
    .map(([r, g, b]): RGB => [Math.round(r), Math.round(g), Math.round(b)])
    .sort((a, b) => luminance(a) - luminance(b));
}

/**
 * Yüklenen fotoğrafı seçili oranda ortalayarak kırpar, k-means ile kendi 4 baskın
 * rengini otomatik çıkarır, hafif Bayer dither + çok ince kabartma doku uygular.
 */
function renderAutoFourColor(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  ratio: number,
): string[] {
  const W = WORK_WIDTH;
  const H = Math.round(W * ratio);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return [];

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (ih / iw > ratio) {
    sh = iw * ratio;
    sy = (ih - sh) / 2;
  } else {
    sw = ih / ratio;
    sx = (iw - sw) / 2;
  }

  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

  const image = ctx.getImageData(0, 0, W, H);
  const d = image.data;
  const total = W * H;

  const palette = extractFourColors(d, total);
  const lum = new Float32Array(total);
  for (let i = 0, o = 0; i < total; i++, o += 4) {
    lum[i] = (0.2126 * d[o] + 0.7152 * d[o + 1] + 0.0722 * d[o + 2]) / 255;
  }

  const lineEvery = Math.max(2, Math.round(W / 210));
  const ditherStrength = 26;

  for (let y = 0; y < H; y++) {
    const isLine = y % lineEvery === 0;
    const by = (y & 3) * 4;
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = i * 4;

      const bayer = BAYER_4X4[by + (x & 3)] / 16 - 0.5;
      const shift = bayer * ditherStrength;
      const pr = d[o] + shift;
      const pg = d[o + 1] + shift;
      const pb = d[o + 2] + shift;

      let best = palette[0];
      let minDist =
        2 * (pr - best[0]) * (pr - best[0]) +
        4 * (pg - best[1]) * (pg - best[1]) +
        3 * (pb - best[2]) * (pb - best[2]);

      for (let c = 1; c < 4; c++) {
        const cand = palette[c];
        const dr = pr - cand[0];
        const dg = pg - cand[1];
        const db = pb - cand[2];
        const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (dist < minDist) {
          minDist = dist;
          best = cand;
        }
      }

      const prevLum = x > 0 && y > 0 ? lum[i - W - 1] : lum[i];
      let shade = 1 + (lum[i] - prevLum) * 0.34;
      if (isLine) shade *= 0.96;

      d[o] = Math.max(0, Math.min(255, best[0] * shade));
      d[o + 1] = Math.max(0, Math.min(255, best[1] * shade));
      d[o + 2] = Math.max(0, Math.min(255, best[2] * shade));
      d[o + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return palette.map(rgbToHex);
}

/** Karakter / Konsept sekmesindeki gerçek baskı örneği (canlı boyut ve çerçeve uyumlu) */
function SamplePrintVisual({
  hasSampleImage,
  aspectRatio,
  sizeLabel,
}: {
  hasSampleImage: boolean;
  aspectRatio: string;
  sizeLabel: string;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = hasSampleImage && !failed;

  if (showImage) {
    return (
      <div className="relative w-full overflow-hidden bg-card" style={{ aspectRatio }}>
        <Image
          src={HUEFORGE_EXAMPLE_IMAGE}
          alt="Gerçek 4 renkli 3D kabartma tablo baskı örneği"
          fill
          sizes="(max-width: 1024px) 75vw, 35vw"
          onError={() => setFailed(true)}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="flex w-full flex-col items-center justify-center border border-border bg-card px-5 py-6 text-center"
      style={{ aspectRatio }}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
        3D Kabartma Tablo
      </p>
      <p className="mt-2 text-lg font-medium tabular-nums text-foreground">{sizeLabel}</p>
      <p className="mt-2 max-w-[18ch] text-xs leading-relaxed text-muted">
        Gerçek 4 renkli kabartma baskı örneği
      </p>
    </div>
  );
}

export default function HueForgeStudio({
  hasSampleImage = false,
}: {
  hasSampleImage?: boolean;
}) {
  const [tab, setTab] = useState<TabId>("photo");

  // Varsayılan boyut her iki sekmede de önerilen 24 × 24 cm (600 TL)
  const [sizeId, setSizeId] = useState(DEFAULT_HUEFORGE_SIZE);
  const [framed, setFramed] = useState(false);

  // Sekme 1: Fotoğraf yükleme & otomatik 4 renk durumu
  const [fileName, setFileName] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("relief");
  const [photoNote, setPhotoNote] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Sekme 2: Karakter / Konsept talebi
  const [concept, setConcept] = useState("");
  const [conceptError, setConceptError] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const conceptInputRef = useRef<HTMLTextAreaElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const size = hueforgeSizes.find((s) => s.id === sizeId) ?? hueforgeSizes[1];
  const frame = framed ? hueforgeFrames[1] : hueforgeFrames[0];
  const total = size.price + frame.price;
  const ratio = size.h / size.w;

  useEffect(() => {
    if (!photoUrl) return;
    let cancelled = false;
    const el = new window.Image();
    el.decoding = "async";
    el.onload = () => {
      if (!cancelled) setLoadedImg(el);
    };
    el.onerror = () => {
      if (!cancelled) {
        setUploadError("Görsel okunamadı. Lütfen farklı bir JPG, PNG veya WebP seçin.");
        setLoadedImg(null);
      }
    };
    el.src = photoUrl;
    return () => {
      cancelled = true;
    };
  }, [photoUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // Fotoğraf veya boyut değiştiğinde otomatik 4 renkli canvas önizlemeyi güncelle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!loadedImg || !canvas || tab !== "photo") return;
    const raf = requestAnimationFrame(() => {
      const colors = renderAutoFourColor(loadedImg, canvas, ratio);
      setExtractedColors(colors);
    });
    return () => cancelAnimationFrame(raf);
  }, [loadedImg, ratio, tab]);

  const handleFile = useCallback((file: File | undefined | null) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setUploadError("Lütfen JPG, PNG veya WebP formatında bir fotoğraf seçin.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Fotoğraf 20 MB’tan küçük olmalı.");
      return;
    }
    setUploadError("");
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setFileName(file.name);
    setPreviewMode("relief");
    setPhotoUrl(url);
  }, []);

  function clearPhoto() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setPhotoUrl(null);
    setLoadedImg(null);
    setExtractedColors([]);
    setPreviewMode("relief");
    setFileName("");
    setUploadError("");
  }

  const photoWaLink = buildWhatsAppLink(
    [
      "Merhaba, kendi fotoğrafımdan 3D kabartma tablo (HueForge) yaptırmak istiyorum.",
      "",
      `Boyut: ${size.label} (${size.name}) - ${formatPrice(size.price)}`,
      `Çerçeve: ${frame.name}${frame.price ? ` (+${formatPrice(frame.price)})` : ""}`,
      photoNote.trim() ? `Notum: ${photoNote.trim()}` : null,
      `Toplam: ${formatPrice(total)}`,
      "",
      "Fotoğrafımı bu mesajın devamında gönderiyorum.",
      "Baskı öncesi 4 renkli tasarım onayının ardından ödemeyi Kart (Shopier) veya Havale/EFT ile yapacağım.",
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  );

  function handleConceptOrder() {
    if (concept.trim().length < 2) {
      setConceptError("Devam etmek için istediğiniz karakter veya konsepti yazın.");
      conceptInputRef.current?.focus();
      return;
    }
    setConceptError("");
    const msg = [
      "Merhaba, özel karakter / konsept 3D kabartma tablo (HueForge) için görsel alternatifleri istiyorum.",
      "",
      `Karakter / Konsept: ${concept.trim()}`,
      `Boyut: ${size.label} (${size.name}) - ${formatPrice(size.price)}`,
      `Çerçeve: ${frame.name}${frame.price ? ` (+${formatPrice(frame.price)})` : ""}`,
      `Toplam: ${formatPrice(total)}`,
      "",
      "Görsel alternatiflerini onayladıktan sonra ödemeyi Kart (Shopier) veya Havale/EFT ile yapacağım.",
    ].join("\n");
    window.open(buildWhatsAppLink(msg), "_blank", "noopener,noreferrer");
  }

  // Gerçek cm oranına göre büyüyüp küçülen ölçek genişliği (20×20 < 24×24, 24×32 dikey)
  const artWidth = `${(size.w / 24) * (ratio > 1 ? 56 : 68)}%`;
  const frameWrapClass = framed
    ? "rounded-[3px] bg-[#141414] p-[6%] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_0_0_1px_rgba(255,255,255,0.04),0_26px_46px_-16px_rgba(0,0,0,0.92),0_8px_16px_-8px_rgba(0,0,0,0.7)]"
    : "shadow-[0_18px_36px_-16px_rgba(0,0,0,0.88)]";

  const sizeAndFrameControls = (
    <>
      <fieldset>
        <legend className="text-sm font-medium text-foreground">Boyut</legend>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="radiogroup">
          {hueforgeSizes.map((s) => {
            const selected = s.id === sizeId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setSizeId(s.id)}
                className={`flex min-h-[86px] flex-row items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-150 sm:flex-col sm:items-start sm:justify-between ${
                  selected
                    ? "border-accent bg-secondary"
                    : "border-border bg-card hover:border-line"
                }`}
              >
                <span>
                  <span className="flex items-baseline gap-1.5">
                    <span className="whitespace-nowrap text-[15px] font-medium tabular-nums text-foreground">
                      {s.label}
                    </span>
                    {s.popular && (
                      <span className="text-[11px] font-medium text-bronze">Önerilen</span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">{s.name}</span>
                </span>
                <span className="shrink-0 text-base font-semibold tabular-nums text-foreground">
                  {formatPrice(s.price)}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5">
        <div>
          <p className="text-sm font-medium text-foreground">{hueforgeFrames[1].name}</p>
          <p className="mt-0.5 text-xs tabular-nums text-muted">
            +{formatPrice(hueforgeFrames[1].price)} · Duvara asmaya hazır
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={framed}
          aria-label="Mat Siyah 3D Çerçeve"
          onClick={() => setFramed((v) => !v)}
          className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-150 ${
            framed ? "border-accent bg-accent" : "border-line bg-secondary"
          }`}
        >
          <span
            className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all duration-150 ${
              framed ? "left-[calc(100%-1.4rem)] bg-accent-ink" : "left-[0.2rem] bg-muted"
            }`}
          />
        </button>
      </div>
    </>
  );

  return (
    <div>
      {/* Üst 2 Sekmeli Seçici */}
      <div
        role="tablist"
        aria-label="3D tablo oluşturma yöntemi"
        className="mb-8 grid grid-cols-2 gap-1 rounded-xl border border-border bg-secondary p-1 sm:inline-grid sm:w-auto sm:min-w-[420px]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "photo"}
          onClick={() => setTab("photo")}
          className={`min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors duration-150 sm:px-5 ${
            tab === "photo"
              ? "border border-border bg-card text-foreground"
              : "border border-transparent text-muted hover:text-foreground"
          }`}
        >
          Kendi Fotoğrafını Dene
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "concept"}
          onClick={() => setTab("concept")}
          className={`min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors duration-150 sm:px-5 ${
            tab === "concept"
              ? "border border-border bg-card text-foreground"
              : "border border-transparent text-muted hover:text-foreground"
          }`}
        >
          Karakter / Konsept İste
        </button>
      </div>

      {/* SEKME 1: KENDİ FOTOĞRAFINI DENE */}
      {tab === "photo" && (
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Sol sütun: Fotoğraf yükleme + Boyut + Çerçeve + Not */}
          <div className="flex flex-col gap-7 lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-foreground">Fotoğrafını yükle</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`mt-3 rounded-xl border border-dashed p-5 transition-colors duration-150 sm:p-6 ${
                  dragging
                    ? "border-bronze bg-secondary"
                    : "border-line bg-card/70 hover:border-foreground/40"
                }`}
              >
                {photoUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{fileName}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        Cihazınızda otomatik 4 renge ayrıştırıldı · Sunucuya yüklenmez
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line px-3.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/50 hover:bg-foreground/[0.04]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Değiştir
                      </button>
                      <button
                        type="button"
                        onClick={clearPhoto}
                        aria-label="Fotoğrafı kaldır"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-line hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-3 text-center">
                    <ImagePlus className="h-7 w-7 text-muted" strokeWidth={1.5} />
                    <p className="mt-3 text-sm font-medium text-foreground">
                      Fotoğrafını seç veya bu alana sürükle
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      JPG, PNG veya WebP · Tamamen cihazınızda işlenir, sunucuya gitmez
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
                    >
                      <ImagePlus className="h-4 w-4" />
                      Fotoğrafını Yükle
                    </button>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="mt-2.5 text-xs text-red-400" role="alert">
                  {uploadError}
                </p>
              )}
            </div>

            {sizeAndFrameControls}

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="hf-photo-note" className="text-sm font-medium text-foreground">
                  Kısa not
                </label>
                <span className="text-xs text-muted">İsteğe bağlı</span>
              </div>
              <textarea
                id="hf-photo-note"
                rows={2}
                maxLength={180}
                value={photoNote}
                onChange={(e) => setPhotoNote(e.target.value)}
                placeholder="Örn: Arka plan sadeleşsin, altına tarih veya isim eklensin..."
                className="mt-2.5 w-full resize-none rounded-xl border border-border bg-card px-4 py-3 text-base text-foreground outline-none transition-colors duration-150 placeholder:text-muted focus:border-accent"
              />
            </div>
          </div>

          {/* Sağ sütun (sticky): Boş ölçek tuvali veya canlı 4 renkli/orijinal önizleme + özet */}
          <aside className="lg:sticky lg:top-24 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-border bg-secondary/80">
              {/* Üst şerit: fotoğraf yüklüyse 4 Renkli Önizleme | Orijinal geçiş sekmesi */}
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                  {loadedImg ? "Canlı Önizleme" : "Ölçek Çerçevesi"}
                </span>
                {loadedImg ? (
                  <div
                    role="group"
                    aria-label="Önizleme görünümü"
                    className="inline-flex rounded-md border border-border bg-background/80 p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={previewMode === "relief"}
                      onClick={() => setPreviewMode("relief")}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        previewMode === "relief"
                          ? "bg-foreground text-background"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      4 Renkli Önizleme
                    </button>
                    <button
                      type="button"
                      aria-pressed={previewMode === "original"}
                      onClick={() => setPreviewMode("original")}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        previewMode === "original"
                          ? "bg-foreground text-background"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      Orijinal
                    </button>
                  </div>
                ) : (
                  <span className="text-xs tabular-nums text-foreground/85">
                    {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
                  </span>
                )}
              </div>

              {/* Stüdyo sahnesi */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className="relative flex aspect-[5/4] items-center justify-center overflow-hidden border-b border-border bg-stage p-6 sm:p-8"
              >
                <div
                  className="transition-[width] duration-300 ease-out"
                  style={{ width: artWidth }}
                >
                  <div className={frameWrapClass}>
                    {loadedImg && photoUrl ? (
                      <div
                        className="relative w-full overflow-hidden bg-card"
                        style={{ aspectRatio: `${size.w} / ${size.h}` }}
                      >
                        <canvas
                          ref={canvasRef}
                          className={previewMode === "relief" ? "block h-full w-full" : "hidden"}
                          role="img"
                          aria-label="Fotoğrafınızdan otomatik çıkarılan 4 renkli 3D tablo referans önizlemesi"
                        />
                        {previewMode === "original" && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={photoUrl}
                            alt="Yüklediğiniz orijinal fotoğraf"
                            className="block h-full w-full object-cover"
                          />
                        )}
                        {framed && (
                          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]" />
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="group flex w-full flex-col items-center justify-center border border-dashed border-line bg-card/80 px-5 py-6 text-center transition-colors duration-150 hover:border-foreground/50 hover:bg-card"
                        style={{ aspectRatio: `${size.w} / ${size.h}` }}
                      >
                        <ImagePlus
                          className="h-6 w-6 text-muted transition-colors group-hover:text-foreground"
                          strokeWidth={1.5}
                        />
                        <span className="mt-3 text-sm font-medium text-foreground">
                          Fotoğrafınızı buraya yükleyin
                        </span>
                        <span className="mt-1.5 text-xs tabular-nums text-muted">
                          {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {loadedImg && (
                  <span className="absolute bottom-3 left-4 text-xs tabular-nums text-foreground/85">
                    {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
                  </span>
                )}
              </div>

              {/* Çıkarılan 4 renk + özet + aksiyon */}
              <div className="p-5 sm:p-6">
                {extractedColors.length === 4 && (
                  <div className="mb-5 border-b border-border pb-5">
                    <div className="flex items-center gap-2">
                      {extractedColors.map((hex, i) => (
                        <div key={`${hex}-${i}`} className="flex flex-1 flex-col gap-1">
                          <span
                            className="h-4 w-full rounded-[3px] border border-line"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                          <span className="text-[10px] tabular-nums text-muted">
                            Katman {i + 1}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3.5 rounded-lg border border-border border-l-2 border-l-bronze bg-card px-3.5 py-3 text-xs leading-relaxed text-foreground">
                      Fotoğrafınızdan çıkarılan 4 referans renk ·{" "}
                      <strong className="font-semibold text-foreground">
                        Son renk ayarını baskı öncesi atölyede netleştirip onayınıza sunuyoruz.
                      </strong>
                    </div>
                  </div>
                )}

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">
                      {size.label} · {size.name}
                    </dt>
                    <dd className="tabular-nums text-foreground">{formatPrice(size.price)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">{frame.name}</dt>
                    <dd className="tabular-nums text-foreground">
                      {frame.price ? `+${formatPrice(frame.price)}` : "—"}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                    <dt className="font-medium text-foreground">Toplam</dt>
                    <dd
                      className="text-2xl font-semibold tabular-nums text-foreground"
                      aria-live="polite"
                    >
                      {formatPrice(total)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-xs text-foreground/80">{HUEFORGE_LEAD_TIME}</p>

                <a
                  href={photoWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 hidden min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim lg:flex"
                >
                  WhatsApp’tan Fotoğraf Gönder
                  <ArrowRight className="h-4 w-4" />
                </a>

                <p className="mt-2.5 text-xs leading-relaxed text-foreground/75">
                  WhatsApp açılınca fotoğrafınızı sohbete eklemeniz yeterli.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Ödeme: Onay sonrası Kart (Shopier) veya Havale/EFT.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* SEKME 2: KARAKTER / KONSEPT İSTE */}
      {tab === "concept" && (
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Sol sütun: Canlı boyut & çerçeve ölçekli gerçek baskı örneği */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-border bg-secondary/80">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden border-b border-border bg-stage p-6 sm:p-8">
                <div
                  className="transition-[width] duration-300 ease-out"
                  style={{ width: artWidth }}
                >
                  <div className={frameWrapClass}>
                    <div className="relative">
                      <SamplePrintVisual
                        hasSampleImage={hasSampleImage}
                        aspectRatio={`${size.w} / ${size.h}`}
                        sizeLabel={size.label}
                      />
                      {framed && (
                        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]" />
                      )}
                    </div>
                  </div>
                </div>

                <span className="absolute left-4 top-3.5 text-[11px] uppercase tracking-[0.14em] text-muted">
                  Gerçek Baskı Örneği
                </span>
                <span className="absolute bottom-3.5 left-4 text-xs tabular-nums text-foreground/85">
                  {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                  Özel Konsept Üretimi
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">
                  İstediğiniz karakter, film, oyun, araba veya temayı yazın; size özel görsel
                  alternatiflerini WhatsApp’tan gönderip onayınızla basalım.
                </p>
              </div>
            </div>
          </div>

          {/* Sağ sütun: Konsept metin kutusu + öneriler + boyut + çerçeve + CTA */}
          <div className="flex flex-col gap-7 lg:col-span-7">
            <div>
              <label
                htmlFor="hf-concept"
                className="block text-lg font-medium tracking-[-0.02em] text-foreground sm:text-xl"
              >
                Hangi karakter veya konsepti istiyorsunuz?
              </label>
              <textarea
                ref={conceptInputRef}
                id="hf-concept"
                rows={3}
                maxLength={240}
                value={concept}
                onChange={(e) => {
                  setConcept(e.target.value);
                  if (conceptError) setConceptError("");
                }}
                placeholder="Örn: Deadpool kırmızı-siyah poster, Spider-Man, BMW E30..."
                className="mt-3 w-full resize-none rounded-xl border border-border bg-card px-4 py-3.5 text-base text-foreground outline-none transition-colors duration-150 placeholder:text-muted focus:border-accent"
              />
              {conceptError && (
                <p className="mt-2 text-xs text-red-400" role="alert">
                  {conceptError}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted">Örnekler:</span>
                {hueforgePromptSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setConcept(item);
                      setConceptError("");
                    }}
                    className="rounded-md border border-border bg-secondary/70 px-2.5 py-1 text-xs text-foreground/85 transition-colors duration-150 hover:border-line hover:text-foreground"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {sizeAndFrameControls}

            <div className="rounded-xl border border-border bg-secondary/70 p-5 sm:p-6">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">
                    {size.label} · {size.name}
                  </dt>
                  <dd className="tabular-nums text-foreground">{formatPrice(size.price)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{frame.name}</dt>
                  <dd className="tabular-nums text-foreground">
                    {frame.price ? `+${formatPrice(frame.price)}` : "—"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                  <dt className="font-medium text-foreground">Toplam</dt>
                  <dd
                    className="text-2xl font-semibold tabular-nums text-foreground"
                    aria-live="polite"
                  >
                    {formatPrice(total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-xs text-foreground/80">{HUEFORGE_LEAD_TIME}</p>

              <button
                type="button"
                onClick={handleConceptOrder}
                className="mt-4 hidden min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim lg:flex"
              >
                Görsel Örnekleri İste (WhatsApp)
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-2.5 text-xs leading-relaxed text-muted">
                Ödeme: Onay sonrası Kart (Shopier) veya Havale/EFT.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobil sabit özet + aksiyon çubuğu (WhatsAppButton bu rotada mobilde gizlidir) */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] text-muted">
              {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
            </p>
            <p className="text-lg font-semibold tabular-nums text-foreground">
              {formatPrice(total)}
            </p>
          </div>
          {tab === "photo" ? (
            <a
              href={photoWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-accent-ink sm:px-4 sm:text-sm"
            >
              WhatsApp’tan Fotoğraf Gönder
            </a>
          ) : (
            <button
              type="button"
              onClick={handleConceptOrder}
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-accent-ink sm:px-4 sm:text-sm"
            >
              Görsel Örnekleri İste
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
