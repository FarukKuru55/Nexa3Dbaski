"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import products from "@/data/products.json";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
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
  const finalValue = decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString();

  return (
    <div className="text-center md:text-left">
      <p className="font-heading text-2xl text-foreground font-mono md:text-4xl">
        {inView ? displayValue : finalValue}{suffix}
      </p>
      <p className="mt-1 text-xs text-muted md:text-sm">{label}</p>
    </div>
  );
}

export default function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState(0);
  const statsRef = useRef<HTMLDivElement>(null);

  const statsInView = useInView(statsRef, { once: true, margin: "100px 0px" });

  useEffect(() => {
    const imageInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % products.length);
    }, 6000);

    const subtitleInterval = setInterval(() => {
      setCurrentSubtitle((prev) => (prev + 1) % subtitles.length);
    }, 4000);

    return () => {
      clearInterval(imageInterval);
      clearInterval(subtitleInterval);
    };
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.04),transparent)]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
        }}
        className="relative z-10 mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24 lg:py-32"
      >
        <div className="flex flex-col items-center text-center md:grid md:grid-cols-2 md:items-center md:gap-20 md:text-left">

          <motion.div
            className="relative mb-10 flex w-full max-w-[420px] items-center justify-center md:order-2 md:mb-0 md:w-full md:max-w-full"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentImageIndex}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative w-full overflow-hidden rounded-3xl border border-white/[0.08] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] aspect-[4/5] max-h-[500px] md:max-h-[600px]"
              >
                <Image
                  src={products[currentImageIndex].image}
                  alt={products[currentImageIndex].name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5 }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 lg:mb-6"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-xs font-medium text-muted">Endüstriyel 3D Baskı Çözümleri</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl font-bold leading-[1.08] font-heading tracking-tight md:text-6xl lg:text-7xl"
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
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-sm text-base leading-relaxed text-muted md:mx-0 md:max-w-md md:text-lg"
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
              <Link
                href="/urunler"
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-base font-medium text-white transition-colors duration-200 hover:bg-accent-dim md:px-7 md:py-4 md:text-lg"
              >
                Tüm Ürünleri Gör
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/iletisim"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-base font-medium text-foreground transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06] md:px-7 md:py-4 md:text-lg"
              >
                Teklif Al
              </Link>
            </motion.div>

            <motion.div
              ref={statsRef}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-8 grid w-full grid-cols-3 gap-4 border-t border-white/[0.08] pt-6 md:mt-10 md:gap-8 md:pt-8"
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
