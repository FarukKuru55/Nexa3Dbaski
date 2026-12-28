import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import AtelierHeader from "@/app/components/AtelierHeader";
import Faq from "@/app/components/Faq";
import StudioPage from "@/app/components/StudioPage";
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
    images: [ogImage("tablo-portre", HUEFORGE_EXAMPLE_IMAGE)],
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
    <StudioPage spot="tablo">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <AtelierHeader
        title="Fotoğrafınızdan veya karakterden 4 renkli 3D tablo."
        lead="Kişiye özel 3D kabartma tablo: fotoğrafınızı yükleyip 4 renkli önizlemeyi hemen deneyin ya da istediğiniz karakteri yazın."
        facts={[
          { label: popular.label, value: formatPrice(popular.price) },
          { label: "Çerçeve", value: `+${formatPrice(framePrice)}` },
          { label: "Başlangıç", value: formatPrice(minPrice) },
        ]}
        image={
          sampleAvailable
            ? {
                src: HUEFORGE_EXAMPLE_IMAGE,
                alt: "4 renkli kabartma tablo için portre madalyonu örnek tasarımı",
                caption: "Örnek tasarım",
                mobilePosition: "object-center",
                widePosition: "",
              }
            : undefined
        }
      />

      <section
        id="tasarla"
        className="scroll-mt-20 pt-5 md:pt-8"
        aria-label="3D kabartma tablo stüdyosu"
      >
        <HueForgeStudio hasSampleImage={sampleAvailable} />
      </section>

      {/* Üretim süreci */}
      <section className="mt-16 md:mt-24">
        <h2 className="section-title">Nasıl hazırlanıyor?</h2>
        <ol className="mt-7 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-5">
          {hueforgeSteps.map((step) => (
            <li key={step.number} className="glass p-5 md:p-7">
              <span className="text-sm font-semibold tabular-nums text-sand">{step.number}</span>
              <h3 className="mt-2 text-xl font-medium tracking-[-0.025em] text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-foreground/70">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <Faq items={hueforgeFaqs} />
    </StudioPage>
  );
}
