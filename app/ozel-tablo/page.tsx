import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { Metadata } from "next";
import HueForgeStudio from "./HueForgeStudio";
import { ogImage } from "@/lib/og";
import { formatPrice } from "@/data/bust";
import {
  HUEFORGE_EXAMPLE_IMAGE,
  hueforgeFaqs,
  hueforgeFrames,
  hueforgeSizes,
  hueforgeSteps,
} from "@/data/hueforge";

export const metadata: Metadata = {
  title: "Kişiye özel 3D kabartma tablo (HueForge) | Nexa3D Baskı",
  description:
    "Kendi fotoğrafınızdan otomatik 4 renkli önizlemeyle 3D kabartma tablo yaptırın ya da sevdiğiniz karakter ve konsepti isteyin. 24×24 cm 600 TL, Kart (Shopier) veya Havale/EFT.",
  alternates: { canonical: "/ozel-tablo" },
  openGraph: {
    title: "Kişiye özel 3D kabartma tablo | Nexa3D Baskı",
    description:
      "Fotoğrafınızı 4 renkli 3D kabartma tabloya dönüştürüyoruz — ya da istediğiniz karakter ve konsepti özel hazırlayalım.",
    url: "/ozel-tablo",
    type: "website",
    locale: "tr_TR",
    images: [ogImage("tablo", HUEFORGE_EXAMPLE_IMAGE)],
  },
};

function hasExampleImage() {
  const rel = HUEFORGE_EXAMPLE_IMAGE.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

export default function OzelTabloPage() {
  const minPrice = Math.min(...hueforgeSizes.map((s) => s.price));
  const popular = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];
  const framePrice = hueforgeFrames[1]?.price ?? 75;
  const sampleAvailable = hasExampleImage();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: hueforgeFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-5 md:px-8 md:pt-14 lg:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Kişiye Özel 3D Kabartma Tablo
          </p>
          <h1 className="mt-2.5 text-[clamp(1.85rem,6.4vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.04em] text-foreground lg:mt-4 lg:leading-[0.98]">
            Fotoğrafınızdan veya sevdiğiniz karakterden 4 renkli 3D tablo.
          </h1>
        </div>
        <div className="flex items-start gap-4 lg:col-span-5 lg:block">
          {/* Mobil ilk ekranda gerçek baskı örneği */}
          {sampleAvailable && (
            <div className="steel-panel relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-lg bg-stage sm:w-36 lg:hidden">
              <Image
                src={HUEFORGE_EXAMPLE_IMAGE}
                alt="Gerçek 4 renkli 3D kabartma tablo baskı örneği"
                fill
                preload
                className="object-cover"
                sizes="(max-width: 1023px) 144px, 1px"
              />
            </div>
          )}
          <div className="min-w-0">
            <p className="max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-[17px]">
              Fotoğrafınızı yükleyip otomatik 4 renkli referans görünümünü anında deneyin ya da
              istediğiniz karakter ve konsepti yazın; baskı öncesi onayınızla basalım.
            </p>
            <p className="mt-3 text-sm tabular-nums text-muted">
              {popular.label}{" "}
              <span className="font-medium text-foreground">{formatPrice(popular.price)}</span>
              {" · "}
              Çerçeve +{formatPrice(framePrice)}
              {" · "}
              {formatPrice(minPrice)}’den başlayan boyutlar
            </p>
          </div>
        </div>
      </header>

      <div className="layer-rule mt-5 md:mt-12" />

      <section
        id="tasarla"
        className="scroll-mt-20 pt-5 md:pt-12"
        aria-label="3D kabartma tablo stüdyosu"
      >
        <HueForgeStudio hasSampleImage={sampleAvailable} />
      </section>

      {/* Üretim süreci */}
      <section className="mt-20 border-t border-border pt-14 md:mt-24 md:pt-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
          Üretim Süreci
        </p>
        <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-4xl">Nasıl hazırlanıyor?</h2>
        <ol className="steel-panel mt-8 grid gap-px overflow-hidden rounded-xl bg-border md:grid-cols-3">
          {hueforgeSteps.map((step) => (
            <li key={step.number} className="bg-card/80 p-6 sm:p-7">
              <span className="font-mono text-xs font-medium tabular-nums text-steel">
                {step.number}
              </span>
              <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Sık sorulanlar */}
      <section className="mt-20 grid gap-10 border-t border-border pt-14 md:mt-24 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Merak Edilenler
          </p>
          <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-4xl">Sık sorulanlar</h2>
        </div>
        <div className="md:col-span-7">
          {hueforgeFaqs.map((f) => (
            <details key={f.q} className="group border-t border-border last:border-b">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-medium text-foreground sm:text-lg [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl text-muted transition-transform duration-150 group-open:rotate-45 group-open:text-steel"
                >
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
