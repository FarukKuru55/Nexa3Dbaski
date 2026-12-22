import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import BustDesigner from "./BustDesigner";
import {
  bustFaqs,
  bustImages,
  bustReasons,
  bustSizes,
  formatPrice,
  occasions,
} from "@/data/bust";

export const metadata: Metadata = {
  title: "Kişiye özel 3D portre büst | Nexa3D Baskı",
  description:
    "Fotoğraflarınızdan kişiye özel 3D portre büst. 15, 20 ve 25 cm boyut seçenekleri, isme özel kaide. Samsun'da üretim, Türkiye'ye gönderim.",
  alternates: { canonical: "/ozel-bust" },
};

export default function OzelBustPage() {
  const cover = bustImages[0] ?? {
    src: "/images/bust.png",
    alt: "Kişiye özel 3D portre büst örnekleri",
  };
  const minPrice = Math.min(...bustSizes.map((s) => s.price));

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
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-8 md:px-8 md:pt-14 lg:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* İlk Ekran: Dengeli 2 Sütunlu Vitrin */}
      <header className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Kişiye Özel 3D Portre Büst
          </p>

          <h1 className="mt-4 text-[clamp(2.25rem,5vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            Fotoğrafınızdan, masanıza kalıcı bir portre.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-[17px]">
            Telefon galerinizdeki iki fotoğraftan yüz hatları, saç dokusu, mimik ve gözlük gibi
            karakteristik detayları koruyarak sıfırdan 3D portre büst hazırlıyoruz.
          </p>

          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            {occasions.join(" · ")}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <a
              href="#tasarla"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-accent px-7 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
            >
              Büstünü Tasarla
              <ArrowDown className="h-4 w-4" />
            </a>
            <p className="text-sm tabular-nums text-muted">
              Tekli büstler{" "}
              <span className="font-medium text-foreground">
                {formatPrice(minPrice)}’den
              </span>{" "}
              başlar
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-border bg-secondary/70">
            <div className="relative aspect-[16/10] w-full bg-[#cfc9c0]">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                priority
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3 text-xs text-muted">
              <span>Gerçek atölye baskıları</span>
              <span className="tabular-nums text-foreground/80">15 · 20 · 25 cm</span>
            </div>
          </div>
        </div>
      </header>

      <div className="layer-rule mt-12 md:mt-16" />

      {/* 3 Adımlı Tasarlayıcı */}
      <section id="tasarla" className="scroll-mt-20 pt-10 md:pt-14">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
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
      </section>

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
                  className="shrink-0 text-xl text-muted transition-transform duration-150 group-open:rotate-45 group-open:text-accent"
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
