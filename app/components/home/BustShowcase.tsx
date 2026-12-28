"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  BUST_LEAD_TIME,
  buildWhatsAppLink,
  bustFinishes,
  bustImages,
  bustSizes,
  defaultBustMessage,
  formatPrice,
} from "@/data/bust";

const tallest = Math.max(...bustSizes.map((s) => Number(s.id)));

/** Örnek baskı fotoğrafı + seçilebilir boy/fiyat vitrini (md ve üstü). Seçim `?boy=` ile /ozel-bust'a taşınır. Telefonda StudioStage içindeki fiyat bloğu görünür. */
export default function BustShowcase() {
  const minPrice = Math.min(...bustSizes.map((s) => s.price));
  const photo = bustImages[0];
  const [sizeId, setSizeId] = useState((bustSizes.find((s) => s.popular) ?? bustSizes[0]).id);

  return (
    <section
      data-studio="baski"
      aria-label="Büst boyları ve fiyatları"
      className="hidden px-8 pb-4 pt-10 md:block lg:px-10 lg:pt-12 xl:px-24"
    >
      <div className="tema-kil mx-auto grid max-w-7xl overflow-hidden rounded-2xl bg-secondary shadow-[0_40px_70px_-44px_rgb(var(--shade)/0.8)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <figure className="relative min-h-[20rem] overflow-hidden lg:min-h-[32rem]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 1023px) 100vw, 55vw"
            className="object-cover object-[50%_40%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--base)/0.85),transparent_30%)]"
          />
          <figcaption className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4">
            <span className="text-lg font-medium tracking-[-0.02em]">Atölyemizden örnek baskılar</span>
            <span className="flex items-center gap-2 text-[13px] text-foreground/80">
              <span className="flex -space-x-1">
                {bustFinishes.map((f) => (
                  <span
                    key={f.id}
                    title={f.name}
                    className="h-5 w-5 rounded-full border-2 border-background"
                    style={{ backgroundColor: f.hex }}
                  />
                ))}
              </span>
              {bustFinishes.length} baskı rengi
            </span>
          </figcaption>
        </figure>

        <div className="flex flex-col justify-center bg-[image:var(--kil-panel)] p-8 lg:p-10">
          <h2 className="text-[2.25rem] font-semibold leading-none tracking-[-0.04em] lg:text-[2.75rem]">
            <span className="tabular-nums">{formatPrice(minPrice)}</span>’den başlar
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
            Hazır kalıp yok: her büst, gönderdiğiniz fotoğraflardan sıfırdan modellenir.
          </p>

          <div role="group" aria-label="Büst boyu seçimi" className="mt-6 grid grid-cols-3 gap-3 tabular-nums">
            {bustSizes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSizeId(s.id)}
                aria-pressed={s.id === sizeId}
                className={`flex cursor-pointer flex-col items-center rounded-xl border px-2 pb-4 pt-4 text-center transition-[background-color,border-color,box-shadow] duration-150 ${
                  s.id === sizeId
                    ? "border-accent bg-card shadow-[0_0_0_1px_var(--color-accent)]"
                    : "border-border bg-background/45 hover:border-line hover:bg-background/25"
                }`}
              >
                {/* Boylar gerçek oranlarıyla yan yana durur */}
                <span className="flex h-28 items-end justify-center" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/home/bust-studyo.webp"
                    alt=""
                    loading="lazy"
                    className="w-auto max-w-none"
                    style={{ height: `${(Number(s.id) / tallest) * 100}%` }}
                  />
                </span>
                <span className="mt-3 text-lg font-medium tracking-[-0.02em]">{s.height}</span>
                <span className="text-[15px] font-semibold text-foreground">{formatPrice(s.price)}</span>
                <span className={`mt-1 text-xs ${s.popular ? "text-sand" : "text-foreground/75"}`}>
                  {s.popular ? "Önerilen" : s.name}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href={`/ozel-bust?boy=${sizeId}`}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
            >
              Büstünüzü tasarlayın
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={buildWhatsAppLink(defaultBustMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-lg border border-line px-4 text-[15px] font-medium transition-colors duration-150 hover:border-sand hover:text-sand"
            >
              Fotoğraf gönderin
            </a>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-foreground/75">
            Çiftli, evcil hayvan ve isme özel kaide tasarımları fotoğrafa göre fiyatlanır.{" "}
            <Link
              href="/ozel-bust#tasarla"
              className="text-foreground underline decoration-sand/70 underline-offset-4 hover:text-sand"
            >
              Bilgi al
            </Link>
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/75">{BUST_LEAD_TIME}</p>
        </div>
      </div>
    </section>
  );
}
