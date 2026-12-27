"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { formatPrice } from "@/data/bust";
import { hueforgeFrames, hueforgeSizes } from "@/data/hueforge";
import { WIDE_QUERY, useMediaQuery, useReducedMotion } from "@/lib/hooks";

/** Örnek tablonun renk ayrımı: üst üste binince baskının kendisini oluşturur. */
const LAYERS = [
  { num: "01", name: "Taban", filament: "Siyah", color: "#0B0F19" },
  { num: "02", name: "Gölge", filament: "Koyu gri", color: "#5A6373", src: "/images/home/katman-2-gri.webp" },
  { num: "03", name: "Ana ton", filament: "Kırmızı", color: "#D8302F", src: "/images/home/katman-3.webp" },
  { num: "04", name: "Işık", filament: "Beyaz", color: "#E8EEF7", src: "/images/home/katman-4.webp" },
] as const;

const SPRING = { stiffness: 190, damping: 32, mass: 0.5 };

function Layer({
  index,
  open,
  upright,
}: {
  index: number;
  open: MotionValue<number>;
  /** Yığının dönüşünü geri alır; yan etiketler hep ekrana dik durur. */
  upright: MotionValue<string>;
}) {
  const layer = LAYERS[index];
  const transform = useTransform(
    open,
    (o) => `translateZ(calc(var(--s) * ${((index - 1.5) * (0.012 + 0.26 * o)).toFixed(4)}))`,
  );
  const detail = useTransform(open, [0.35, 0.8], [0, 1]);

  return (
    <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform }}>
      <div
        className="absolute inset-0"
        style={index === 0 ? { backgroundColor: layer.color } : undefined}
      >
        {"src" in layer && (
          <Image
            src={layer.src}
            alt=""
            fill
            sizes="(max-width: 767px) 80vw, 45vw"
            draggable={false}
          />
        )}
      </div>
      {/* Kalkan katmanın kenarı kendi filament rengiyle parlar */}
      <motion.div
        className="absolute inset-0 border border-[#7FA6D1]/60 md:border-[#9fc3ec]/80"
        style={{
          boxShadow: `inset 0 0 calc(var(--s) * 0.1) ${layer.color}66, 0 0 calc(var(--s) * 0.07) rgb(127 166 209 / 0.28)`,
          ...(index === 0 ? {} : { opacity: detail }),
        }}
      />
      <motion.p
        className="absolute left-0 top-full mt-[3%] flex items-center gap-[0.5em] whitespace-nowrap text-[calc(var(--s)*0.056)] font-medium leading-none text-foreground md:hidden"
        style={{ opacity: detail }}
      >
        <span className="tabular-nums text-steel">{layer.num}</span>
        {layer.name}
      </motion.p>
      {/* Geniş ekran: köşeden çıkan ince çizgili etiket */}
      <motion.div
        className="absolute left-full top-full hidden h-0 w-0 origin-top-left md:block"
        style={{ transform: upright, opacity: detail }}
      >
        <div className="absolute left-0 top-0 flex -translate-y-1/2 items-center whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#cfe3fb] shadow-[0_0_10px_2px_rgba(127,166,209,0.9)]" />
          <span className="h-px w-7 bg-gradient-to-r from-[#cfe3fb] to-steel/50 lg:w-12" />
          <span className="flex items-center gap-2.5 pl-2.5 text-[15px] leading-none">
            <span
              className="h-3.5 w-3.5 rounded-sm border border-foreground/50"
              style={{ backgroundColor: layer.color }}
            />
            <span className="flex flex-col gap-1.5">
              <span className="font-medium">
                <span className="mr-1.5 tabular-nums text-steel">{layer.num}</span>
                {layer.name}
              </span>
              <span className="text-[13px] text-foreground/65">{layer.filament}</span>
            </span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ReliefStage() {
  const stackRef = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery(WIDE_QUERY);
  const reduced = useReducedMotion();

  // Telefonda yığın ekrandan geçerken açılıp kapanır; geniş ekranda kadraja oturunca açık kalır
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start end", "end start"] });
  const flowOpen = useTransform(scrollYProgress, [0.24, 0.48, 0.58, 0.82], [0, 1, 1, 0]);
  const wideOpen = useTransform(scrollYProgress, [0.16, 0.42, 0.72, 1], [0, 1, 1, 0.5]);
  const raw = useTransform(() => {
    const a = wideOpen.get();
    const b = flowOpen.get();
    return wide ? (reduced ? 1 : a) : reduced ? 0.75 : b;
  });
  const open = useSpring(raw, SPRING);

  // Fare sahneyi iki eksende çevirir
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tx = useSpring(mx, SPRING);
  const ty = useSpring(my, SPRING);
  const pose = useTransform(() => {
    const o = open.get();
    const x = tx.get();
    const y = ty.get();
    const p = scrollYProgress.get();
    const drift = wide && !reduced ? (p - 0.5) * 26 : 0;
    return { o, rx: 8 + 48 * o - y * 9, rz: -3 - 35 * o + x * 14 + drift };
  });
  const stack = useTransform(
    pose,
    ({ o, rx, rz }) =>
      `scale(${(1.32 - 0.32 * o).toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
  );
  const upright = useTransform(
    pose,
    ({ rx, rz }) => `rotateZ(${(-rz).toFixed(2)}deg) rotateX(${(-rx).toFixed(2)}deg)`,
  );

  const popular = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];
  const frame = hueforgeFrames.find((f) => f.price > 0);

  return (
    <section
      data-studio="tablo"
      aria-label="4 renkli 3D kabartma tablo"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduced) return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative overflow-hidden"
    >
      <div className="relative mx-auto flex flex-col px-4 py-12 md:grid md:min-h-[32rem] lg:min-h-[min(calc(100svh-4rem),42rem)] md:max-w-[84rem] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-6 md:px-8 md:py-10 lg:px-10">
        <h2 className="relative z-10 max-w-[11ch] text-[clamp(2.35rem,11.4vw,3.4rem)] font-semibold leading-[0.94] tracking-[-0.045em] md:col-start-1 md:row-start-2 md:text-[clamp(2.75rem,5vw,5.25rem)]">
          Dört renk üst üste, tek tablo.
        </h2>

        {/* Patlayan katman yığını */}
        <div
          ref={stackRef}
          role="img"
          aria-label="Örnek 3D kabartma tablonun dört filament katmanı: siyah taban, koyu gri gölge, kırmızı ana ton ve beyaz ışık"
          className="pointer-events-none relative flex h-[128vw] items-center justify-center [--s:min(56vw,340px)] md:col-start-2 md:row-span-4 md:row-start-1 md:h-auto md:pr-[24%] md:[--s:min(48svh,27vw,25rem)] md:max-lg:pr-[36%] md:max-lg:[--s:23vw]"
          style={{ perspective: "calc(var(--s) * 3.6)" }}
        >
          <motion.div
            className="relative h-[var(--s)] w-[var(--s)] [transform-style:preserve-3d]"
            style={{ transform: stack }}
          >
            {LAYERS.map((l, i) => (
              <Layer key={l.num} index={i} open={open} upright={upright} />
            ))}
          </motion.div>
        </div>

        <div className="relative z-10 flex flex-col md:col-start-1 md:row-start-3 md:mt-6 md:max-w-[27rem]">
          <div className="md:order-2 md:mt-6 md:rounded-xl md:border md:border-line md:bg-secondary/75 md:p-5 md:shadow-[inset_0_1px_0_rgba(232,238,247,0.12)]">
            <p className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums md:text-[2.75rem]">
              {formatPrice(popular.price)}
            </p>
            <p className="mt-2 text-[15px] tabular-nums text-foreground/80">
              {popular.label}
              {frame && ` · mat siyah çerçeve +${formatPrice(frame.price)}`}
            </p>
          </div>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted md:order-1 md:mt-0 md:text-base md:text-foreground/80">
            Fotoğrafınızı ya da sevdiğiniz karakteri dört filament rengine ayırıp kabartma olarak
            basıyoruz. Önizlemesini hemen sitede deneyebilirsiniz.
          </p>
          <Link
            href="/ozel-tablo"
            className="mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-7 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim sm:w-auto sm:self-start md:order-3 md:mt-5"
          >
            Tablonu Dene
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
