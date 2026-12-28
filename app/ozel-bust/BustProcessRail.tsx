"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";

const BUST_FLOW_STEPS = [
  {
    number: "01",
    threshold: 0.04,
    title: "Fotoğraf",
    desc: "İyi ışık alan, yüz hatlarının net göründüğü 1 adet tam önden ve 1 adet yandan (profil) fotoğrafınızı WhatsApp’tan gönderin.",
  },
  {
    number: "02",
    threshold: 0.32,
    title: "3D Modelleme",
    desc: "Fotoğraflarınızdan yüz hatları, saç dokusu, mimik ve gözlük gibi karakteristik detayları koruyarak dijital portrenizi sıfırdan modelliyoruz.",
  },
  {
    number: "03",
    threshold: 0.62,
    title: "Onay",
    desc: "Üretime geçmeden önce 3D modelin farklı açılardan önizlemesini WhatsApp’tan paylaşıp onayınızı alıyoruz.",
  },
  {
    number: "04",
    threshold: 0.86,
    title: "Katmanlı Baskı",
    desc: "Onaylanan büst seçtiğiniz ölçü ve filament rengiyle katman katman basılır, kalite kontrol sonrası özenle paketlenip gönderilir.",
  },
];

function ProcessNozzle() {
  return (
    <svg
      viewBox="0 0 24 26"
      className="h-6 w-6 text-accent drop-shadow-[0_4px_10px_rgb(var(--shade)/0.5)]"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="1"
        width="16"
        height="9"
        rx="1.5"
        fill="var(--color-card)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <line x1="7" y1="5.5" x2="17" y2="5.5" stroke="var(--color-sand)" strokeWidth="1.2" />
      <path d="M6.5 10.5H17.5L14.3 18H9.7L6.5 10.5Z" fill="currentColor" />
      <path d="M10.4 18.2H13.6L12 24.5L10.4 18.2Z" fill="var(--color-sand)" />
    </svg>
  );
}

export default function BustProcessRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 65%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.6,
  });

  const fillHeight = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const nozzleTop = useTransform(smooth, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(smooth, "change", (latest) => {
    if (latest >= BUST_FLOW_STEPS[3].threshold) setActiveIndex(3);
    else if (latest >= BUST_FLOW_STEPS[2].threshold) setActiveIndex(2);
    else if (latest >= BUST_FLOW_STEPS[1].threshold) setActiveIndex(1);
    else setActiveIndex(0);
  });

  return (
    <section
      ref={sectionRef}
      className="relative mt-16 grid gap-8 md:mt-24 md:grid-cols-12 md:gap-10"
      aria-label="Portre büst üretim süreci"
    >
      <div className="md:col-span-5">
        <div className="md:sticky md:top-28">
          <h2 className="section-title">Fotoğraftan masanıza 4 adım</h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-foreground/70">
            Ön değerlendirmeden baskı onayına kadar tüm süreci WhatsApp üzerinden şeffaf biçimde
            birlikte ilerletiyoruz.
          </p>
        </div>
      </div>

      {/* Dikey Z-ekseni çizgisi + 4 adım */}
      <div className="relative flex gap-5 sm:gap-7 md:col-span-7">
        <div aria-hidden="true" className="relative my-3 flex w-7 shrink-0 justify-center sm:w-8">
          <div className="h-full w-px bg-border" />
          <motion.div
            className="absolute top-0 w-[2px] rounded-full bg-sand"
            style={{ height: reduced ? "100%" : fillHeight }}
          />
          {!reduced && (
            <motion.div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: nozzleTop }}
            >
              <ProcessNozzle />
            </motion.div>
          )}
        </div>

        <ol className="flex flex-1 flex-col gap-4">
          {BUST_FLOW_STEPS.map((step, idx) => {
            const reached = reduced || idx <= activeIndex;
            const isCurrent = !reduced && idx === activeIndex;
            return (
              <li
                key={step.number}
                className={`glass p-5 transition-[border-color,opacity] duration-300 sm:p-6 ${
                  isCurrent ? "border-sand/70" : reached ? "" : "opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-sm font-semibold tabular-nums transition-colors duration-300 ${
                      reached ? "text-sand" : "text-muted"
                    }`}
                  >
                    {step.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                      isCurrent ? "bg-sand" : reached ? "bg-foreground/50" : "bg-border"
                    }`}
                  />
                </div>
                <h3 className="mt-2 text-lg font-medium tracking-[-0.02em] text-foreground sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/70">{step.desc}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
