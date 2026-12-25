"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { HUEFORGE_EXAMPLE_IMAGE } from "@/data/hueforge";

const FILAMENT_LAYERS = [
  { id: "01", name: "Taban", color: "#0B0F19", restY: 12, openY: 28, restZ: -12, openZ: -38 },
  { id: "02", name: "Gölge", color: "#6B1115", restY: 8, openY: 16, restZ: -8, openZ: -20 },
  { id: "03", name: "Ana Ton", color: "#C92A2A", restY: 4, openY: 4, restZ: -4, openZ: -2 },
  { id: "04", name: "Işık", color: "#E8EEF7", restY: 0, openY: -8, restZ: 0, openZ: 16 },
] as const;

const SPRING = { type: "spring" as const, stiffness: 220, damping: 22, mass: 0.9 };

export default function HueForgeLayerStack({
  hasSampleImage = false,
}: {
  hasSampleImage?: boolean;
}) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const expanded = !reduced && (hovered || tapped);
  const showPhoto = hasSampleImage && !imgFailed;

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => setTapped((v) => !v)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-pressed={tapped}
        aria-label="4 katmanlı 3D kabartma tablo yapısını incele"
        className="group relative flex h-[196px] w-[196px] cursor-pointer items-center justify-center rounded-xl border border-border bg-stage/90 focus-visible:outline-steel sm:h-[212px] sm:w-[212px]"
        style={{ perspective: "900px" }}
      >
        {/* Köşe teknik referans noktaları */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
        >
          4 Katman
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-2 text-[10px] tabular-nums text-steel"
        >
          {expanded ? "Ayrık" : "24×24"}
        </span>

        {/* 3D Katman Yığını */}
        <motion.div
          className="relative h-[112px] w-[112px] sm:h-[124px] sm:w-[124px]"
          style={{ transformStyle: "preserve-3d" }}
          initial={reduced ? false : { rotateX: 16, rotateY: -14, rotateZ: 2 }}
          whileInView={reduced ? undefined : { rotateX: 18, rotateY: -15, rotateZ: 2 }}
          viewport={{ once: true, amount: 0.5 }}
          animate={
            reduced
              ? { rotateX: 0, rotateY: 0, rotateZ: 0 }
              : expanded
                ? { rotateX: 36, rotateY: -24, rotateZ: 5 }
                : { rotateX: 16, rotateY: -14, rotateZ: 2 }
          }
          transition={SPRING}
        >
          {/* 4 Filament Plakası (koyudan açığa) */}
          {FILAMENT_LAYERS.map((layer) => (
            <motion.div
              key={layer.id}
              aria-hidden="true"
              className="absolute inset-0 rounded-[4px] border border-white/15 shadow-[0_10px_22px_-10px_rgba(0,0,0,0.75)]"
              style={{
                backgroundColor: layer.color,
                transformStyle: "preserve-3d",
              }}
              animate={{
                y: expanded ? layer.openY : layer.restY,
                z: expanded ? layer.openZ : layer.restZ,
              }}
              transition={SPRING}
            >
              <span
                className={`absolute bottom-1 right-1.5 text-[8px] font-semibold tabular-nums transition-opacity duration-200 ${
                  expanded ? "opacity-90" : "opacity-0"
                } ${layer.id === "04" ? "text-[#070B14]" : "text-white/85"}`}
              >
                L{layer.id}
              </span>
            </motion.div>
          ))}

          {/* En Üst: Gerçek 3D Kabartma Baskı Yüzeyi */}
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-[4px] border border-line bg-[#0B0F19] p-[5%] shadow-[0_20px_34px_-14px_rgba(0,0,0,0.9)]"
            style={{ transformStyle: "preserve-3d" }}
            animate={{
              y: expanded ? -24 : -5,
              z: expanded ? 38 : 6,
            }}
            transition={SPRING}
          >
            {showPhoto ? (
              <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                <Image
                  src={HUEFORGE_EXAMPLE_IMAGE}
                  alt="4 renkli 3D kabartma tablo baskı örneği"
                  fill
                  sizes="128px"
                  onError={() => setImgFailed(true)}
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-[2px] border border-border bg-secondary text-center">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-steel">
                  HueForge
                </span>
                <span className="mt-1 text-xs font-semibold tabular-nums text-foreground">
                  4 Renk
                </span>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Alt ipucu */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 inset-x-0 text-center text-[10px] text-muted"
        >
          <span className="hidden sm:inline">Katmanları görmek için üzerine gelin</span>
          <span className="sm:hidden">Katmanları ayırmak için dokunun</span>
        </span>
      </button>
    </div>
  );
}
