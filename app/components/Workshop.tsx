"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";

const steps = [
  {
    title: "Seçin veya model gönderin",
    text: "Mağazadan bir parça seçin ya da STL / STEP dosyanızı iletin.",
  },
  {
    title: "Katman katman basalım",
    text: "Samsun’daki atölyemizde basar, göndermeden önce gözle kontrol ederiz.",
  },
  {
    title: "Teslim alın",
    text: "Samsun içi 24 saatte, diğer şehirlere özenli paketle kargoyla.",
  },
];

function Nozzle() {
  return (
    <svg viewBox="0 0 24 26" className="h-7 w-7 text-accent" fill="none" aria-hidden="true">
      <rect x="4" y="1" width="16" height="9" rx="1.5" fill="#131E2F" stroke="currentColor" strokeWidth="1.4" />
      <line x1="7" y1="5.5" x2="17" y2="5.5" stroke="#7FA6D1" strokeWidth="1.2" />
      <path d="M6.5 10.5H17.5L14.3 18H9.7L6.5 10.5Z" fill="currentColor" />
      <path d="M10.4 18.2H13.6L12 24.5L10.4 18.2Z" fill="#7FA6D1" />
    </svg>
  );
}

function Step({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const s = steps[index];
  // Rakam, sırası gelince alttan yukarı katman katman basılır
  const clip = useTransform(progress, (p) => {
    const local = Math.min(1, Math.max(0, p * steps.length - index));
    return `inset(${(100 - Math.round(local * 24) * (100 / 24)).toFixed(2)}% -10% 0 -10%)`;
  });
  const node = useTransform(progress, [index / 3, index / 3 + 0.08], [0.25, 1]);
  const numeral =
    "block text-[5.5rem] font-bold leading-[0.8] tracking-[-0.06em] tabular-nums md:text-[6.5rem]";

  return (
    <li className="flex items-start gap-5 md:relative md:block md:rounded-2xl md:border md:border-border md:bg-[linear-gradient(160deg,rgba(24,37,58,0.85),rgba(14,21,36,0.7))] md:p-6 md:shadow-[inset_0_1px_0_rgba(232,238,247,0.1)] md:transition-[border-color,box-shadow] md:duration-300 md:hover:border-steel md:hover:shadow-[inset_0_1px_0_rgba(232,238,247,0.3),0_0_34px_-6px_rgba(127,166,209,0.5)] lg:p-8">
      {/* Kartı filament hattına bağlayan düğüm */}
      <span aria-hidden="true" className="absolute -top-12 left-9 hidden h-12 w-px bg-gradient-to-b from-steel to-line md:block" />
      <motion.span
        aria-hidden="true"
        style={{ opacity: node }}
        className="absolute -top-[3.3rem] left-[1.95rem] hidden h-2.5 w-2.5 rounded-full bg-[#cfe3fb] shadow-[0_0_14px_3px_rgba(127,166,209,0.85)] md:block"
      />
      <span aria-hidden="true" className="relative block w-[3.6rem] shrink-0 md:w-auto">
        <span className={`${numeral} text-[#1a2740]`}>{index + 1}</span>
        <motion.span
          className={`${numeral} absolute left-0 top-0 bg-[repeating-linear-gradient(to_bottom,#dce4f0_0_4px,#9fb0c8_4px_5px)] bg-clip-text text-transparent`}
          style={{ clipPath: clip }}
        >
          {index + 1}
        </motion.span>
      </span>
      <div className="md:mt-7">
        <h3 className="text-xl font-medium tracking-[-0.025em] md:text-[1.35rem] lg:text-[1.6rem]">{s.title}</h3>
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted md:text-foreground/75">{s.text}</p>
      </div>
    </li>
  );
}

export default function Workshop() {
  const listRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 78%", "end 72%"],
  });
  const target = useTransform(() => {
    const p = scrollYProgress.get();
    return reduced ? 1 : p;
  });
  const progress = useSpring(target, { stiffness: 210, damping: 32, mass: 0.5 });
  const travel = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="atolye"
      data-studio="atolye"
      className="scroll-mt-16 overflow-hidden px-4 pb-6 pt-10 md:px-8 md:pb-0 md:pt-6 lg:px-10 xl:px-24"
    >
      <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="text-[clamp(2.35rem,11.4vw,3.4rem)] font-semibold leading-[0.94] tracking-[-0.045em] lg:text-[clamp(3rem,4.6vw,5.25rem)]">
          Atölyeden kapınıza.
        </h2>
        <Link
          href="/iletisim"
          className="inline-flex min-h-[50px] items-center justify-center gap-2 self-start whitespace-nowrap rounded-lg border border-line px-6 text-[15px] font-medium transition-colors duration-150 hover:border-steel hover:text-steel md:self-auto"
        >
          Özel baskı için teklif iste
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div ref={listRef} className="relative mt-12 pl-9 md:mt-16 md:pl-0">
        {/* Telefonda dikey, geniş ekranda yatay eksen: nozul filament çizgisini çekerek ilerler */}
        <div aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-px bg-border md:hidden">
          <motion.div className="absolute -left-px top-0 w-[3px] bg-steel" style={{ height: travel }} />
          {!reduced && (
            <motion.div className="absolute -left-3.5 -mt-7" style={{ top: travel }}>
              <Nozzle />
            </motion.div>
          )}
        </div>
        <div aria-hidden="true" className="relative hidden h-px bg-line md:mb-12 md:block">
          <motion.div className="absolute -top-px left-0 h-[3px] rounded-full bg-gradient-to-r from-steel/60 to-[#cfe3fb] shadow-[0_0_14px_1px_rgba(127,166,209,0.75)]" style={{ width: travel }} />
          {!reduced && (
            <motion.div className="absolute -top-7 -ml-3.5" style={{ left: travel }}>
              <Nozzle />
            </motion.div>
          )}
        </div>

        <ol className="grid gap-12 md:grid-cols-3 md:gap-5">
          {steps.map((s, i) => (
            <Step key={s.title} index={i} progress={progress} />
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}
