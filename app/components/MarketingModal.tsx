"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "nexa3d_modal_dismissed";

export default function MarketingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setIsOpen(true);
      }
    } catch {}
    setReady(true);
  }, []);

  function handleClose() {
    setIsOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {}
  }

  if (!ready) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            /* ÇELİK ZIRH: style={} parametresi Tailwind'i ezer geçer, esnemeyi %100 durdurur */
            style={{ width: "100%", maxWidth: "420px" }}
            className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleClose}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-48 w-full overflow-hidden flex-shrink-0 sm:h-56">
              <Image
                src="/images/anahtarlik.png"
                alt="Kişiye Özel 3D Kabartmalı Plaka Anahtarlık"
                fill
                className="object-cover"
                sizes="(max-width: 420px) 90vw, 420px"
                style={{ objectFit: "cover" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
            </div>

            <div className="flex flex-col gap-4 p-6">
              <div>
                <span className="mb-2 inline-block rounded-full bg-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-accent">
                  Sınırlı Teklif
                </span>
                <h2 className="mt-2 font-heading text-2xl text-foreground">
                  Kişiye Özel 3D Kabartmalı Plaka Anahtarlık
                </h2>
              </div>
              <p className="text-sm text-muted">
                Kendi plaka metninizle kabartmalı olarak üretilen bu anahtarlık, 3D baskı hassasiyetini cebinize taşıyor.
              </p>
              <div className="flex flex-col gap-1">
                <span className="w-fit rounded-md bg-red-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-red-500">
                  %14 İndirim
                </span>
                <div className="flex items-center gap-3">
                  <p className="font-heading font-mono text-3xl text-accent">
                    129 TL
                  </p>
                  <p className="text-lg font-medium text-muted-foreground line-through decoration-red-500/50 decoration-2">
                    150 TL
                  </p>
                </div>
              </div>
              <Link
                href="/urunler/plaka-anahtarlik"
                onClick={handleClose}
                className="flex items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)]"
              >
                Şimdi İncele
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}