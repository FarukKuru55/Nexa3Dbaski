"use client";

import { useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useMediaQuery, useReducedMotion } from "@/lib/hooks";

const MAX_Z_MM = 250;
const TICKS = Array.from({ length: 26 }, (_, i) => i);

/**
 * Geniş ekranlarda (xl+) sağ kenarda sabit, etkileşimi engellemeyen (pointer-events-none)
 * dikey 3D yazıcı Z-ekseni cetveli. Sayfa kaydıkça canlı milimetre ve nozul konumunu gösterir.
 */
export default function ZAxisRail() {
  // Cetvel yalnızca xl+ ekranda görünür; mobilde kaydırma dinleyicisi hiç kurulmasın
  const wide = useMediaQuery("(min-width: 1280px) and (prefers-reduced-motion: no-preference)");
  return wide ? <Rail /> : null;
}

function Rail() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.4,
  });

  const fillHeight = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const markerTop = useTransform(smooth, [0, 1], ["0%", "100%"]);

  const [zText, setZText] = useState("000.0");

  useMotionValueEvent(smooth, "change", (latest) => {
    if (reduced) return;
    const mm = Math.max(0, Math.min(MAX_Z_MM, latest * MAX_Z_MM));
    setZText(mm.toFixed(1).padStart(5, "0"));
  });

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed right-3.5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 select-none motion-reduce:hidden xl:flex"
    >
      <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-muted/80">
        Z-EKSENİ
      </span>

      {/* Dereceli cetvel ve kayan nozul imleci */}
      <div className="relative flex h-52 items-center pr-1">
        {/* Küçük cetvel çentikleri */}
        <div className="mr-2 flex h-full flex-col justify-between py-0.5">
          {TICKS.map((t) => (
            <span
              key={t}
              className={`ml-auto block h-px ${
                t % 5 === 0 ? "w-2.5 bg-line" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>

        {/* Dikey ray */}
        <div className="relative h-full w-px bg-border">
          <motion.div
            className="absolute left-0 top-0 w-[1.5px] bg-steel"
            style={{ height: fillHeight }}
          />
          <motion.div
            className="absolute -left-[4.5px] -translate-y-1/2"
            style={{ top: markerTop }}
          >
            <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 text-steel" fill="currentColor">
              <path d="M1 1H9L5 9.5L1 1Z" />
            </svg>
          </motion.div>
        </div>
      </div>

      {/* Canlı milimetre okuması */}
      <span className="rounded border border-border bg-secondary/90 px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-foreground/90">
        Z <span className="text-steel">{zText}</span> mm
      </span>
    </aside>
  );
}
