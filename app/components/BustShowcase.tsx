"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Check, Sparkles } from "lucide-react";
import BustPlaceholder from "@/app/components/BustPlaceholder";
import {
  bustImages,
  bustSizes,
  buildWhatsAppLink,
  defaultBustMessage,
  formatPrice,
} from "@/data/bust";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const highlights = [
  "Fotoğraflarınıza özel dijital 3D modelleme",
  "İsteğe bağlı isme özel kaide",
  "Doğum günü, mezuniyet ve yıldönümü için kalıcı bir hatıra",
];

const bustCategories = [
  {
    title: "Portre Büst",
    subtitle: "15 · 20 · 25 cm",
    featured: true,
  },
  {
    title: "Çiftli & Konsept",
    subtitle: "Mesleğe / kişiye özel",
    featured: false,
  },
  {
    title: "Evcil Hayvan",
    subtitle: "İsimli özel kaide",
    featured: false,
  },
];

export default function BustShowcase() {
  const cover = bustImages[0];
  const minPrice = Math.min(...bustSizes.map((s) => s.price));

  return (
    <motion.section
      id="ozel-bust"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
      }}
      className="mx-auto max-w-7xl px-4 pb-16 md:px-8 md:pb-24"
    >
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />

        <div className="relative grid items-stretch md:grid-cols-2">
          <div className="flex flex-col justify-center gap-6 p-6 md:p-10 lg:p-14">
            <motion.span
              variants={fadeUp}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-accent"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Yeni Hizmet
            </motion.span>

            <div>
              <motion.h2
                variants={fadeUp}
                className="font-heading text-3xl text-foreground md:text-5xl"
              >
                KİŞİYE ÖZEL 3D PORTRE BÜST
              </motion.h2>
              <motion.p
                variants={fadeUp}
                className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg"
              >
                Sıradan hediyeler bir köşeye kaldırılır; kişiye özel 3D portre büst ise
                yıllarca başköşede kalır. Telefon galerinizdeki iki fotoğraftan, yüz
                hatlarınızı yansıtan kalıcı bir obje hazırlıyoruz.
              </motion.p>
            </div>

            <ul className="flex flex-col gap-2.5">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground md:text-base">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15">
                    <Check className="h-3 w-3 text-accent" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {bustCategories.map((cat) => (
                <div
                  key={cat.title}
                  className={`relative rounded-xl border p-3 text-center sm:p-4 ${
                    cat.featured
                      ? "border-accent/50 bg-accent/10"
                      : "border-border bg-secondary/60"
                  }`}
                >
                  {cat.featured && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">
                      En Popüler
                    </span>
                  )}
                  <p className="font-heading text-sm text-foreground sm:text-base">
                    {cat.title}
                  </p>
                  <p className="mt-1 text-xs font-medium text-accent">{cat.subtitle}</p>
                </div>
              ))}
            </div>

            <p className="text-sm text-muted">
              Tekli büstler{" "}
              <span className="font-semibold text-foreground">
                {formatPrice(minPrice)}
              </span>
              &apos;den başlayan fiyatlarla · 2 fotoğraftan ücretsiz ön değerlendirme.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/ozel-bust"
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-base font-medium text-white transition-colors duration-200 hover:bg-accent-dim"
              >
                Ölçü ve Fiyatları İncele
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={buildWhatsAppLink(defaultBustMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-base font-medium text-foreground transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06]"
              >
                <Camera className="h-5 w-5 text-accent" />
                Fotoğraf Gönder
              </a>
            </div>
          </div>

          <div className="relative min-h-[320px] md:min-h-full">
            {cover ? (
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <BustPlaceholder className="absolute inset-0" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/60 via-transparent to-transparent md:bg-gradient-to-r md:from-card/40" />
          </div>
        </div>
      </div>
    </motion.section>
  );
}