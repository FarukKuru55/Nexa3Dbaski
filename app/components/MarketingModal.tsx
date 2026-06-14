"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "nexa3d_modal_dismissed";

export default function MarketingModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(STORAGE_KEY);
      if (dismissed) return;
    } catch {}

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  function handleClose() {
    setIsOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {}
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary/80 text-muted backdrop-blur-sm transition-colors hover:text-foreground"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src="/images/anahtarlik.png"
                  alt="Kişiye Özel 3D Kabartmalı Plaka Anahtarlık"
                  fill
                  className="object-cover"
                  sizes="(max-width: 512px) 100vw, 512px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              </div>

              <div className="p-6">
                <span className="mb-2 inline-block rounded-full bg-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-accent">
                  Sınırlı Teklif
                </span>
                <h2 className="mt-2 font-heading text-2xl text-foreground">
                  Kişiye Özel 3D Kabartmalı Plaka Anahtarlık
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Kendi plaka metninizle kabartmalı olarak üretilen bu anahtarlık, 3D baskı hassasiyetini cebinize taşıyor.
                </p>
                <p className="mt-3 font-heading text-3xl text-accent font-mono">150 TL</p>

                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/urunler/plaka-anahtarlik"
                    onClick={handleClose}
                    className="flex items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)]"
                  >
                    Şimdi İncele
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={handleClose}
                    className="rounded-xl border border-border py-3 text-sm font-medium text-muted transition-colors hover:border-foreground/20 hover:text-foreground"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}