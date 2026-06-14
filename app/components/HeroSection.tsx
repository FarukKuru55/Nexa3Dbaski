"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import products from "@/data/products.json";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const subtitles = ["3D Baskı", "Özel Tasarım", "Otonom Üretim"];

const statsConfig = [
  { target: 500, suffix: "+", label: "Tamamlanan Proje" },
  { target: 0.1, suffix: "mm", label: "Katman Hassasiyeti", decimals: 1 },
  { target: 48, suffix: "sa", label: "Ortalama Teslimat" },
];

function useCountUp(target: number, decimals: number, duration: number, inView: boolean) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const startTime = performance.now();
    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = eased * target;
      setCount(parseFloat(start.toFixed(decimals)));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [target, decimals, duration, inView]);

  return count;
}

function AnimatedStat({ target, suffix, decimals, label, inView }: { target: number; suffix: string; decimals: number; label: string; inView: boolean }) {
  const duration = 1800;
  const count = useCountUp(target, decimals, duration, inView);

  const displayValue = decimals > 0 ? count.toFixed(decimals) : Math.round(count).toString();

  return (
    <div className="text-center md:text-left">
      <p className="font-heading text-xl text-accent font-mono md:text-3xl">
        {inView ? displayValue : "0"}{suffix}
      </p>
      <p className="mt-0.5 text-[11px] text-muted md:mt-1 md:text-xs">{label}</p>
    </div>
  );
}

export default function HeroSection() {
  const [isMounted, setIsMounted] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState(0);
  const statsRef = useRef<HTMLDivElement>(null);
  
  // margin değerini artırarak sayfanın neresinde olursa olsun tetiklenmesini garanti altına alıyoruz
  const statsInView = useInView(statsRef, { once: true, margin: "100px 0px" });

  useEffect(() => {
    setIsMounted(true);

    const imageInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % products.length);
    }, 6000);

    const subtitleInterval = setInterval(() => {
      setCurrentSubtitle((prev) => (prev + 1) % subtitles.length);
    }, 3000);

    return () => {
      clearInterval(imageInterval);
      clearInterval(subtitleInterval);
    };
  }, []);

  if (!isMounted) {
    return <section className="w-full py-16" />;
  }

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-accent/5 blur-[120px] animate-glow-pulse" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[400px] rounded-full bg-blue-500/5 blur-[100px]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
        }}
        // Yükseklik kilidi tamamen kaldırıldı (min-h-[60vh] vb. yok)
        className="relative z-10 mx-auto max-w-6xl px-4 py-16 md:px-8"
      >
        <div className="flex flex-col items-center text-center md:grid md:grid-cols-2 md:items-center md:gap-16 md:text-left">
          
          {/* SAĞ TARAF: GÖRSEL KISMI */}
          <motion.div
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-8 flex w-full max-w-[450px] items-center justify-center md:order-2 md:mb-0 md:w-full md:max-w-full"
          >
            <div className="pointer-events-none absolute inset-0 rounded-full bg-accent/5 blur-3xl" />
            <AnimatePresence mode="wait">
              <motion.div
                key={currentImageIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6 }}
                // KRİTİK: aspect-square eklendi, max-h silindi. Artık görsel tam kare ve ezilmez.
                className="relative overflow-hidden rounded-2xl border border-border shadow-2xl shadow-accent/10 w-full aspect-square"
              >
                <Image
                  src={products[currentImageIndex].image}
                  alt={products[currentImageIndex].name}
                  // width ve height yerine sadece fill kullanıyoruz
                  fill
                  className="object-cover"
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* SOL TARAF: METİN VE BUTONLAR */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5 }}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-glow-pulse" />
              <span className="text-xs font-medium text-accent">Endüstriyel 3D Baskı Çözümleri</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl font-bold leading-tight font-heading md:text-6xl"
            >
              <span className="text-foreground">Fikirden Gerçeğe,</span>
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                Milimetrik Hassasiyet.
              </span>
            </motion.h1>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-4 md:mt-6"
            >
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentSubtitle}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-sm text-base text-muted md:mx-0 md:max-w-md md:text-lg"
                >
                  Endüstriyel kalitede{" "}
                  <span className="text-foreground font-medium">
                    {subtitles[currentSubtitle]}
                  </span>{" "}
                  ve özel tasarım çözümleri.
                </motion.p>
              </AnimatePresence>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-3 md:mt-8 md:justify-start md:gap-4"
            >
              <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                <Link
                  href="/urunler"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-base font-medium text-white transition-colors hover:bg-accent-dim md:px-6 md:py-4 md:text-lg"
                >
                  Tüm Ürünleri Gör
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                <Link
                  href="/iletisim"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-base font-medium text-foreground transition-colors hover:border-accent/50 md:px-6 md:py-4 md:text-lg"
                >
                  Teklif Al
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              ref={statsRef}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-6 grid w-full grid-cols-3 gap-3 border-t border-border pt-4 md:mt-6 md:gap-6 md:pt-6"
            >
              {statsConfig.map((stat) => (
                <AnimatedStat
                  key={stat.label}
                  target={stat.target}
                  suffix={stat.suffix}
                  decimals={stat.decimals ?? 0}
                  label={stat.label}
                  inView={statsInView}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}