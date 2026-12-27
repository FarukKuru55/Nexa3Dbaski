"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ScanLine } from "lucide-react";
import { animate, motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import {
  buildWhatsAppLink,
  bustFinishes,
  bustImages,
  bustSizes,
  defaultBustMessage,
  formatPrice,
} from "@/data/bust";
import { WIDE_QUERY, useMediaQuery, useReducedMotion } from "@/lib/hooks";

const BustScene = dynamic(() => import("@/app/components/home/BustScene"), { ssr: false });

const minPrice = Math.min(...bustSizes.map((s) => s.price));

/** Büstün çevresindeki teknik etiketler (md ve üstü). */
const HUD = [
  { text: "0.12mm Katman", pos: "left-[45%] top-[17%]" },
  { text: "2 Fotoğraftan 3D", pos: "right-[4%] top-[33%] xl:right-[7%]" },
  {
    text: `${bustSizes.map((s) => s.id).join(" · ")} cm · ${formatPrice(minPrice)}’den`,
    pos: "right-[4%] bottom-[13%] xl:right-[7%]",
  },
];

/** Sahne bu cihazda kendiliğinden açılsın mı? Değilse gerçek baskı fotoğrafı kalır. */
function canAutoplay3d(wide: boolean) {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  // Geniş ekranda hareket azaltma açıkken de sahne gelir; yalnızca kendiliğinden hareket etmez
  if (!wide && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function StudioStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const wide = useMediaQuery(WIDE_QUERY);
  const reduced = useReducedMotion();

  const [mode, setMode] = useState<"3d" | "foto">("3d");
  const [mounted3d, setMounted3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [steel, setSteel] = useState(false);

  // Geniş ekranda model sayfa yüklenince iner. Telefonda ilk dokunuşa/kaydırmaya kadar yalnızca hafif afiş durur.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const isWide = window.matchMedia(WIDE_QUERY).matches;
    const mount = () => {
      window.removeEventListener("scroll", mount);
      window.removeEventListener("touchstart", mount);
      setMounted3d(true);
    };
    const begin = () => {
      timer = setTimeout(() => {
        if (!canAutoplay3d(isWide)) setMode("foto");
        else if (isWide) mount();
        else {
          window.addEventListener("scroll", mount, { passive: true });
          window.addEventListener("touchstart", mount, { passive: true });
        }
      }, 120);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", begin);
      window.removeEventListener("scroll", mount);
      window.removeEventListener("touchstart", mount);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 64px", "end end"],
  });

  // Tarama: geniş ekranda düğmeyle (ve açılışta bir kez), telefonda kaydırmayla ilerler
  const scan = useMotionValue(0);
  const sceneProgress = useTransform(() => {
    const manual = scan.get();
    const scroll = Math.min(1, scrollYProgress.get() / 0.76);
    return wide ? manual : reduced ? 0 : scroll;
  });

  const runScan = useCallback(
    (toSteel: boolean) => {
      setSteel(toSteel);
      if (reduced) scan.set(toSteel ? 1 : 0);
      else animate(scan, toSteel ? 1 : 0, { duration: 5, ease: "linear" });
    },
    [reduced, scan],
  );

  const autoScanned = useRef(false);
  useEffect(() => {
    if (!ready || !wide || reduced || autoScanned.current) return;
    const timer = setTimeout(() => {
      autoScanned.current = true;
      runScan(true);
    }, 1400);
    return () => clearTimeout(timer);
  }, [ready, wide, reduced, runScan]);

  // Dev yazı ve etiketler fareyle farklı derinliklerde kayar
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reduced) return;
    const st = e.currentTarget.style;
    st.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
    st.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
  };

  const flowIntro = useTransform(scrollYProgress, [0.05, 0.22], [1, 0]);
  const introOpacity = useTransform(() => {
    const v = flowIntro.get();
    return wide ? 1 : v;
  });

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => {
    setFailed(true);
    setMode("foto");
  }, []);

  const show3d = mode === "3d" && !failed;
  const photo = bustImages[0];

  const tab = (active: boolean) =>
    `min-h-[44px] whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-colors duration-150 disabled:opacity-40 ${
      active ? "bg-accent text-accent-ink" : "text-foreground/75 hover:text-foreground"
    }`;
  const type =
    "absolute inset-x-0 whitespace-nowrap text-center text-[27.5vw] font-bold leading-[0.8] tracking-[-0.055em] transition-transform duration-500 ease-out md:text-[25.5vw]";

  return (
    <section
      ref={sectionRef}
      data-home-stage
      data-studio="bust"
      aria-label="Kişiye özel 3D portre büst"
      onPointerMove={onPointerMove}
      className="relative grid select-none md:block md:h-[clamp(35rem,calc(100svh-6.3rem),58rem)] md:overflow-hidden md:max-lg:h-[40rem]"
      style={{ touchAction: "pan-y pinch-zoom" }}
    >
      {/* Sahne: dev yazı + tek WebGL tuvali. Çerçevesiz, sayfa zeminiyle bir. */}
      <div
        className="stage-h sticky top-16 col-start-1 row-start-1 self-start overflow-hidden md:absolute md:inset-0 md:h-full"
      >
        <div aria-hidden="true" className="absolute inset-x-0 top-[12%] md:top-[9%]">
          <p
            className={`${type} hidden text-transparent [-webkit-text-stroke:1px_rgba(127,166,209,0.22)] md:block`}
            style={{ transform: "translate(calc(var(--mx, 0) * 26px + 14px), calc(var(--my, 0) * 14px + 16px))" }}
          >
            NEXA3D
          </p>
          <p
            className={`${type} steel-type`}
            style={{ transform: "translate(calc(var(--mx, 0) * -14px), calc(var(--my, 0) * -8px))" }}
          >
            NEXA3D
          </p>
        </div>

        <div
          className={`absolute inset-0 transition-opacity duration-500 ${show3d ? "opacity-100" : "opacity-0"}`}
        >
          {/* 3D sahnenin ilk karesi: model inene kadar aynı kadrajda durur */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/home/bust-studyo.webp"
            alt=""
            fetchPriority="high"
            className={`bust-poster transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
          />
          {mounted3d && !failed && (
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
            >
              <BustScene
                progress={sceneProgress}
                paused={!show3d}
                lite={!wide}
                onReady={handleReady}
                onError={handleError}
              />
            </div>
          )}
        </div>

        <div
          className={`absolute inset-0 transition-opacity duration-500 ${show3d ? "invisible opacity-0" : "opacity-100"}`}
        >
          {!show3d && photo && (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 767px) 178vh, 100vw"
              className="object-cover object-[50%_30%]"
            />
          )}
          <div className="absolute inset-0 bg-[#070B14]/25 md:bg-transparent md:bg-gradient-to-r md:from-background md:via-background/70 md:via-35% md:to-background/10" />
        </div>

        {/* Yazıların oturduğu zemin geçişi */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,transparent,rgba(7,11,20,0.9)_18%,rgba(7,11,20,0.7)_52%,transparent)] md:h-[34%] md:bg-[linear-gradient(to_top,transparent,rgba(7,11,20,0.7)_24%,transparent)]"
        />
      </div>

      {/* İçerik katmanı: telefonda sahnenin üzerinden doğal akışla geçer, geniş ekranda sol sütuna oturur */}
      <div className="relative z-10 col-start-1 row-start-1 self-start md:h-full md:w-full md:self-stretch">
        <motion.div
          style={{ opacity: introOpacity }}
          className="stage-h flex flex-col justify-end px-4 pb-14 md:h-full md:px-8 md:pb-10 lg:pb-14 lg:px-10 xl:pl-[max(2.5rem,calc(50vw-40rem))]"
        >
          <h1 className="max-w-[12ch] text-[clamp(2.35rem,11.4vw,3.4rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-foreground md:text-[clamp(2.75rem,5.6vw,6rem)] md:[text-shadow:0_2px_30px_rgba(7,11,20,0.75)]">
            İki fotoğraftan 3D portre büst.
          </h1>
          <p className="mt-6 hidden max-w-[24ch] text-[17px] leading-relaxed text-foreground/85 md:block lg:max-w-[34ch]">
            Fotoğraftan sıfırdan modellenir, Samsun’daki atölyemizde katman katman basılır.
          </p>
          <div className="mt-5 flex items-center justify-between gap-3 md:mt-8 md:flex-wrap md:justify-start">
            <Link
              href="/ozel-bust"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim sm:px-7"
            >
              Büstünü Tasarla
              <ArrowRight className="h-4 w-4 shrink-0 max-[389px]:hidden" />
            </Link>
            <div
              role="group"
              aria-label="Görünüm seçimi"
              className="inline-flex shrink-0 rounded-lg border border-line bg-background/85 p-0.5"
            >
              <button
                type="button"
                onClick={() => setMode("foto")}
                aria-pressed={!show3d}
                className={tab(!show3d)}
              >
                Gerçek Baskı
              </button>
              <button
                type="button"
                onClick={() => {
                  setMounted3d(true);
                  setMode("3d");
                }}
                disabled={failed}
                aria-pressed={show3d}
                aria-label="3D görünüm"
                className={tab(show3d)}
              >
                3D
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => runScan(!steel)}
            disabled={!ready || !show3d}
            className="mt-5 hidden min-h-[44px] items-center gap-2.5 self-start text-[15px] font-medium text-foreground/85 transition-colors duration-150 hover:text-steel disabled:opacity-40 md:inline-flex"
          >
            <ScanLine className="h-5 w-5 text-steel" />
            {steel ? "Tara: seramiğe döndür" : "Tara: çeliğe dönüştür"}
          </button>
        </motion.div>

        {/* Cam teknik etiketler */}
        <ul className={`pointer-events-none absolute inset-0 hidden ${show3d ? "md:block" : ""}`}>
          {HUD.map((h, i) => (
            <li
              key={h.text}
              className={`absolute whitespace-nowrap rounded-lg border border-line bg-[#0E1524]/55 px-3.5 py-2 text-[13px] font-medium tabular-nums text-foreground shadow-[inset_0_1px_0_rgba(232,238,247,0.16),0_12px_30px_-14px_rgba(0,0,0,0.8)] backdrop-blur-md transition-transform duration-500 ease-out ${h.pos}`}
              style={{
                transform: `translate(calc(var(--mx, 0) * ${12 + i * 6}px), calc(var(--my, 0) * ${8 + i * 4}px))`,
              }}
            >
              {h.text}
            </li>
          ))}
        </ul>

        {/* Telefonda dönüşümün görüldüğü boşluk */}
        <div aria-hidden="true" className="h-[52svh] motion-reduce:h-0 md:hidden" />

        {/* Telefon fiyat bloğu (geniş ekranda BustShowcase) */}
        <div className="bg-[linear-gradient(to_bottom,transparent,rgba(7,11,20,0.94)_22%,rgba(7,11,20,0.9)_78%,transparent)] px-4 pb-4 pt-24 md:hidden">
          <h2 className="text-[2rem] font-semibold leading-none tracking-[-0.04em]">
            <span className="tabular-nums">{formatPrice(minPrice)}</span>’den başlar
          </h2>
          <ul className="mt-5 border-t border-line tabular-nums">
            {bustSizes.map((s) => (
              <li
                key={s.id}
                className="flex items-baseline justify-between gap-3 border-b border-border py-3"
              >
                <span className="text-xl font-medium tracking-[-0.02em]">
                  {s.height}
                  {s.popular && (
                    <span className="ml-2 text-xs font-normal tracking-normal text-steel">
                      Önerilen
                    </span>
                  )}
                </span>
                <span className="text-[17px] text-foreground/85">{formatPrice(s.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-2.5 text-[13px] text-muted">
            <span className="flex -space-x-1">
              {bustFinishes.map((f) => (
                <span
                  key={f.id}
                  className="h-5 w-5 rounded-full border-2 border-background"
                  style={{ backgroundColor: f.hex }}
                />
              ))}
            </span>
            <span>Baskı renkleri: {bustFinishes.map((f) => f.name).join(", ")}</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <Link
              href="/ozel-bust"
              className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-lg bg-accent px-3 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
            >
              Büstünü Tasarla
            </Link>
            <a
              href={buildWhatsAppLink(defaultBustMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-lg border border-line px-3 text-[15px] font-medium text-foreground transition-colors duration-150 hover:border-steel hover:text-steel"
            >
              Fotoğraf Gönder
            </a>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Çiftli, evcil hayvan ve isme özel kaide tasarımları fotoğrafa göre fiyatlanır.{" "}
            <Link
              href="/ozel-bust#tasarla"
              className="text-foreground underline decoration-steel/70 underline-offset-4 hover:text-steel"
            >
              Bilgi al
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
