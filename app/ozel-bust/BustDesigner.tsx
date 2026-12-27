"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { useMediaQuery } from "@/lib/hooks";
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
  { id: "tekli", label: "Tekli portre", hint: "Bir kişinin portre büstü" },
  { id: "cift", label: "Çiftli tasarım", hint: "İki kişilik özel tasarım" },
  { id: "evcil", label: "Evcil hayvan", hint: "Dostunuzun figürü" },
  { id: "konsept", label: "Konsept model", hint: "Aklınızdaki farklı fikir" },
];

const stepNames = ["Boyut", "Tasarım", "Bilgiler"];

function Silhouette({
  height,
  active,
  label,
}: {
  height: number;
  active: boolean;
  label: string;
}) {
  const px = (height / 25) * 180;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 120 200"
        preserveAspectRatio="xMidYMax meet"
        style={{ height: px, width: px * 0.6 }}
        className={`transition-colors duration-200 ${
          active ? "text-accent" : "text-foreground/20"
        }`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M60 6c-17 0-28 13-28 31 0 11 3 20 8 26-1 6-2 11-2 15C18 85 4 96 0 118v82h120v-82c-4-22-18-33-38-40 0-4-1-9-2-15 5-6 8-15 8-26C88 19 77 6 60 6Z"
          fill="currentColor"
          fillOpacity={active ? 0.25 : 0.1}
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <span
        className={`text-xs tabular-nums ${
          active ? "font-medium text-foreground" : "text-muted"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export default function BustDesigner() {
  const [step, setStep] = useState(0);
  const [sizeId, setSizeId] = useState("20");
  const [kind, setKind] = useState("tekli");
  const [finishId, setFinishId] = useState(bustFinishes[0].id);
  const [baseText, setBaseText] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [noGl, setNoGl] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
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
      `Ad Soyad: ${name.trim()}`,
      `Tür: ${kindInfo.label}`,
      `Boyut: ${size.height} (${size.name})${priced ? ` - ${formatPrice(size.price)}` : ""}`,
      `Renk tercihi: ${finish.name}`,
      baseText.trim() ? `Kaide yazısı: ${baseText.trim()}` : null,
      note.trim() ? `Notum: ${note.trim()}` : null,
      "",
      "Tam önden ve yandan (profil) fotoğraflarımı bu mesajın devamında gönderiyorum.",
    ]
      .filter((line): line is string => line !== null)
      .join("\n");
  }

  function handleSend() {
    if (name.trim().length < 2) {
      setError("Devam etmek için adınızı yazın.");
      nameInputRef.current?.focus();
      return;
    }
    setError("");
    window.open(buildWhatsAppLink(buildMessage()), "_blank", "noopener,noreferrer");
  }

  const inputClass =
    "w-full min-h-[48px] rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground outline-none transition-colors duration-150 placeholder:text-muted focus:border-steel";

  const previewBody = (
    <>
      {noGl ? (
        <>
          <div className="flex h-[220px] items-end justify-center gap-6 sm:gap-8">
            {bustSizes.map((s) => (
              <Silhouette
                key={s.id}
                height={Number(s.id)}
                active={s.id === sizeId}
                label={s.height}
              />
            ))}
          </div>
          <div className="mx-auto mt-3 flex h-9 w-full max-w-[16rem] items-center justify-center rounded-md border border-line bg-card px-3 text-center">
            <span className="truncate text-sm tracking-wide text-foreground/90">
              {baseText.trim() || (
                <span className="text-muted">Kaide yazısı burada görünür</span>
              )}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="h-[250px] overflow-hidden rounded-lg border border-border sm:h-[300px]">
            <BustViewer
              sizeId={sizeId}
              text={baseText}
              color={finish.hex}
              onError={onGlError}
            />
          </div>
          <p className="mt-2 text-center text-xs text-muted">
            Gerçek örnek model · boyut oranları, renk ve kaide yazısı canlı güncellenir.
          </p>
        </>
      )}

      <dl className="mt-6 divide-y divide-border text-sm">
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Tür</dt>
          <dd className="font-medium text-foreground">{kindInfo.label}</dd>
        </div>
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Boyut</dt>
          <dd className="tabular-nums text-foreground">
            {size.height} · {size.name}
          </dd>
        </div>
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Renk</dt>
          <dd className="inline-flex items-center gap-2 text-foreground">
            <span
              className="h-3.5 w-3.5 rounded-full border border-line"
              style={{ backgroundColor: finish.hex }}
            />
            {finish.name}
          </dd>
        </div>
        {baseText.trim() && (
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="shrink-0 text-muted">Kaide yazısı</dt>
            <dd className="truncate text-foreground">{baseText.trim()}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-4">
          <dt className="text-muted">Tahmini tutar</dt>
          <dd className="text-xl font-semibold tabular-nums text-foreground">
            {priced ? (
              formatPrice(size.price)
            ) : (
              <span className="text-sm font-normal text-muted">
                Ön değerlendirmede netleşir
              </span>
            )}
          </dd>
        </div>
      </dl>
    </>
  );

  return (
    <>
      <div
        ref={topRef}
        className="grid scroll-mt-20 grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12"
      >
        {/* Sol: 3 Adımlı Seçim Akışı */}
        <div>
          {/* Tıklanabilir Adım Göstergesi */}
          <ol
            className="mb-7 grid grid-cols-3 gap-2 border-b border-border pb-5"
            aria-label="Tasarım adımları"
          >
            {stepNames.map((label, i) => {
              const active = i === step;
              const done = i < step;
              return (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => goToStep(i)}
                    aria-current={active ? "step" : undefined}
                    className={`flex min-h-[44px] w-full items-center gap-1.5 rounded-lg border px-1.5 text-left text-[13px] sm:gap-2.5 sm:px-3 sm:text-sm transition-colors duration-150 ${
                      active
                        ? "border-steel/60 bg-secondary text-foreground"
                        : "border-transparent text-muted hover:border-border hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums ${
                        active
                          ? "border-accent bg-accent font-semibold text-accent-ink"
                          : done
                            ? "border-steel text-steel"
                            : "border-line text-muted"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <span className="truncate font-medium">{label}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Adım 1: Boyut */}
          {step === 0 && (
            <fieldset>
              <legend className="text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                Hangi boyutta olsun?
              </legend>
              <p className="mt-1.5 text-sm text-muted">
                Yüz detaylarının en net çıktığı ölçü 20 cm olduğu için çoğu siparişte orta boy
                tercih ediliyor.
              </p>

              <div className="mt-5 flex flex-col gap-3" role="radiogroup">
                {bustSizes.map((s) => {
                  const selected = s.id === sizeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSizeId(s.id)}
                      className={`steel-panel flex min-h-[76px] items-center justify-between gap-4 rounded-xl px-4 py-4 text-left transition-colors duration-150 sm:px-5 ${
                        selected
                          ? "border-steel bg-card"
                          : "bg-secondary/70 hover:border-line"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-lg font-medium tabular-nums text-foreground sm:text-xl">
                            {s.height}
                          </span>
                          <span className="text-sm text-muted">{s.name}</span>
                          {s.popular && (
                            <span className="text-xs font-medium text-steel">
                              · Önerilen
                            </span>
                          )}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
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
          )}

          {/* Adım 2: Tasarım, Renk ve Kaide */}
          {step === 1 && (
            <div className="flex flex-col gap-7">
              <fieldset>
                <legend className="text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                  Tasarım türü
                </legend>
                <p className="mt-1.5 text-sm text-muted">
                  Tekli portre dışındaki çalışmalar gönderdiğiniz fotoğrafa göre ayrıca
                  fiyatlandırılır.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup">
                  {kinds.map((k) => {
                    const selected = k.id === kind;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setKind(k.id)}
                        className={`steel-panel min-h-[68px] rounded-xl px-4 py-3.5 text-left transition-colors duration-150 ${
                          selected
                            ? "border-steel bg-card"
                            : "bg-secondary/70 hover:border-line"
                        }`}
                      >
                        <span className="block text-[15px] font-medium text-foreground">
                          {k.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">{k.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-lg font-medium tracking-[-0.02em] text-foreground">
                  Filament rengi
                </legend>
                <div
                  className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                  role="radiogroup"
                >
                  {bustFinishes.map((f) => {
                    const selected = f.id === finishId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setFinishId(f.id)}
                        className={`flex min-h-[48px] items-center gap-2.5 rounded-lg border px-3 text-left text-xs font-medium transition-colors duration-150 ${
                          selected
                            ? "border-steel bg-card text-foreground"
                            : "border-border bg-secondary/70 text-muted hover:border-line hover:text-foreground"
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-line"
                          style={{ backgroundColor: f.hex }}
                        />
                        <span className="truncate">{f.name}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="base-text"
                    className="text-lg font-medium tracking-[-0.02em] text-foreground"
                  >
                    Kaide yazısı (isteğe bağlı)
                  </label>
                  <span className="text-xs tabular-nums text-muted">
                    {baseText.length}/24
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Kaidenin ön yüzüne işlenecek isim, tarih veya kısa bir not ekleyin. Boş bırakırsanız büst kaidesiz üretilir.
                </p>
                <input
                  id="base-text"
                  value={baseText}
                  onChange={(e) => setBaseText(e.target.value)}
                  maxLength={24}
                  placeholder="Örn: isim · 2026"
                  className={`${inputClass} mt-3`}
                />
              </div>
            </div>
          )}

          {/* Adım 3: İletişim & Gönderim */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                  Ön değerlendirme için bilgileriniz
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Seçimleriniz hazır WhatsApp mesajına dönüşür; fotoğraflarınızı aynı sohbetten
                  kolayca eklersiniz.
                </p>
              </div>

              <div>
                <label htmlFor="b-name" className="mb-2 block text-sm text-muted">
                  Adınız soyadınız
                </label>
                <input
                  ref={nameInputRef}
                  id="b-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Adınız soyadınız"
                  className={inputClass}
                  aria-invalid={!!error}
                  aria-describedby={error ? "b-name-err" : undefined}
                />
                {error && (
                  <p id="b-name-err" className="mt-2 text-sm text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="b-note" className="mb-2 block text-sm text-muted">
                  Eklemek istedikleriniz (isteğe bağlı)
                </label>
                <textarea
                  id="b-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Hediye tarihi, özel bir detay veya konsept notu..."
                  className={`${inputClass} min-h-[96px] resize-none`}
                />
              </div>

              <div className="steel-panel flex items-start gap-3 rounded-xl bg-secondary/70 p-4 text-sm text-muted">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-steel" />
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
                className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm text-muted underline decoration-line underline-offset-4 transition-colors duration-150 hover:text-foreground"
              >
                <InstagramIcon className="h-4 w-4" />
                Alternatif olarak Instagram’dan DM gönderin
              </a>
            </div>
          )}

          {/* Masaüstü Adım Butonları */}
          <div className="mt-8 hidden items-center gap-3 lg:flex">
            {step > 0 && (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-line px-6 text-[15px] font-medium text-foreground transition-colors duration-150 hover:border-foreground/50"
              >
                <ArrowLeft className="h-4 w-4" />
                Geri
              </button>
            )}
            {step < 2 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-7 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
              >
                Devam Et
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-7 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp’ta Gönder
              </button>
            )}
          </div>

          {/* Mobil Açılır 3D Önizleme & Özet (Ekranı Şişirmeden) */}
          <div className="mt-7 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePreviewOpen((v) => !v)}
              aria-expanded={mobilePreviewOpen}
              className="steel-panel flex min-h-[48px] w-full items-center justify-between rounded-xl bg-secondary/80 px-4 text-sm font-medium text-foreground"
            >
              <span>Canlı 3D önizleme ve özet</span>
              <ChevronDown
                className={`h-4 w-4 text-steel transition-transform duration-150 ${
                  mobilePreviewOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobilePreviewOpen && !isDesktop && (
              <div className="steel-panel mt-3 rounded-xl bg-secondary p-4">
                {previewBody}
              </div>
            )}
          </div>
        </div>

        {/* Sağ: Masaüstü Sabit (Sticky) Canlı Önizleme ve Özet */}
        <aside
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
          aria-label="Canlı sipariş önizlemesi"
        >
          <div className="steel-panel rounded-xl bg-secondary p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Canlı Önizleme
              </span>
              <span className="text-xs tabular-nums text-muted">
                Adım {step + 1} / {stepNames.length}
              </span>
            </div>
            {isDesktop && previewBody}
          </div>
        </aside>
      </div>

      {/* Mobil Alt Sabit Aksiyon Çubuğu */}
      <div
        data-mobile-bar="lg"
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,visibility] duration-200 lg:hidden ${
          barVisible ? "" : "invisible translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted">
              {size.height} · {finish.name}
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
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            {step < 2 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink"
              >
                Devam Et
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-ink min-[400px]:px-5"
              >
                <MessageCircle className="hidden h-4 w-4 min-[400px]:block" />
                WhatsApp’ta Gönder
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
