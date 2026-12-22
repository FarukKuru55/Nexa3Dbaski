"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { bustImages, bustSizes, formatPrice } from "@/data/bust";

const BustViewer = dynamic(() => import("@/app/components/BustViewer"), { ssr: false });

export default function BustBand() {
  const cover = bustImages[0];
  return (
    <section className="border-y border-border bg-secondary/60">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:gap-16 md:px-8 md:py-24">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[4px]">
          {cover ? (
            <Image src={cover.src} alt={cover.alt} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-b from-secondary to-card" />
              <div className="absolute inset-0">
                <BustViewer sizeId="20" text="Adınız" single />
              </div>
            </>
          )}
        </div>

        <div>
          <h2 className="text-4xl md:text-6xl">Fotoğrafınızdan portre büst</h2>
          <p className="mt-6 max-w-lg font-serif text-xl leading-relaxed text-foreground/80">
            Sıradan hediyeler bir köşeye kaldırılır. Kişiye özel 3D portre büst ise yıllarca başköşede kalır.
            Telefonunuzdaki iki fotoğraf yeterli: biri önden, biri yandan.
          </p>

          <dl className="mt-8 max-w-md">
            {bustSizes.map((s) => (
              <div key={s.id} className="flex items-baseline gap-3 border-b border-border py-3.5">
                <dt className="text-lg">
                  {s.height}
                  <span className="ml-2 text-sm text-muted">{s.name}</span>
                  {s.popular && (
                    <span className="ml-3 rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
                      En çok tercih edilen
                    </span>
                  )}
                </dt>
                <dd className="ml-auto text-lg font-semibold tabular-nums">{formatPrice(s.price)}</dd>
              </div>
            ))}
          </dl>

          <Link
            href="/ozel-bust"
            className="mt-9 inline-flex items-center rounded-full bg-accent px-8 py-3.5 text-base font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
          >
            Büstünü tasarla
          </Link>
        </div>
      </div>
    </section>
  );
}
