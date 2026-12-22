"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Camera, Check, MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/app/components/SocialIcons";
import { bustSizes, buildWhatsAppLink, formatPrice, INSTAGRAM_URL } from "@/data/bust";

const BustViewer = dynamic(() => import("@/app/components/BustViewer"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted">3D önizleme yükleniyor</div>,
});

const kinds = [
  { id: "tekli", label: "Tekli portre", hint: "Bir kişinin portre büstü" },
  { id: "cift", label: "Çiftli tasarım", hint: "İki kişilik özel tasarım" },
  { id: "evcil", label: "Evcil hayvan", hint: "Dostunuzun figürü" },
  { id: "konsept", label: "Konsept model", hint: "Aklınızdaki farklı fikir" },
];

const stepNames = ["Boyut", "Tasarım", "Bilgiler"];

function Silhouette({ height, active, label }: { height: number; active: boolean; label: string }) {
  // 25 cm = 200 px yüksekliğe karşılık gelir; oranlar gerçek ölçüyle aynı kalır.
  const px = (height / 25) * 200;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 120 200"
        preserveAspectRatio="xMidYMax meet"
        style={{ height: px, width: px * 0.6 }}
        className={`transition-colors duration-300 ${active ? "text-accent" : "text-foreground/20"}`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M60 6c-17 0-28 13-28 31 0 11 3 20 8 26-1 6-2 11-2 15C18 85 4 96 0 118v82h120v-82c-4-22-18-33-38-40 0-4-1-9-2-15 5-6 8-15 8-26C88 19 77 6 60 6Z"
          fill="currentColor"
          fillOpacity={active ? 0.28 : 0.1}
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <span className={`text-sm tabular-nums ${active ? "text-foreground" : "text-muted"}`}>{label}</span>
    </div>
  );
}

