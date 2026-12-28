"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  MessageCircle,
  Rotate3d,
  ScanFace,
  Truck,
} from "lucide-react";
import { useMediaQuery } from "@/lib/hooks";
import StepRail from "@/app/components/StepRail";
import { InstagramIcon } from "@/app/components/SocialIcons";
import {
  bustFinishes,
  bustSizes,
  buildWhatsAppLink,
  formatPrice,
  INSTAGRAM_URL,
} from "@/data/bust";

const BustViewer = dynamic(() => import("@/app/components/BustViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted">
      3D önizleme yükleniyor
    </div>
  ),
});

const kinds = [
  { id: "tekli", label: "Bir kişi", order: "Tekli portre", hint: "Eşiniz, anneniz, babanız ya da siz" },
  { id: "cift", label: "Bir çift", order: "Çiftli tasarım", hint: "İki kişi aynı tasarımda" },
  { id: "evcil", label: "Evcil dostunuz", order: "Evcil hayvan", hint: "Kediniz, köpeğiniz, kuşunuz" },
  { id: "konsept", label: "Başka bir fikir", order: "Konsept model", hint: "Aklınızdaki farklı tasarım" },
];

const giftDays = ["Doğum günü", "Yıldönümü", "Mezuniyet", "Emeklilik", "Sadece içimden geldi"];

const stepNames = ["Kimin için?", "Boy ve renk", "Gönderim"];

const assurances = [
  { icon: ScanFace, text: "Baskıdan önce 3D model onayınıza sunulur" },
  { icon: Truck, text: "Onaydan sonra 3–5 iş gününde (yoğun dönemde 5–7) ücretsiz kargoda" },
  { icon: MessageCircle, text: "Ödeme, ön değerlendirmeden sonra netleşir" },
];

/** Renksiz kare: seçilen filament rengi üstüne çarpılır. */
const POSTER = "/images/home/bust-notr.webp";

/**
 * Hafif önizleme: ana sayfadaki büst karesi üç boyda, seçilen boy filament renginde.
 * Telefonda kullanıcı 3D’yi açana kadar, WebGL yoksa her yerde bu görünür; model dosyası inmez.
 */
