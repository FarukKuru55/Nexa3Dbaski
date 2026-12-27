"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";

const steps = [
  {
    num: "01",
    threshold: 0.04,
    title: "Seçin veya model gönderin",
    text: "Mağazadan hazır bir parça seçin ya da kendi STL / STEP dosyanızı ve fikrinizi bize iletin.",
  },
  {
    num: "02",
    threshold: 0.42,
    title: "Katman katman basalım",
    text: "Parçayı Samsun’daki atölyemizde uygun malzeme ve dolulukla basar, göndermeden önce gözle kontrol ederiz.",
  },
  {
    num: "03",
    threshold: 0.78,
    title: "Teslim alın",
    text: "Samsun içi 24 saatte elden veya kuryeyle, diğer şehirlere özenli paketle kargoyla ulaştırırız.",
  },
];

function MiniExtruderNozzle() {
  return (
    <svg
      viewBox="0 0 24 26"
      className="h-6 w-6 text-accent drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="1"
        width="16"
        height="9"
        rx="1.5"
        fill="#131E2F"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <line x1="7" y1="5.5" x2="17" y2="5.5" stroke="#7FA6D1" strokeWidth="1.2" />
      <path d="M6.5 10.5H17.5L14.3 18H9.7L6.5 10.5Z" fill="currentColor" />
      <path d="M10.4 18.2H13.6L12 24.5L10.4 18.2Z" fill="#7FA6D1" />
    </svg>
  );
}

export default function Workshop() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 62%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.6,
  });

  const railHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);
  const nozzleTop = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (latest >= steps[2].threshold) setActiveIndex(2);
    else if (latest >= steps[1].threshold) setActiveIndex(1);
    else setActiveIndex(0);
  });

  return (
    <section
      id="atolye"
      ref={sectionRef}
      className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-8 md:py-24"
    >
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Samsun Atölye · STL / STEP
          </p>
          <h2 className="mt-2.5 text-4xl tracking-[-0.03em] md:text-5xl">
            Atölyeden kapınıza
          </h2>
          <p className="mt-5 max-w-md text-[16px] leading-relaxed text-foreground/80">
            Her parça sipariş üzerine tek tek basılır. Kendi 3D modeliniz (STL ya da STEP) varsa
            doğrudan basarız; yoksa fikrinizi anlatın, birlikte tasarlayalım.
          </p>
          <Link
            href="/iletisim"
            className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-line px-6 text-[15px] font-medium text-foreground transition-colors hover:border-steel hover:text-steel"
          >
            Özel baskı için teklif iste
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Scroll ile kayan dikey 3D yazıcı eksen rayı + adımlar */}
        <div className="relative flex gap-5 sm:gap-7 md:col-span-7">
          {/* Sol dikey eksen rayı */}
          <div
            aria-hidden="true"
            className="relative my-3 flex w-7 shrink-0 justify-center sm:w-8"
          >
            {/* Sabit çelik ray */}
            <div className="h-full w-px bg-border" />

            {/* #7FA6D1 filament dolgu çizgisi */}
            <motion.div
              className="absolute top-0 w-[2px] rounded-full bg-steel"
              style={{ height: reduced ? "100%" : railHeight }}
            />

            {/* Ray ucundaki kayan extruder nozul */}
            {!reduced && (
              <motion.div
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ top: nozzleTop }}
              >
                <MiniExtruderNozzle />
              </motion.div>
            )}
          </div>

          {/* 01 → 02 → 03 istasyonları */}
          <ol className="flex flex-1 flex-col gap-4">
            {steps.map((s, idx) => {
              const reached = reduced || idx <= activeIndex;
              const isCurrent = !reduced && idx === activeIndex;
              return (
                <li
                  key={s.num}
                  className={`steel-panel rounded-xl p-5 transition-colors duration-300 sm:p-6 ${
                    isCurrent
                      ? "border-steel/45 bg-card"
                      : reached
                        ? "bg-secondary/90"
                        : "bg-secondary/45 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums transition-colors duration-300 ${
                        reached ? "text-steel" : "text-muted"
                      }`}
                    >
                      ADIM {s.num}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                        isCurrent ? "bg-steel" : reached ? "bg-foreground/50" : "bg-border"
                      }`}
                    />
                  </div>
                  <h3 className="mt-2.5 text-xl font-medium tracking-[-0.02em] text-foreground md:text-2xl">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-muted">{s.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
