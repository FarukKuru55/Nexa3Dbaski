import type { Metadata } from "next";
import Image from "next/image";
import BustDesigner from "./BustDesigner";
import BustPlaceholder from "@/app/components/BustPlaceholder";
import { bustFaqs, bustImages, bustReasons, occasions } from "@/data/bust";

export const metadata: Metadata = {
  title: "Kişiye özel 3D portre büst | Nexa3D Baskı",
  description:
    "Fotoğraflarınızdan kişiye özel 3D portre büst. 15, 20 ve 25 cm boyut seçenekleri, isme özel kaide. Samsun'da üretim, Türkiye'ye gönderim.",
  alternates: { canonical: "/ozel-bust" },
};

export default function OzelBustPage() {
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
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 md:px-8 md:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <header className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="text-[clamp(2.8rem,7vw,6rem)] leading-[0.97] tracking-[-0.05em]">
            Fotoğrafınızdan, masanıza kalıcı bir portre.
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-foreground/80">
            Telefon galerinizdeki iki fotoğraftan yüz hatları, saç dokusu, mimik ve gözlük gibi karakteristik detayların
            öne çıktığı bir büst hazırlıyoruz. Doğum günü, yıldönümü, mezuniyet ya da kendi çalışma masanız için.
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 md:col-span-4 md:justify-end">
          {occasions.map((o) => (
            <li key={o} className="rounded-full border border-border px-3.5 py-1.5 text-sm text-muted">
              {o}
            </li>
          ))}
        </ul>
      </header>

      {bustImages.length > 0 && (
        <section className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {bustImages.map((img, i) => (
            <div key={img.src} className={`relative overflow-hidden rounded-[4px] ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}>
              <Image src={img.src} alt={img.alt} fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
            </div>
          ))}
        </section>
      )}

      <div className="layer-rule mt-14" />

      <section id="tasarla" className="scroll-mt-24 pt-12 md:pt-16">
        <h2 className="mb-10 text-3xl md:text-5xl">Büstünü tasarla</h2>
        <BustDesigner />
      </section>

      <section className="mt-24 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 className="text-3xl md:text-5xl">Neden kişiye özel?</h2>
          {bustImages.length === 0 && (
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[4px] md:block">
              <BustPlaceholder className="absolute inset-0" />
            </div>
          )}
        </div>
        <dl className="md:col-span-7">
          {bustReasons.map((r) => (
            <div key={r.title} className="border-t border-border py-6 first:border-t-0 first:pt-0">
              <dt className="text-2xl">{r.title}</dt>
              <dd className="mt-2 max-w-xl text-[17px] text-muted">{r.desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-24 grid gap-10 md:grid-cols-12">
        <h2 className="text-3xl md:col-span-5 md:text-5xl">Sık sorulanlar</h2>
        <div className="md:col-span-7">
          {bustFaqs.map((f) => (
            <details key={f.q} className="group border-t border-border py-5 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="text-2xl text-accent transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-xl text-[17px] text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