function PosterPreview({ sizeId, color, text }: { sizeId: string; color: string; text: string }) {
  return (
    <div className="absolute inset-0 flex items-end justify-center gap-[3%] px-3 pb-4">
      {bustSizes.map((s) => {
        const active = s.id === sizeId;
        return (
          <div key={s.id} className="flex h-full flex-col items-center justify-end">
            <div
              className="relative aspect-square"
              style={{ height: `${(Number(s.id) / 25) * 74}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={POSTER} alt="" className="h-full w-full" />
              <span
                aria-hidden="true"
                className="absolute inset-0 mix-blend-multiply transition-colors duration-200"
                style={{
                  backgroundColor: active ? color : "#b79a80",
                  WebkitMask: `url(${POSTER}) center / 100% 100%`,
                  mask: `url(${POSTER}) center / 100% 100%`,
                }}
              />
            </div>
            <span
              className={`mt-1 flex h-6 max-w-[7rem] items-center rounded-md border px-2 text-xs tabular-nums ${
                active
                  ? "border-sand/70 bg-card font-medium text-foreground"
                  : "border-transparent text-foreground/60"
              }`}
            >
              <span className="truncate">{active && text.trim() ? text.trim() : s.height}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Ana sayfadaki boy kartlarından gelen seçim (`/ozel-bust?boy=25`). Geçersiz değer yok sayılır. */
const noSubscribe = () => () => {};
const sizeFromUrl = () => {
  const boy = new URLSearchParams(window.location.search).get("boy");
  return bustSizes.some((s) => s.id === boy) ? boy : null;
};

export default function BustDesigner() {
  const [step, setStep] = useState(0);
  const urlSize = useSyncExternalStore(noSubscribe, sizeFromUrl, () => null);
  const [pickedSize, setSizeId] = useState<string | null>(null);
  const sizeId = pickedSize ?? urlSize ?? "20";
  const [kind, setKind] = useState("tekli");
  const [finishId, setFinishId] = useState(bustFinishes[0].id);
  const [withBase, setWithBase] = useState(false);
  const [baseInput, setBaseText] = useState("");
  const baseText = withBase ? baseInput : "";
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [giftDay, setGiftDay] = useState("");
  const [noGl, setNoGl] = useState(false);
  const [mobile3d, setMobile3d] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);
  const onGlError = useCallback(() => setNoGl(true), []);

  // 3D önizleme yalnızca gerçekten görünen yerde kurulur; mobilde kullanıcı açana kadar model inmez
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // Mobil alt çubuk, tasarlayıcıya gelinmeden görünmez (ilk ekranda ikinci bir CTA oluşmaz)
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    const el = topRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setBarVisible(e.isIntersecting || e.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function goToStep(next: number) {
    setStep(next);
    // Yeni adım çizildikten sonra adım göstergesini ekranın üstüne getir
    requestAnimationFrame(() => {
      const top = topRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) topRef.current?.scrollIntoView({ block: "start" });
    });
  }

  const size = bustSizes.find((s) => s.id === sizeId) ?? bustSizes[1];
  const kindInfo = kinds.find((k) => k.id === kind) ?? kinds[0];
  const finish = bustFinishes.find((f) => f.id === finishId) ?? bustFinishes[0];
  const priced = kind === "tekli";

  function buildMessage() {
    return [
      "Merhaba, kişiye özel 3D büst yaptırmak istiyorum.",
      "",
      name.trim() ? `Ad Soyad: ${name.trim()}` : null,
      `Tür: ${kindInfo.order}`,
      giftDay ? `Vesile: ${giftDay}` : null,
      `Boyut: ${size.height} (${size.name})${priced ? ` - ${formatPrice(size.price)}` : ""}`,
      `Renk tercihi: ${finish.name}`,
      `Kaide: ${withBase ? "Kaideli" : "Kaidesiz"}`,
      baseText.trim() ? `Kaide yazısı: ${baseText.trim()}` : null,
      note.trim() ? `Notum: ${note.trim()}` : null,
      "",
      "Tam önden ve yandan (profil) fotoğraflarımı bu mesajın devamında gönderiyorum.",
    ]
      .filter((line): line is string => line !== null)
      .join("\n");
  }

  function handleSend() {
    window.open(buildWhatsAppLink(buildMessage()), "_blank", "noopener,noreferrer");
  }

  const viewer = (
    <BustViewer sizeId={sizeId} text={baseText} plinth={withBase} color={finish.hex} onError={onGlError} />
  );
  const poster = <PosterPreview sizeId={sizeId} color={finish.hex} text={baseText} />;

  const priceRow = (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <p className="text-[13px] text-foreground/65">Tahmini tutar</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[15px] tabular-nums text-foreground">
          {kindInfo.order} · {size.height}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3.5 w-3.5 rounded-full border border-line"
              style={{ backgroundColor: finish.hex }}
            />
            {finish.name}
          </span>
        </p>
      </div>
      <p
        aria-live="polite"
        className={
          priced
            ? "text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums"
            : "text-lg font-semibold tracking-[-0.02em]"
        }
      >
        {priced ? formatPrice(size.price) : "Fotoğrafa göre fiyatlanır"}
      </p>
    </div>
  );

  const trustList = (
    <ul className="grid gap-2 text-sm text-foreground/80">
      {assurances.map((a) => (
        <li key={a.text} className="flex items-center gap-2.5">
          <a.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-sand" />
          {a.text}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div
        ref={topRef}
        className="grid scroll-mt-20 grid-cols-1 gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-6"
      >
        {/* Sol: 3 Adımlı Seçim Akışı */}
        <div className="glass p-3 sm:p-6">
          <h2 className="sr-only">Büstünüzü tasarlayın</h2>
          <StepRail
            label="Tasarım adımları"
            current={step}
            onSelect={goToStep}
            steps={stepNames.map((label, i) => ({ label, done: i < step }))}
          />

          {/* Telefon ve tablet önizlemesi: seçimlerin hemen üstünde, 3D yalnızca istenince iner */}
          <div className="well tema-kil studio-stage relative mt-3 h-[178px] overflow-hidden sm:h-[260px] lg:hidden">
            {mobile3d && !noGl && !isDesktop ? viewer : poster}
            {!noGl && (
              <button
                type="button"
                onClick={() => setMobile3d((v) => !v)}
                className="btn btn-secondary absolute left-2 top-2 min-h-[44px] gap-1.5 bg-background/75 px-3 text-[13px]"
              >
                <Rotate3d className="h-4 w-4 text-sand" />
                {mobile3d ? "Kapat" : "3D çevir"}
              </button>
            )}
          </div>

          <div className="px-1 pt-5 sm:px-0 sm:pt-6">
            {/* Adım 1: Kimin için */}
            {step === 0 && (
              <div className="flex flex-col gap-7">
                <fieldset>
                  <legend className="text-[1.35rem] font-semibold tracking-[-0.03em] text-foreground sm:text-[1.7rem]">
                    Kimin için?
                  </legend>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">
                    Tek kişilik büstün fiyatı sabittir. Diğerlerini gönderdiğiniz fotoğrafa göre
                    birlikte netleştiririz.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5" role="radiogroup">
                    {kinds.map((k) => {
                      const selected = k.id === kind;
                      return (
                        <button
                          key={k.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setKind(k.id)}
                          className="choice min-h-[72px] px-3.5 py-3 sm:px-4"
                        >
                          <span className="block text-[15px] font-medium text-foreground">
                            {k.label}
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-foreground/65">
                            {k.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-lg font-semibold tracking-[-0.025em] text-foreground">
                    Özel bir gün mü? <span className="font-normal text-foreground/65">(isteğe bağlı)</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {giftDays.map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={giftDay === g}
                        onClick={() => setGiftDay(giftDay === g ? "" : g)}
                        className="choice px-3.5 text-sm font-medium"
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {/* Adım 2: Boy, renk ve kaide */}
            {step === 1 && (
              <div className="flex flex-col gap-7">
                <fieldset>
                  <legend className="text-[1.35rem] font-semibold tracking-[-0.03em] text-foreground sm:text-[1.7rem]">
                    Hangi boyutta olsun?
                  </legend>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">
                    Yüz detaylarının en net çıktığı ölçü 20 cm olduğu için çoğu siparişte orta boy
                    tercih ediliyor.
                  </p>

                  <div className="mt-4 flex flex-col gap-2.5" role="radiogroup">
                    {bustSizes.map((s) => {
                      const selected = s.id === sizeId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setSizeId(s.id)}
                          className="choice flex min-h-[72px] items-center gap-3.5 px-3.5 py-3 sm:px-5 sm:py-4"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected ? "border-accent bg-accent text-accent-ink" : "border-line"
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="text-lg font-medium tabular-nums text-foreground sm:text-xl">
                                {s.height}
                              </span>
                              <span className="text-sm text-foreground/65">{s.name}</span>
                              {s.popular && (
                                <span className="text-xs font-medium text-sand">Önerilen</span>
                              )}
                            </span>
                            <span className="mt-0.5 block text-[13px] leading-snug text-foreground/65 sm:text-sm">
                              {s.note}
                            </span>
                          </span>
                          <span className="shrink-0 text-lg font-semibold tabular-nums text-foreground sm:text-xl">
                            {formatPrice(s.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-lg font-semibold tracking-[-0.025em] text-foreground">
                    Filament rengi
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup">
                    {bustFinishes.map((f) => {
                      const selected = f.id === finishId;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setFinishId(f.id)}
                          className="choice flex min-h-[48px] items-center gap-2.5 px-3 text-[13px] font-medium"
                        >
                          <span
                            className="h-5 w-5 shrink-0 rounded-full border border-line shadow-[inset_0_-3px_5px_rgb(var(--shade)/0.3)]"
                            style={{ backgroundColor: f.hex }}
                          />
                          <span className="leading-tight">{f.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-lg font-semibold tracking-[-0.025em] text-foreground">
                    Kaide
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5" role="radiogroup">
                    {[
                      { on: false, label: "Kaidesiz" },
                      { on: true, label: "Kaideli" },
                    ].map((o) => (
                      <button
                        key={o.label}
                        type="button"
                        role="radio"
                        aria-checked={withBase === o.on}
                        onClick={() => setWithBase(o.on)}
                        className="choice min-h-[48px] px-3 text-left text-[13px] font-medium"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  {withBase && (
                    <div className="mt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <label htmlFor="base-text" className="text-sm font-medium text-foreground/85">
                          Kaide yazısı (isteğe bağlı)
                        </label>
                        <span className="text-xs tabular-nums text-foreground/60">
                          {baseText.length}/24
                        </span>
                      </div>
                      <input
                        id="base-text"
                        value={baseText}
                        onChange={(e) => setBaseText(e.target.value)}
                        maxLength={24}
                        placeholder="Örn: isim · 2026"
                        className="field mt-2"
                      />
                    </div>
                  )}
                </fieldset>
              </div>
            )}

            {/* Adım 3: İletişim & Gönderim */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="text-[1.35rem] font-semibold tracking-[-0.03em] text-foreground sm:text-[1.7rem]">
                    Seçimlerinizi WhatsApp’tan gönderin
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">
                    Seçimleriniz hazır WhatsApp mesajına dönüşür; fotoğraflarınızı aynı sohbetten
                    kolayca eklersiniz.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="b-name"
                    className="mb-2 block text-sm font-medium text-foreground/85"
                  >
                    Adınız soyadınız (isteğe bağlı)
                  </label>
                  <input
                    id="b-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Adınız soyadınız"
                    className="field"
                  />
                </div>

                <div>
                  <label
                    htmlFor="b-note"
                    className="mb-2 block text-sm font-medium text-foreground/85"
                  >
                    Eklemek istedikleriniz (isteğe bağlı)
                  </label>
                  <textarea
                    id="b-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder="Hediye tarihi, özel bir detay veya konsept notu..."
                    className="field min-h-[96px] resize-none"
                  />
                </div>

                <div className="well flex items-start gap-3 p-4 text-sm leading-relaxed text-foreground/70">
                  <Camera className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                  <p>
                    Fotoğrafları bu sayfaya yüklemiyoruz. İyi ışık alan{" "}
                    <span className="text-foreground">1 adet tam önden</span> ve{" "}
                    <span className="text-foreground">1 adet yandan (profil)</span> fotoğrafınızı
                    WhatsApp sohbetinde iletmeniz yeterli.
                  </p>
                </div>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm text-foreground/75 underline decoration-sand/70 underline-offset-4 transition-colors duration-150 hover:text-foreground"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Alternatif olarak Instagram’dan DM gönderin
                </a>
              </div>
            )}

            {/* Masaüstü Adım Butonları */}
            <div className="mt-6 hidden items-center gap-3 lg:flex">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="btn btn-secondary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Geri
                </button>
              )}
              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="btn btn-primary px-7"
                >
                  Devam edin
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" onClick={handleSend} className="btn btn-primary px-7">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp’tan gönder
                </button>
              )}
            </div>

            {/* Telefonda fiyat ve güven bilgisi seçimlerin hemen altında */}
            <div className="well mt-6 grid gap-4 p-4 lg:hidden">
              {priceRow}
              <div className="border-t border-border pt-3.5">{trustList}</div>
            </div>
          </div>
        </div>

        {/* Sağ: Masaüstü Sabit (Sticky) Canlı Önizleme ve Özet */}
        <aside
          className="hidden lg:sticky lg:top-[5.5rem] lg:block lg:self-start"
          aria-label="Canlı sipariş önizlemesi"
        >
          <div className="glass overflow-hidden">
            <div className="tema-kil studio-stage relative h-[clamp(17rem,42svh,23rem)] border-b border-line">
              {noGl ? poster : isDesktop && viewer}
              <p className="pointer-events-none absolute left-5 top-4 text-[15px] font-medium">
                Canlı önizleme
              </p>
              {baseText.trim() && (
                <p className="pointer-events-none absolute right-5 top-4 max-w-[55%] truncate text-sm text-foreground/75">
                  Kaide: {baseText.trim()}
                </p>
              )}
            </div>
            <div className="p-5 xl:p-6">
              {priceRow}
              <div className="mt-4 border-t border-border pt-4">{trustList}</div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobil Alt Sabit Aksiyon Çubuğu */}
      <div
        data-mobile-bar="lg"
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-line bg-[image:var(--bar-bg)] px-4 pt-3 shadow-[inset_0_1px_0_rgb(var(--edge)/0.1),0_-18px_34px_-18px_rgb(var(--shade)/0.6)] pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,visibility] duration-200 lg:hidden ${
          barVisible ? "" : "invisible translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-foreground/65">
              {kindInfo.order} · {size.height}
            </p>
            <p className="whitespace-nowrap text-base font-semibold tabular-nums text-foreground">
              {priced ? formatPrice(size.price) : "Ön değerlendirme"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                aria-label="Önceki adım"
                className="btn btn-secondary w-12 px-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            {step < 2 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="btn btn-primary px-5"
              >
                Devam edin
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                className="btn btn-primary whitespace-nowrap px-3.5 text-sm min-[400px]:px-5"
              >
                <MessageCircle className="hidden h-4 w-4 min-[400px]:block" />
                WhatsApp’tan gönder
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