export default function BustDesigner() {
  const [step, setStep] = useState(0);
  const [sizeId, setSizeId] = useState("20");
  const [kind, setKind] = useState("tekli");
  const [baseText, setBaseText] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [noGl, setNoGl] = useState(false);
  const onGlError = useCallback(() => setNoGl(true), []);

  const size = bustSizes.find((s) => s.id === sizeId)!;
  const kindInfo = kinds.find((k) => k.id === kind)!;
  const priced = kind === "tekli";

  function message() {
    return [
      "Merhaba, kişiye özel 3D büst yaptırmak istiyorum.",
      "",
      `Ad Soyad: ${name.trim()}`,
      `Tür: ${kindInfo.label}`,
      `Boyut: ${size.height} (${size.name})${priced ? ` - ${formatPrice(size.price)}` : ""}`,
      baseText.trim() ? `Kaide yazısı: ${baseText.trim()}` : null,
      note.trim() ? `Notum: ${note.trim()}` : null,
      "",
      "Tam önden ve yandan (profil) fotoğraflarımı bu mesajın devamında gönderiyorum.",
    ]
      .filter((l) => l !== null)
      .join("\n");
  }

  function send() {
    if (name.trim().length < 2) {
      setError("Lütfen adınızı yazın.");
      return;
    }
    setError("");
    window.open(buildWhatsAppLink(message()), "_blank", "noopener,noreferrer");
  }

  const input =
    "w-full rounded-lg border border-border bg-secondary px-4 py-3.5 text-base outline-none transition-colors placeholder:text-muted focus:border-accent";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      {/* Adımlar */}
      <div>
        <ol className="mb-8 flex items-center gap-3" aria-label="Adımlar">
          {stepNames.map((n, i) => (
            <li key={n} className="flex items-center gap-3">
              <button
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                aria-current={i === step ? "step" : undefined}
                className={`flex items-center gap-2 text-[15px] ${
                  i === step ? "text-foreground" : i < step ? "text-accent" : "text-muted"
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm tabular-nums ${
                    i === step
                      ? "border-accent bg-accent text-accent-ink font-semibold"
                      : i < step
                        ? "border-accent"
                        : "border-border"
                  }`}
                >
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                {n}
              </button>
              {i < stepNames.length - 1 && <span className="h-px w-6 bg-line sm:w-10" aria-hidden="true" />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <fieldset>
            <legend className="mb-1 text-2xl">Hangi boyutta olsun?</legend>
            <p className="mb-5 text-muted">Yüz detayları en net 20 cm’de çıktığı için çoğu kişi orta boyu seçiyor.</p>
            <div className="flex flex-col gap-3" role="radiogroup">
              {bustSizes.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={s.id === sizeId}
                  onClick={() => setSizeId(s.id)}
                  className={`flex items-center gap-4 rounded-lg border px-5 py-4 text-left transition-colors ${
                    s.id === sizeId ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-xl">
                      {s.height} <span className="text-base text-muted">{s.name}</span>
                    </span>
                    <span className="block text-sm text-muted">{s.note}</span>
                  </span>
                  {s.popular && (
                    <span className="hidden rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent sm:block">
                      En çok tercih edilen
                    </span>
                  )}
                  <span className="text-xl font-semibold tabular-nums">{formatPrice(s.price)}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-8">
            <fieldset>
              <legend className="mb-1 text-2xl">Ne tür bir tasarım?</legend>
              <p className="mb-5 text-muted">Tekli portre dışındaki tasarımların fiyatı fotoğraflarınıza göre netleşir.</p>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
                {kinds.map((k) => (
                  <button
                    key={k.id}
                    role="radio"
                    aria-checked={k.id === kind}
                    onClick={() => setKind(k.id)}
                    className={`rounded-lg border px-4 py-3.5 text-left transition-colors ${
                      k.id === kind ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"
                    }`}
                  >
                    <span className="block text-lg">{k.label}</span>
                    <span className="block text-sm text-muted">{k.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="base-text" className="mb-1 block text-2xl">
                Kaideye ne yazılsın?
              </label>
              <p className="mb-4 text-muted">İsteğe bağlı. İsim, tarih ya da kısa bir mesaj yazabilirsiniz.</p>
              <input
                id="base-text"
                value={baseText}
                onChange={(e) => setBaseText(e.target.value)}
                maxLength={24}
                placeholder="Örn: Ayşe, 2026"
                className={input}
              />
              <p className="mt-2 text-right text-xs tabular-nums text-muted">{baseText.length}/24</p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="mb-1 text-2xl">Size nasıl ulaşalım?</h3>
              <p className="text-muted">Mesajınız WhatsApp’ta hazır gelir, fotoğraflarınızı aynı sohbette gönderirsiniz.</p>
            </div>
            <div>
              <label htmlFor="b-name" className="mb-2 block text-sm text-muted">Adınız soyadınız</label>
              <input
                id="b-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Adınız soyadınız"
                className={input}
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
                placeholder="Hediye mi? Ne zamana lazım?"
                className={`${input} resize-none`}
              />
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary p-4 text-[15px] text-muted">
              <Camera className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <p>
                Fotoğrafları bu sayfaya yüklemiyoruz. İyi ışık alan <span className="text-foreground">1 adet tam önden</span> ve{" "}
                <span className="text-foreground">1 adet yandan (profil)</span> fotoğraf yeterli.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="h-12 rounded-full border border-line px-6 text-[15px] transition-colors hover:border-accent hover:text-accent"
            >
              Geri
            </button>
          )}
          {step < 2 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="h-12 rounded-full bg-accent px-8 text-[15px] font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
            >
              Devam et
            </button>
          ) : (
            <button
              onClick={send}
              className="flex h-12 items-center gap-2 rounded-full bg-accent px-8 text-[15px] font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp’ta gönder
            </button>
          )}
        </div>
        {step === 2 && (
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm text-muted underline underline-offset-4 hover:text-accent"
          >
            <InstagramIcon className="h-4 w-4" />
            Dilerseniz Instagram’dan DM gönderin
          </a>
        )}
      </div>

      {/* Canlı önizleme */}
      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Sipariş önizlemesi">
        <div className="rounded-xl border border-border bg-secondary p-6 md:p-8">
          <div className="layer-rule mb-6" />
          {noGl ? (
            <>
              <div className="flex h-[250px] items-end justify-center gap-6 sm:gap-10">
                {bustSizes.map((s) => (
                  <Silhouette key={s.id} height={Number(s.id)} active={s.id === sizeId} label={s.height} />
                ))}
              </div>
              <div className="mx-auto mt-3 flex h-9 w-full max-w-[16rem] items-center justify-center rounded-[3px] border border-line bg-card px-3 text-center">
                <span className="truncate text-sm tracking-wide text-foreground/90">
                  {baseText.trim() || <span className="text-muted">Kaide yazısı burada görünür</span>}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="h-[300px] sm:h-[340px]">
                <BustViewer sizeId={sizeId} text={baseText} onError={onGlError} />
              </div>
              <p className="mt-2 text-center text-xs text-muted">
                Örnek form: oranlar ve kaide yazısı gerçek ölçüyü gösterir. Yüz, fotoğraflarınıza göre modellenir.
              </p>
            </>
          )}

          <dl className="mt-8 divide-y divide-border text-[15px]">
            <div className="flex justify-between py-3">
              <dt className="text-muted">Tür</dt>
              <dd>{kindInfo.label}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-muted">Boyut</dt>
              <dd>
                {size.height} {size.name.toLowerCase()}
              </dd>
            </div>
            <div className="flex items-baseline justify-between py-3">
              <dt className="text-muted">Tutar</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {priced ? formatPrice(size.price) : <span className="text-base font-normal">Ön değerlendirmede netleşir</span>}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
