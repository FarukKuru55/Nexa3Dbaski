import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AtelierHeader from "@/app/components/AtelierHeader";
import Faq from "@/app/components/Faq";
import StudioPage from "@/app/components/StudioPage";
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
    <StudioPage spot="bust">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <AtelierHeader
        title="Fotoğrafınızdan, masanıza kalıcı bir portre."
        lead="Kişiye özel 3D portre büst: yüz hatları, saç dokusu, mimik ve gözlük iki fotoğraftan sıfırdan modellenir."
        facts={[
          { label: "Tekli büst", value: `${formatPrice(minPrice)}’den` },
          { label: "Boylar", value: `${bustSizes.map((s) => s.id).join(" · ")} cm` },
          { label: "Kargo", value: "Ücretsiz" },
        ]}
        image={{
          src: cover.src,
          alt: cover.alt,
          caption: "Atölyemizden örnek baskılar",
          mobilePosition: "object-[50%_20%]",
          widePosition: "lg:object-[50%_38%]",
        }}
      />

      {/* 3 adımlı tasarlayıcı: ilk ekranda başlar, #tasarla bağlantısı doğrudan buraya iner */}
      <section id="tasarla" aria-label="Büstünüzü tasarlayın" className="scroll-mt-20 pt-5 md:pt-8">
        <BustDesigner />

        <Link
          href="/ozel-tablo"
          className="glass glass-hover group mt-5 flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6"
        >
          <span className="text-sm leading-relaxed text-foreground/70">
            Daha ekonomik bir kişiye özel hediye mi arıyorsunuz?{" "}
            <span className="text-foreground">
              Kendi fotoğrafınızdan {tabloSize.label.replace(" cm", "").replace(/ /g, "")} cm 3D
              Kabartma Tablo,{" "}
              <span className="font-semibold tabular-nums">{formatPrice(tabloSize.price)}</span>
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-sand">
            Tabloyu inceleyin
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      {/* Scroll ile ilerleyen 4 adımlı Z-ekseni üretim süreci */}
      <BustProcessRail />

      <section className="mt-16 md:mt-24">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
          <h2 className="section-title">Neden kişiye özel?</h2>
          <p className="max-w-md text-[15px] leading-relaxed text-foreground/70">
            Her büst sipariş üzerine Samsun’daki atölyemizde sıfırdan modellenir, kontrol edilir ve
            tek tek basılır.
          </p>
        </div>
        <dl className="glass mt-7 grid overflow-hidden sm:grid-cols-2 md:mt-9">
          {bustReasons.map((r) => (
            <div
              key={r.title}
              className="-mb-px -mr-px border-b border-r border-border p-5 md:p-7"
            >
              <dt className="text-lg font-medium tracking-[-0.02em] text-foreground">{r.title}</dt>
              <dd className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-foreground/70">{r.desc}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-foreground/60">{occasions.join(" · ")}</p>
      </section>

      <Faq items={bustFaqs} />
    </StudioPage>
  );
}
