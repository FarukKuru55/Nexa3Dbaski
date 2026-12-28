"use client";

import { useEffect, useRef, useState } from "react";
import { SPOTS, type Spot } from "@/lib/studio";

/**
 * Ana sayfa stüdyo zemini: baskı tablası ızgarası, bölüme (`data-studio`) göre renk değiştiren spot ve fareyi izleyen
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
              "radial-gradient(closest-side, rgb(216 198 174 / 0.17), rgb(216 198 174 / 0.05) 55%, transparent)",
          }}
        />
      </div>
    </div>
  );
}
