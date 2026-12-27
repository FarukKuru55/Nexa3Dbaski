import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import BustDesigner from "./BustDesigner";
import BustProcessRail from "./BustProcessRail";
import {
  bustFaqs,
  bustImages,
  bustReasons,
  bustSizes,
  formatPrice,
  occasions,
} from "@/data/bust";
import { ogImage } from "@/lib/og";
import { hueforgeSizes } from "@/data/hueforge";

export const metadata: Metadata = {
  title: "Kişiye özel 3D portre büst | Nexa3D Baskı",
  description:
    "Fotoğraflarınızdan kişiye özel 3D portre büst. 15, 20 ve 25 cm boyut seçenekleri, isme özel kaide. Samsun'da üretim, Türkiye'ye gönderim.",
  alternates: { canonical: "/ozel-bust" },
  openGraph: {
    title: "Kişiye özel 3D portre büst | Nexa3D Baskı",
    description:
      "İki fotoğraftan sıfırdan modellenen 3D portre büst. 15, 20 ve 25 cm boyut seçenekleri.",
    url: "/ozel-bust",
    type: "website",
    locale: "tr_TR",
    images: [ogImage("bust", "/images/bust.png")],
  },
};

export default function OzelBustPage() {
  const cover = bustImages[0] ?? {
    src: "/images/bust.png",
    alt: "Kişiye özel 3D portre büst örnekleri",
  };
  const minPrice = Math.min(...bustSizes.map((s) => s.price));
  const tabloSize = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: bustFaqs.map((f) => ({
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

      {/* İlk Ekran: Mobilde Başlık → Gerçek Baskı Görseli → Buton/Fiyat */}
      <header className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0">
        <div className="order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Kişiye Özel 3D Portre Büst
          </p>

          <h1 className="mt-2.5 text-[clamp(1.85rem,6.8vw,4.1rem)] font-medium leading-[1.02] tracking-[-0.04em] text-foreground lg:mt-4 lg:leading-[0.98]">
            Fotoğrafınızdan, masanıza kalıcı bir portre.
          </h1>
        </div>

        <div className="order-2 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:self-center">
          <div className="steel-panel overflow-hidden rounded-xl bg-secondary">
            <div className="relative aspect-[16/10] w-full bg-stage">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                preload
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border bg-card/40 px-4 py-2.5 text-xs text-muted sm:py-3">
              <span>Gerçek atölye baskıları</span>
              <span className="tabular-nums text-foreground/85">15 · 20 · 25 cm</span>
            </div>
          </div>
        </div>

        <div className="order-3 flex flex-col lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          <p className="order-2 mt-4 max-w-xl text-[15px] leading-relaxed text-foreground/75 sm:text-[17px] lg:order-1 lg:mt-5">
            Telefon galerinizdeki iki fotoğraftan yüz hatları, saç dokusu, mimik ve gözlük gibi
            karakteristik detayları koruyarak sıfırdan 3D portre büst hazırlıyoruz.
          </p>

          <p className="order-3 mt-3 text-[12px] leading-relaxed text-muted sm:text-[13px] lg:order-2 lg:mt-4">
            {occasions.join(" · ")}
          </p>

          <div className="order-1 mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-5 lg:order-3 lg:mt-7">
            <a
              href="#tasarla"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim sm:min-h-[48px] sm:w-auto sm:shrink-0 sm:px-7"
            >
              Büstünü Tasarla
              <ArrowDown className="h-4 w-4" />
            </a>
            <p className="text-center text-sm tabular-nums text-muted sm:text-left">
              Tekli büstler{" "}
              <span className="font-medium text-foreground">
                {formatPrice(minPrice)}’den
              </span>{" "}
              başlar
            </p>
          </div>
        </div>
      </header>

      <div className="layer-rule mt-10 md:mt-16" />

      {/* 3 Adımlı Tasarlayıcı */}
      <section id="tasarla" className="scroll-mt-20 pt-10 md:pt-14">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
              Ön Değerlendirme
            </p>
            <h2 className="mt-1.5 text-3xl tracking-[-0.03em] md:text-4xl">
              Büstünü tasarla
            </h2>
          </div>
          <p className="text-sm text-muted">
            Ölçü ve detayları seçin, hazır mesajla WhatsApp’tan fotoğraflarınızı gönderin.
          </p>
        </div>

        <BustDesigner />

        <Link
          href="/ozel-tablo"
          className="steel-panel group mt-6 flex flex-col gap-2 rounded-xl bg-secondary/70 px-4 py-4 transition-colors duration-150 hover:border-steel/50 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5"
        >
          <span className="text-sm leading-relaxed text-muted">
            Daha ekonomik bir kişiye özel hediye mi arıyorsunuz?{" "}
            <span className="text-foreground">
              Kendi fotoğrafınızdan {tabloSize.label.replace(" cm", "").replace(/ /g, "")} cm 3D
              Kabartma Tablo —{" "}
              <span className="tabular-nums">{formatPrice(tabloSize.price)}</span>
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-steel">
            Hemen Dene
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      {/* Scroll ile ilerleyen 4 adımlı Z-ekseni üretim süreci */}
      <BustProcessRail />

      {/* Neden Kişiye Özel? */}
      <section className="mt-20 grid gap-10 border-t border-border pt-14 md:mt-24 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Atölye Standardı
          </p>
          <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-4xl">
            Neden kişiye özel?
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Her büst sipariş üzerine Samsun’daki atölyemizde sıfırdan modellenir, kontrol edilir ve
            tek tek basılır.
          </p>
        </div>
        <dl className="md:col-span-7">
          {bustReasons.map((r) => (
            <div
              key={r.title}
              className="border-t border-border py-5 first:border-t-0 first:pt-0"
            >
              <dt className="text-lg font-medium text-foreground">{r.title}</dt>
              <dd className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-muted">
                {r.desc}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Sık Sorulanlar */}
      <section className="mt-20 grid gap-10 border-t border-border pt-14 md:mt-24 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Merak Edilenler
          </p>
          <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-4xl">
            Sık sorulanlar
          </h2>
        </div>
        <div className="md:col-span-7">
          {bustFaqs.map((f) => (
            <details
              key={f.q}
              className="group border-t border-border last:border-b"
            >
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-medium text-foreground sm:text-lg [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl text-muted transition-transform duration-150 group-open:rotate-45 group-open:text-steel"
                >
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-5 text-[15px] leading-relaxed text-muted">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
