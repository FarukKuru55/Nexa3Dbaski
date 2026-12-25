import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { bustCustomTypes } from "@/data/bust";

const processSteps = [
  {
    number: "01",
    title: "Fotoğraf",
    desc: "İyi ışık alan, yüz hatlarının net göründüğü 1 önden ve 1 yandan (profil) fotoğrafınızı gönderin.",
  },
  {
    number: "02",
    title: "Modelleme & Onay",
    desc: "Saç dokusu, mimik ve gözlük gibi detayları koruyarak dijital 3D portrenizi sıfırdan hazırlayıp onayınıza sunalım.",
  },
  {
    number: "03",
    title: "Katmanlı Baskı",
    desc: "Onaylanan modeli katman katman basıp kalite kontrol sonrası özenli paketle adresinize ulaştıralım.",
  },
];

export default function BustBand() {
  return (
    <section className="border-y border-border bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        {/* Nasıl Çalışır? */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
              Büst Üretim Süreci
            </p>
            <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-4xl">
              Nasıl çalışır?
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Sitemizde karmaşık sipariş adımları yok. Tercihinizi seçip fotoğraflarınızı iletmeniz
            yeterli; ücretsiz ön değerlendirmeyle süreci başlatıyoruz.
          </p>
        </div>

        <ol className="steel-panel mt-8 grid gap-px overflow-hidden rounded-xl bg-border md:grid-cols-3">
          {processSteps.map((step) => (
            <li key={step.number} className="bg-card/80 p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium tabular-nums text-steel">
                  {step.number}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-border" />
              </div>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>

        {/* Çiftli & Evcil Hayvan Özel Çalışmaları */}
        <div className="mt-12 grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
              Özel Çalışmalar
            </p>
            <h3 className="mt-2 text-2xl tracking-[-0.03em] md:text-3xl">
              Çiftli ve evcil hayvan tasarımları
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Tekli portre büstlerin yanında farklı konseptler de üretiyoruz. Özel çalışmalar
              gönderdiğiniz fotoğrafa göre ayrıca fiyatlandırılır.
            </p>
            <Link
              href="/ozel-bust#tasarla"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:border-steel hover:text-steel"
            >
              Özel Çalışma İçin Bilgi Al
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            {bustCustomTypes.map((item) => (
              <div
                key={item.title}
                className="steel-panel rounded-xl bg-card/70 p-5"
              >
                <h4 className="text-base font-medium text-foreground">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
