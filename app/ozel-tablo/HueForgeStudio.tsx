"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ImagePlus, Layers, Truck, Upload, X } from "lucide-react";
import { motion } from "framer-motion";
import StepRail from "@/app/components/StepRail";
import { useReducedMotion } from "@/lib/hooks";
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
type PreviewMode = "relief" | "layers" | "original";
type RGB = [number, number, number];

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024;
const WORK_WIDTH = 560;
const LAYER_HEIGHTS_MM = ["0.6 mm", "1.2 mm", "1.8 mm", "2.4 mm"] as const;
const LAYER_SPRING = { type: "spring" as const, stiffness: 210, damping: 24, mass: 0.85 };

// 4x4 Bayer matrisi: 4 renk arasında pürüzsüz ton geçişi (yumuşak dither) için
const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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
      [11, 15, 25],
      [45, 70, 105],
      [127, 166, 209],
      [232, 238, 247],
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
        centroids[c] = [sums[c][0] / counts[c], sums[c][1] / counts[c], sums[c][2] / counts[c]];
      }
    }
  }

  return centroids
    .map(([r, g, b]): RGB => [Math.round(r), Math.round(g), Math.round(b)])
    .sort((a, b) => luminance(a) - luminance(b));
}

/**
 * Yüklenen fotoğrafı seçili oranda kırpar, k-means ile 4 baskın rengi çıkarır,
 * ana önizleme canvas'ını boyar ve "Katman Görünümü" için 4 gerçek ayrıştırılmış
 * katman maskesi (dataURL) üretir.
 */
function renderAutoFourColor(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  ratio: number,
): { colors: string[]; layerUrls: string[] } {
  const W = WORK_WIDTH;
  const H = Math.round(W * ratio);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { colors: [], layerUrls: [] };

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return { colors: [], layerUrls: [] };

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
  const assigned = new Uint8Array(total);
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

      let bestIdx = 0;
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
          bestIdx = c;
        }
      }

      assigned[i] = bestIdx;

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

  // Katman Görünümü için 4 hafif katman plakası (200px genişlik)
  const lw = 200;
  const lh = Math.max(1, Math.round(lw * ratio));
  const layerCanvas = document.createElement("canvas");
  layerCanvas.width = lw;
  layerCanvas.height = lh;
  const lctx = layerCanvas.getContext("2d");
  const layerUrls: string[] = [];

  if (lctx) {
    for (let layer = 0; layer < 4; layer++) {
      const ld = lctx.createImageData(lw, lh);
      const out = ld.data;
      const [cr, cg, cb] = palette[layer];
      for (let ly = 0; ly < lh; ly++) {
        const syIdx = Math.min(H - 1, Math.floor((ly / lh) * H));
        for (let lx = 0; lx < lw; lx++) {
          const sxIdx = Math.min(W - 1, Math.floor((lx / lw) * W));
          const cls = assigned[syIdx * W + sxIdx];
          const lo = (ly * lw + lx) * 4;
          // Taban (layer 0) tüm yüzeyi örter; üst katmanlar kendi yüksekliğindeki pikselleri taşır
          if (layer === 0 || cls >= layer) {
            out[lo] = cr;
            out[lo + 1] = cg;
            out[lo + 2] = cb;
            out[lo + 3] = 255;
          } else {
            out[lo + 3] = 0;
          }
        }
      }
      lctx.putImageData(ld, 0, 0);
      layerUrls.push(layerCanvas.toDataURL("image/png"));
    }
  }

  return { colors: palette.map(rgbToHex), layerUrls };
}

/** Karakter / Konsept sekmesindeki örnek tasarım (canlı boyut ve çerçeve uyumlu) */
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
          alt="4 renkli 3D kabartma tablo, örnek tasarım"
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
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-sand">
        3D Kabartma Tablo
      </p>
      <p className="mt-2 text-lg font-medium tabular-nums text-foreground">{sizeLabel}</p>
      <p className="mt-2 max-w-[18ch] text-xs leading-relaxed text-muted">
        4 renkli kabartma, örnek tasarım
      </p>
    </div>
  );
}

