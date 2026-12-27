"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { animate, motion, type AnimationPlaybackControls, useMotionValue, useScroll, useTransform } from "framer-motion";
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
  { text: "2 Fotoğraftan 3D", pos: "right-12 top-[4%] lg:right-16 lg:top-[30%] xl:right-[max(5rem,calc(50vw-42rem))]" },
  {
    text: `${bustSizes.map((s) => s.id).join(" · ")} cm · ${formatPrice(minPrice)}’den`,
    pos: "right-12 bottom-[13%] lg:right-16 xl:right-[max(5rem,calc(50vw-42rem))]",
  },
];

/** Taramanın durduğu an: gövde basılmış, baş henüz dilimleyici kafesinde. */
const SCAN_HOLD = 0.63;
/** Taramanın baştan sona süresi (sn). */
const SCAN_SECONDS = 5;

const VIEWS = [
  { id: "tarama", label: "Katmanlı Tarama" },
  { id: "pla", label: "Mat PLA Baskı" },
] as const;

type View = (typeof VIEWS)[number]["id"];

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
  const [view, setView] = useState<View>("pla");
  const [finish, setFinish] = useState(bustFinishes[0]);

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

  const running = useRef<AnimationPlaybackControls | null>(null);
  const runScan = useCallback(
    (to: number) => {
      running.current?.stop();
      if (reduced) {
        scan.set(to);
        return;
      }
      // Bitmiş baskı (1) ile başlangıç (0) aynı karedir; yeni tarama baştan başlar
      if (scan.get() >= to) scan.set(0);
      running.current = animate(scan, to, {
        duration: (to - scan.get()) * SCAN_SECONDS,
        ease: "linear",
      });
    },
    [reduced, scan],
  );
  useEffect(() => () => running.current?.stop(), []);

  const autoScanned = useRef(false);
  const selectView = (next: View) => {
    autoScanned.current = true;
    if (next === view) return;
    setView(next);
    runScan(next === "tarama" ? SCAN_HOLD : 1);
  };

  // Açılışta bir kez: büst taranır ve mat PLA olarak yeniden basılır
  useEffect(() => {
    if (!ready || !wide || reduced || autoScanned.current) return;
    const timer = setTimeout(() => {
      if (autoScanned.current) return;
      autoScanned.current = true;
      runScan(1);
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
                color={finish.hex}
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
          {/* Baskı süreci ve filament rengi (telefonda tarama kaydırmayla ilerler) */}
          <div
            className={`mt-4 hidden flex-wrap items-center gap-x-5 gap-y-1 self-start transition-opacity duration-300 md:flex ${
              ready && show3d ? "" : "pointer-events-none opacity-40"
            }`}
          >
            <div role="group" aria-label="Baskı süreci" className="flex gap-5">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => selectView(v.id)}
                  disabled={!ready || !show3d}
                  aria-pressed={view === v.id}
                  className={`min-h-[44px] whitespace-nowrap text-[15px] font-medium underline decoration-2 underline-offset-8 transition-colors duration-150 ${
                    view === v.id
                      ? "text-foreground decoration-steel"
                      : "text-foreground/65 decoration-transparent hover:text-foreground"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Filament rengi" className="-ml-2 flex items-center">
              {bustFinishes.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFinish(f)}
                  disabled={!ready || !show3d}
                  aria-pressed={finish.id === f.id}
                  aria-label={f.name}
                  title={f.name}
                  className="group grid h-11 w-10 place-items-center"
                >
                  <span
                    className={`h-6 w-6 rounded-full outline-2 outline-offset-2 transition-[outline-color] duration-150 ${
                      finish.id === f.id ? "outline-steel" : "outline-transparent group-hover:outline-line"
                    }`}
                    style={{ backgroundColor: f.hex }}
                  />
                </button>
              ))}
              <span className="ml-2 whitespace-nowrap text-[13px] text-foreground/75">{finish.name}</span>
            </div>
          </div>
        </motion.div>

        {/* Cam teknik etiketler */}
        <ul className={`pointer-events-none absolute inset-0 hidden ${show3d ? "md:block" : ""}`}>
          {HUD.map((h, i) => (
            <li
              key={h.text}
              className={`absolute whitespace-nowrap rounded-lg border border-line bg-[#0E1524]/55 px-3.5 py-2 text-[13px] font-medium tabular-nums text-foreground shadow-[inset_0_1px_0_rgba(232,238,247,0.16),0_12px_30px_-14px_rgba(0,0,0,0.8)] backdrop-blur-md transition-transform duration-500 ease-out ${h.pos}`}
              style={{
                transform: `translate(calc(var(--mx, 0) * ${8 + i * 4}px), calc(var(--my, 0) * ${6 + i * 3}px))`,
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
