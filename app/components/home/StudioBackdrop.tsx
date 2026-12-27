"use client";

import { useEffect, useRef, useState } from "react";

/** Bölüm başına spot ışığı. Anahtarlar, bölümlerdeki `data-studio` değerleriyle eşleşir. */
const SPOTS = {
  bust: "radial-gradient(58% 62% at 68% 40%, rgb(74 112 166 / 0.4), transparent 72%), radial-gradient(34% 42% at 90% 18%, rgb(214 160 104 / 0.13), transparent 74%)",
  baski: "radial-gradient(60% 60% at 26% 48%, rgb(188 146 104 / 0.2), transparent 72%), radial-gradient(44% 50% at 88% 62%, rgb(74 112 166 / 0.26), transparent 72%)",
  tablo: "radial-gradient(52% 60% at 70% 50%, rgb(166 44 48 / 0.27), transparent 72%), radial-gradient(46% 54% at 12% 40%, rgb(74 112 166 / 0.24), transparent 72%)",
  raf: "radial-gradient(56% 58% at 50% 52%, rgb(96 138 192 / 0.36), transparent 72%)",
  atolye: "radial-gradient(60% 52% at 50% 60%, rgb(70 128 146 / 0.27), transparent 72%), radial-gradient(40% 44% at 92% 20%, rgb(74 112 166 / 0.24), transparent 72%)",
} as const;

type Spot = keyof typeof SPOTS;

/**
 * Ana sayfa stüdyo zemini: baskı tablası ızgarası, bölüme göre renk değiştiren spot ve fareyi izleyen
 * ortam ışığı. Yalnızca hazır gradyanların opaklığı/konumu değişir, blur filtresi kullanılmaz.
 */
export default function StudioBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot>("bust");

  useEffect(() => {
    const scope = rootRef.current?.parentElement;
    if (!scope) return;
    // Ekranın orta çizgisine giren bölüm ışığı belirler
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setSpot((e.target as HTMLElement).dataset.studio as Spot);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    scope.querySelectorAll("[data-studio]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let gx = x;
    let gy = y;
    const step = () => {
      x += (gx - x) * 0.12;
      y += (gy - y) * 0.12;
      glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      raf = Math.abs(gx - x) + Math.abs(gy - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      gx = e.clientX;
      gy = e.clientY;
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(step);
    };
    const onOut = () => {
      glow.style.opacity = "0";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onOut);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onOut);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        {(Object.keys(SPOTS) as Spot[]).map((k) => (
          <div
            key={k}
            className={`absolute inset-0 transition-opacity duration-1000 ${k === spot ? "opacity-100" : "opacity-0"}`}
            style={{ backgroundImage: SPOTS[k] }}
          />
        ))}
        <div className="build-plate absolute inset-0" />
        <div
          ref={glowRef}
          className="absolute left-0 top-0 h-[44rem] w-[44rem] opacity-0 transition-opacity duration-500"
          style={{
            backgroundImage:
              "radial-gradient(closest-side, rgb(127 166 209 / 0.17), rgb(127 166 209 / 0.05) 55%, transparent)",
          }}
        />
      </div>
    </div>
  );
}