/** Adım numaralı bölüm başlığı (üstteki göstergeyle aynı rakam) */
function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.025em] text-foreground">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sand text-xs tabular-nums tracking-normal text-sand">
        {n}
      </span>
      {children}
    </span>
  );
}

export default function HueForgeStudio({ hasSampleImage = false }: { hasSampleImage?: boolean }) {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<TabId>("photo");

  // Varsayılan boyut her iki sekmede de önerilen 24 × 24 cm (600 TL)
  const [sizeId, setSizeId] = useState(DEFAULT_HUEFORGE_SIZE);
  const [framed, setFramed] = useState(false);

  // Sekme 1: Fotoğraf yükleme & otomatik 4 renk durumu
  const [fileName, setFileName] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [layerUrls, setLayerUrls] = useState<string[]>([]);
  const [highlightedLayer, setHighlightedLayer] = useState<number | null>(null);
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
  const previewRef = useRef<HTMLElement>(null);
  const revealPreview = useRef(false);

  // Adım göstergesi: sayfa tek akış olduğu için adımlar ilgili bölüme götürür
  const [stage, setStage] = useState(0);
  const startRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const sendRef = useRef<HTMLDivElement>(null);

  const size = hueforgeSizes.find((s) => s.id === sizeId) ?? hueforgeSizes[1];
  const frame = framed ? hueforgeFrames[1] : hueforgeFrames[0];
  const total = size.price + frame.price;
  const ratio = size.h / size.w;

  // Next.js Image bileşeniyle çakışmaması için kesinlikle `new window.Image()` kullanılır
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

  // Fotoğraf veya boyut değiştiğinde otomatik 4 renkli canvas + 4 katman plakası üret
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!loadedImg || !canvas || tab !== "photo") return;
    const raf = requestAnimationFrame(() => {
      const result = renderAutoFourColor(loadedImg, canvas, ratio);
      setExtractedColors(result.colors);
      setLayerUrls(result.layerUrls);
      // Yeni fotoğraf sonrası mobilde sonucu göster (masaüstünde önizleme zaten yanda durur)
      if (revealPreview.current) {
        revealPreview.current = false;
        if (window.innerWidth < 1024) previewRef.current?.scrollIntoView({ block: "start" });
      }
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
    setHighlightedLayer(null);
    revealPreview.current = true;
    setPhotoUrl(url);
    setStage(1);
  }, []);

  function switchTab(next: TabId) {
    setTab(next);
    setStage(0);
  }

  function goToStage(i: number) {
    setStage(i);
    [startRef, sizeRef, sendRef][i].current?.scrollIntoView({ block: "nearest" });
  }

  function clearPhoto() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setPhotoUrl(null);
    setLoadedImg(null);
    setExtractedColors([]);
    setLayerUrls([]);
    setHighlightedLayer(null);
    setPreviewMode("relief");
    setFileName("");
    setUploadError("");
    setStage(0);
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

  // Gerçek cm oranına göre büyüyüp küçülen ölçek genişliği
  const artWidth = `${(size.w / 24) * (ratio > 1 ? 56 : 68)}%`;
  const frameWrapClass = framed
    ? "rounded-[3px] bg-[#15110f] p-[6%] shadow-[inset_0_1px_0_rgb(var(--hair)/0.1),inset_0_0_0_1px_rgb(var(--hair)/0.08),0_26px_46px_-16px_rgb(var(--shade)/0.66),0_8px_16px_-8px_rgb(var(--shade)/0.50)]"
    : "shadow-[0_18px_36px_-16px_rgb(var(--shade)/0.63)]";

  const sizeAndFrameControls = (
    <div ref={sizeRef} className="scroll-mt-20 scroll-mb-24">
      <fieldset>
        <legend>
          <StepTitle n={2}>Ölçü ve çerçeve</StepTitle>
        </legend>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5" role="radiogroup">
          {hueforgeSizes.map((s) => {
            const selected = s.id === sizeId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setSizeId(s.id);
                  setStage(1);
                }}
                className="choice flex min-h-[116px] flex-col justify-between gap-2 px-2.5 py-3 sm:px-4"
              >
                <span>
                  <span className="block whitespace-nowrap text-[13px] font-medium tabular-nums text-foreground min-[390px]:text-sm sm:text-base">
                    {s.label}
                  </span>
                  <span
                    className={`mt-1 block text-xs leading-snug ${s.popular ? "font-medium text-sand" : "text-foreground/65"}`}
                  >
                    {s.popular ? "Önerilen" : s.name}
                  </span>
                </span>
                <span className="text-[17px] font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-xl">
                  {formatPrice(s.price)}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="well mt-2.5 flex items-center justify-between gap-4 px-4 py-2">
        <div>
          <p className="text-sm font-medium text-foreground">{hueforgeFrames[1].name}</p>
          <p className="mt-0.5 text-[13px] tabular-nums text-foreground/65">
            +{formatPrice(hueforgeFrames[1].price)} · Duvara asmaya hazır
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={framed}
          aria-label="Mat Siyah 3D Çerçeve"
          onClick={() => setFramed((v) => !v)}
          className="group flex h-11 w-14 shrink-0 items-center justify-end"
        >
          <span
            className={`relative h-7 w-12 rounded-full border transition-colors duration-150 ${
              framed
                ? "border-accent bg-sand shadow-[0_0_18px_-4px_rgb(var(--glow)/0.8)]"
                : "border-line bg-background group-hover:border-sand"
            }`}
          >
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all duration-150 ${
                framed ? "left-[calc(100%-1.4rem)] bg-accent-ink" : "left-[0.2rem] bg-muted"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {/* Yöntem seçici + büst tasarlayıcısıyla aynı adım göstergesi */}
      <div className="glass mb-5 grid gap-2 p-2 sm:p-3 lg:grid-cols-[0.8fr_1fr] lg:gap-3">
        <div
          role="tablist"
          aria-label="3D tablo oluşturma yöntemi"
          className="well grid grid-cols-2 gap-1 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "photo"}
            onClick={() => switchTab("photo")}
            className="segment px-1.5 sm:text-sm"
          >
            Kendi fotoğrafınız
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "concept"}
            onClick={() => switchTab("concept")}
            className="segment px-1.5 sm:text-sm"
          >
            Karakter / konsept
          </button>
        </div>
        <StepRail
          label="Sipariş adımları"
          current={stage}
          onSelect={goToStage}
          steps={[
            tab === "photo"
              ? { label: "Fotoğraf", done: Boolean(loadedImg) }
              : { label: "Konsept", done: concept.trim().length >= 2 },
            { label: "Ölçü", done: stage > 1 },
            { label: "Gönder" },
          ]}
        />
      </div>

      {/* SEKME 1: KENDİ FOTOĞRAFINI DENE */}
      {tab === "photo" && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
          {/* Sol sütun: Fotoğraf yükleme + Boyut + Çerçeve + Not */}
          {/* Mobilde sütun çözülür: fotoğraf yüklendiğinde önizleme hemen yükleme kutusunun altına gelir */}
          <div className="contents lg:flex lg:flex-col lg:gap-5">
            <div ref={startRef} className="glass order-1 scroll-mt-20 p-4 sm:p-6">
              <StepTitle n={1}>Fotoğrafınızı yükleyin</StepTitle>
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
                className={`mt-4 rounded-xl border border-dashed p-4 transition-colors duration-150 ${
                  dragging
                    ? "border-accent bg-card"
                    : "border-sand/50 bg-background/45 hover:border-sand"
                }`}
              >
                {photoUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{fileName}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-foreground/65">
                        Cihazınızda otomatik 4 renge ayrıştırıldı · Sunucuya yüklenmez
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="btn btn-secondary min-h-[44px] gap-1.5 px-3.5 text-[13px]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Değiştir
                      </button>
                      <button
                        type="button"
                        onClick={clearPhoto}
                        aria-label="Fotoğrafı kaldır"
                        className="btn btn-secondary min-h-[44px] w-11 px-0"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-1 text-center sm:py-3">
                    <p className="hidden text-[15px] font-medium text-foreground lg:block">
                      Fotoğrafınızı seçin veya bu alana sürükleyin
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-primary w-full sm:w-auto lg:mt-4"
                    >
                      <ImagePlus className="h-4 w-4" />
                      Fotoğrafınızı yükleyin
                    </button>
                    <p className="mt-3 text-[13px] leading-snug text-foreground/65">
                      JPG, PNG veya WebP · Tamamen cihazınızda işlenir, sunucuya gitmez
                    </p>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="mt-2.5 text-sm text-danger" role="alert">
                  {uploadError}
                </p>
              )}
            </div>

            <div className="glass order-3 p-4 sm:p-6">{sizeAndFrameControls}</div>

            <div className="glass order-4 p-4 sm:p-6">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="hf-photo-note">
                  <StepTitle n={3}>Kısa not</StepTitle>
                </label>
                <span className="text-[13px] text-foreground/60">İsteğe bağlı</span>
              </div>
              <textarea
                id="hf-photo-note"
                rows={2}
                maxLength={180}
                value={photoNote}
                onChange={(e) => setPhotoNote(e.target.value)}
                placeholder="Örn: Arka plan sadeleşsin, altına tarih veya isim eklensin..."
                onFocus={() => setStage(2)}
                className="field mt-3 resize-none"
              />
            </div>
          </div>

          {/* Sağ sütun (sticky): Boş ölçek tuvali veya 4 Renkli / Katman Görünümü / Orijinal */}
          <aside
            ref={previewRef}
            className={`scroll-mt-20 lg:sticky lg:top-[5.5rem] lg:order-none ${
              loadedImg ? "order-2" : "order-5"
            }`}
          >
            <div className="glass overflow-hidden">
              {/* Üst şerit */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5 sm:min-h-[4rem] sm:px-5">
                <span className="px-1 text-[15px] font-medium text-foreground sm:px-0">
                  {loadedImg ? "Canlı önizleme" : "Örnek tasarım"}
                </span>
                {loadedImg ? (
                  <div
                    role="group"
                    aria-label="Önizleme görünümü"
                    className="well grid w-full grid-cols-3 p-0.5 sm:w-auto"
                  >
                    <button
                      type="button"
                      aria-pressed={previewMode === "relief"}
                      onClick={() => setPreviewMode("relief")}
                      className="segment"
                    >
                      4 Renkli
                    </button>
                    <button
                      type="button"
                      aria-pressed={previewMode === "layers"}
                      onClick={() => setPreviewMode("layers")}
                      className="segment"
                    >
                      Katmanlar
                    </button>
                    <button
                      type="button"
                      aria-pressed={previewMode === "original"}
                      onClick={() => setPreviewMode("original")}
                      className="segment"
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
                className="studio-stage relative flex aspect-[5/4] items-center justify-center overflow-hidden border-b border-line p-6 sm:p-8 lg:aspect-auto lg:h-[clamp(18rem,46svh,26rem)]"
                style={{ perspective: "960px" }}
              >
                {/* Ana canvas her zaman bağlı kalır (Katman veya Orijinal modda gizli) */}
                {loadedImg && photoUrl ? (
                  <>
                    <div
                      className={
                        previewMode === "layers"
                          ? "hidden"
                          : "transition-[width] duration-300 ease-out"
                      }
                      style={{ width: artWidth }}
                    >
                      <div className={frameWrapClass}>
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
                            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_6px_rgb(var(--shade)/0.47)]" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 3D İZOMETRİK KATMAN GÖRÜNÜMÜ: 4 ayrıştırılmış filament plakası */}
                    {previewMode === "layers" && extractedColors.length === 4 && (
                      <div className="flex h-full w-full items-center justify-center">
                        <motion.div
                          className="relative"
                          style={{
                            width: ratio > 1 ? "46%" : "54%",
                            aspectRatio: `${size.w} / ${size.h}`,
                            transformStyle: "preserve-3d",
                          }}
                          initial={reduced ? false : { rotateX: 0, rotateY: 0, rotateZ: 0 }}
                          animate={
                            reduced
                              ? { rotateX: 16, rotateY: -12, rotateZ: 0 }
                              : { rotateX: 38, rotateY: -24, rotateZ: 5 }
                          }
                          transition={LAYER_SPRING}
                        >
                          {extractedColors.map((hex, idx) => {
                            const yOffset = (1.5 - idx) * 26;
                            const zOffset = (idx - 1.5) * 24;
                            const dimmed = highlightedLayer !== null && highlightedLayer !== idx;
                            return (
                              <motion.div
                                key={`${hex}-${idx}`}
                                className="absolute inset-0 rounded-[4px] border shadow-[0_14px_26px_-14px_rgb(var(--shade)/0.61)]"
                                style={{
                                  transformStyle: "preserve-3d",
                                  borderColor:
                                    highlightedLayer === idx ? "var(--color-sand)" : "rgb(var(--hair)/0.28)",
                                  backgroundColor: idx === 0 ? hex : "rgb(var(--base)/0.22)",
                                }}
                                initial={reduced ? false : { y: 0, z: 0, opacity: 0.7 }}
                                animate={{
                                  y: yOffset,
                                  z: zOffset,
                                  opacity: dimmed ? 0.22 : 1,
                                }}
                                transition={{ ...LAYER_SPRING, delay: reduced ? 0 : idx * 0.04 }}
                              >
                                {layerUrls[idx] && (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={layerUrls[idx]}
                                    alt={`Katman ${idx + 1} (${LAYER_HEIGHTS_MM[idx]})`}
                                    className="block h-full w-full rounded-[3px] object-cover"
                                  />
                                )}
                                {/* Milimetre yükseklik etiketi */}
                                <span className="pointer-events-none absolute -right-14 top-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-line bg-secondary/95 px-1.5 py-0.5 text-[11px] tabular-nums text-foreground sm:-right-16">
                                  <span
                                    className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle"
                                    style={{ backgroundColor: hex }}
                                  />
                                  {LAYER_HEIGHTS_MM[idx]}
                                </span>
                              </motion.div>
                            );
                          })}
                        </motion.div>
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    className="transition-[width] duration-300 ease-out"
                    style={{ width: artWidth }}
                  >
                    <div className={frameWrapClass}>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="group relative block w-full overflow-hidden bg-primary"
                        style={{ aspectRatio: `${size.w} / ${size.h}` }}
                      >
                        <Image
                          src={HUEFORGE_EXAMPLE_IMAGE}
                          alt="Dört renkli portre, örnek tasarım"
                          fill
                          sizes="(max-width: 1023px) 60vw, 25vw"
                          className="object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 m-2 flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-card/95 px-3 text-sm font-medium text-foreground transition-colors duration-150 group-hover:text-sand">
                          <ImagePlus className="h-4 w-4 shrink-0 text-sand" />
                          Sizin fotoğrafınız
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {loadedImg && (
                  <span className="absolute bottom-2.5 left-2.5 rounded-md bg-background/80 px-2 py-1 text-xs tabular-nums text-foreground/90">
                    {previewMode === "layers"
                      ? `4 katman · 0.6 → 2.4 mm · ${size.label}`
                      : `${size.label} · ${framed ? "Çerçeveli" : "Çerçevesiz"}`}
                  </span>
                )}
              </div>

              {/* Çıkarılan 4 renk + özet + aksiyon */}
              <div ref={sendRef} className="scroll-mt-20 scroll-mb-24 p-4 sm:p-6">
                {extractedColors.length === 4 && (
                  <div className="mb-5 border-b border-border pb-5">
                    <div className="flex items-center gap-2">
                      {extractedColors.map((hex, i) => (
                        <button
                          key={`${hex}-${i}`}
                          type="button"
                          aria-pressed={previewMode === "layers" && highlightedLayer === i}
                          aria-label={`Katman ${i + 1}, ${LAYER_HEIGHTS_MM[i]}`}
                          onMouseEnter={() =>
                            previewMode === "layers" ? setHighlightedLayer(i) : undefined
                          }
                          onMouseLeave={() => setHighlightedLayer(null)}
                          onClick={() => {
                            // Renge dokununca katman görünümü açılır ve o plaka öne çıkar
                            if (previewMode === "layers") {
                              setHighlightedLayer((cur) => (cur === i ? null : i));
                            } else {
                              setPreviewMode("layers");
                              setHighlightedLayer(i);
                            }
                          }}
                          className="choice flex min-h-[56px] flex-1 flex-col gap-1.5 rounded-lg p-1.5"
                          title={`Katman ${i + 1} · ${LAYER_HEIGHTS_MM[i]} (${hex})`}
                        >
                          <span
                            className="h-7 w-full rounded-[5px] border border-line shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="flex items-center justify-between px-0.5 text-[11px] tabular-nums text-foreground/70">
                            <span className="font-medium text-foreground">{i + 1}</span>
                            <span>{LAYER_HEIGHTS_MM[i]}</span>
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="well mt-3 flex gap-2.5 px-3.5 py-3 text-[13px] leading-relaxed text-foreground/80">
                      <Layers aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                      <p>
                        Fotoğrafınızdan çıkarılan 4 referans renk.{" "}
                        <strong className="font-semibold text-foreground">
                          Son renk ayarını baskı öncesi atölyede netleştirip onayınıza sunuyoruz.
                        </strong>
                      </p>
                    </div>
                  </div>
                )}

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-foreground/65">
                      {size.label} · {size.name}
                    </dt>
                    <dd className="tabular-nums text-foreground">{formatPrice(size.price)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-foreground/65">{frame.name}</dt>
                    <dd className="tabular-nums text-foreground">
                      {frame.price ? `+${formatPrice(frame.price)}` : "—"}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                    <dt className="font-medium text-foreground">Toplam</dt>
                    <dd
                      className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-foreground"
                      aria-live="polite"
                    >
                      {formatPrice(total)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 flex items-center gap-2.5 text-sm text-foreground/80">
                  <Truck aria-hidden="true" className="h-4 w-4 shrink-0 text-sand" />
                  {HUEFORGE_LEAD_TIME}
                </p>

                {loadedImg ? (
                  <a
                    href={photoWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary mt-4 hidden min-h-[52px] w-full lg:flex"
                  >
                    Siparişi WhatsApp’tan gönder
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-primary mt-4 hidden min-h-[52px] w-full lg:flex"
                  >
                    <ImagePlus className="h-4 w-4" />
                    Önce fotoğrafınızı yükleyin
                  </button>
                )}

                <p className="mt-3 text-[13px] leading-relaxed text-foreground/70">
                  {loadedImg
                    ? "Fotoğraf mesaja kendiliğinden eklenmez. WhatsApp açılınca fotoğrafınızı sohbete siz ekleyin."
                    : "Fotoğrafınızı yükleyip önizlemeyi gördükten sonra siparişi WhatsApp’tan gönderebilirsiniz."}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-foreground/70">
                  Ödeme: Onay sonrası Kart (Shopier) veya Havale/EFT.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* SEKME 2: KARAKTER / KONSEPT İSTE */}
      {tab === "concept" && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
          {/* Sol sütun: Canlı boyut & çerçeve ölçekli örnek tasarım */}
          <div className="order-2 lg:sticky lg:top-[5.5rem] lg:order-none">
            <div className="glass overflow-hidden">
              <div className="studio-stage relative flex aspect-[5/4] items-center justify-center overflow-hidden border-b border-line p-6 sm:p-8 lg:aspect-square">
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
                        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_6px_rgb(var(--shade)/0.47)]" />
                      )}
                    </div>
                  </div>
                </div>

                <span className="absolute left-4 top-3.5 text-[15px] font-medium sm:left-5">
                  Örnek tasarım
                </span>
                <span className="absolute bottom-2.5 left-2.5 rounded-md bg-background/80 px-2 py-1 text-xs tabular-nums text-foreground/90">
                  {size.label} · {framed ? "Çerçeveli" : "Çerçevesiz"}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-[15px] leading-relaxed text-foreground/80">
                  İstediğiniz karakter, film, oyun, araba veya temayı yazın; size özel görsel
                  alternatiflerini WhatsApp’tan gönderip onayınızla basalım.
                </p>
              </div>
            </div>
          </div>

          {/* Sağ sütun: Konsept metin kutusu + öneriler + boyut + çerçeve + CTA */}
          <div className="contents lg:flex lg:flex-col lg:gap-5">
            <div ref={startRef} className="glass order-1 scroll-mt-20 p-4 sm:p-6">
              <label htmlFor="hf-concept" className="block">
                <StepTitle n={1}>Hangi karakter veya konsept?</StepTitle>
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
                placeholder="Örn: köpeğimizin portresi, aile fotoğrafımız, klasik otomobil..."
                aria-invalid={!!conceptError}
                className="field mt-4 resize-none"
              />
              {conceptError && (
                <p className="mt-2 text-sm text-danger" role="alert">
                  {conceptError}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="w-full text-[13px] text-foreground/65">Örneklerden seçin</span>
                {hueforgePromptSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setConcept(item);
                      setConceptError("");
                    }}
                    aria-pressed={concept === item}
                    className="choice px-3.5 text-[13px]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass order-3 p-4 sm:p-6">{sizeAndFrameControls}</div>

            <div ref={sendRef} className="glass order-4 scroll-mt-20 scroll-mb-24 p-4 sm:p-6">
              <div className="mb-4">
                <StepTitle n={3}>Özet</StepTitle>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">
                    {size.label} · {size.name}
                  </dt>
                  <dd className="tabular-nums text-foreground">{formatPrice(size.price)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">{frame.name}</dt>
                  <dd className="tabular-nums text-foreground">
                    {frame.price ? `+${formatPrice(frame.price)}` : "—"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                  <dt className="font-medium text-foreground">Toplam</dt>
                  <dd
                    className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-foreground"
                    aria-live="polite"
                  >
                    {formatPrice(total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 flex items-center gap-2.5 text-sm text-foreground/80">
                <Truck aria-hidden="true" className="h-4 w-4 shrink-0 text-sand" />
                {HUEFORGE_LEAD_TIME}
              </p>

              <button
                type="button"
                onClick={handleConceptOrder}
                className="btn btn-primary mt-4 hidden min-h-[52px] w-full lg:flex"
              >
                Görsel Örnekleri İste (WhatsApp)
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-3 text-[13px] leading-relaxed text-foreground/70">
                Ödeme: Onay sonrası Kart (Shopier) veya Havale/EFT.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobil sabit özet + aksiyon çubuğu (WhatsAppButton bu rotada mobilde gizlidir) */}
      <div
        data-mobile-bar="lg"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-[image:var(--bar-bg)] px-4 pt-3 shadow-[inset_0_1px_0_rgb(var(--edge)/0.1),0_-18px_34px_-18px_rgb(var(--shade)/0.6)] pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-foreground/65">
              {size.label}
              {framed ? " · Çerçeveli" : ""}
            </p>
            <p className="text-lg font-semibold tabular-nums text-foreground">
              {formatPrice(total)}
            </p>
          </div>
          {tab === "photo" && !loadedImg ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-primary shrink-0 whitespace-nowrap px-5"
            >
              <ImagePlus className="h-4 w-4" />
              Fotoğraf yükleyin
            </button>
          ) : tab === "photo" ? (
            <a
              href={photoWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary shrink-0 whitespace-nowrap px-3.5 text-[13px] sm:px-4 sm:text-sm"
            >
              WhatsApp’tan gönder
            </a>
          ) : (
            <button
              type="button"
              onClick={handleConceptOrder}
              className="btn btn-primary shrink-0 whitespace-nowrap px-3.5 text-[13px] sm:px-4 sm:text-sm"
            >
              Görsel Örnekleri İste
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
