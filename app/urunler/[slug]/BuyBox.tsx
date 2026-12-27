"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCart, toggleFav, useStore } from "@/lib/store";
import { shopierFor, parsePrice, formatTL, type Product } from "@/lib/products";
import { buildWhatsAppLink } from "@/data/bust";

export default function BuyBox({ product }: { product: Product }) {
  const options = product.priceOptions ?? [];
  const [optIdx, setOptIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [custom, setCustom] = useState("");
  const payRef = useRef<HTMLDivElement>(null);
  const [payInView, setPayInView] = useState(false);
  const { favs } = useStore();
  const fav = favs.includes(product.slug);

  // Ödeme kutusu ekrandayken mobil sabit çubuğu gizle
  useEffect(() => {
    const el = payRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPayInView(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const personalization = product.personalization;
  const note = custom.trim() || undefined;
  const option = options[optIdx];
  const price = option ? option.price : product.price;
  const shopier = shopierFor(product, option?.label);
  const ask = buildWhatsAppLink(`Merhaba, "${product.name}" hakkında bilgi almak istiyorum.`);
  const total = formatTL(parsePrice(price) * qty);
  const havale = buildWhatsAppLink(
    [
      "Merhaba, Havale / EFT ile sipariş vermek istiyorum:",
      "",
      `• ${qty} x ${product.name}${option ? ` (${option.label})` : ""} - ${total}`,
      personalization ? `Yazılacak metin: ${note ?? "Bu sohbetten ileteceğim"}` : null,
      "",
      `Toplam: ${total}`,
      "IBAN bilgisini paylaşabilir misiniz?",
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  );

  return (
    <div className="mt-6">
      <p className="flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-semibold tabular-nums text-foreground">{price}</span>
        {product.oldPrice && !option && (
          <span className="text-lg tabular-nums text-muted line-through">{product.oldPrice}</span>
        )}
        {product.discountBadge && !option && (
          <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold tabular-nums text-accent-ink">
            {product.discountBadge.replace("İndirim", "indirim")}
          </span>
        )}
      </p>

      {options.length > 0 && (
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm text-muted">Seçenek</legend>
          <div className="flex gap-2.5" role="radiogroup">
            {options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={i === optIdx}
                onClick={() => setOptIdx(i)}
                className={`steel-panel flex-1 rounded-xl px-4 py-3 text-left transition-colors ${
                  i === optIdx
                    ? "border-steel bg-card"
                    : "bg-secondary/70 hover:border-line"
                }`}
              >
                <span className="block text-sm text-muted">{o.label}</span>
                <span className="block text-lg font-semibold tabular-nums text-foreground">
                  {o.price}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {personalization && (
        <div className="mt-6">
          <label htmlFor="custom-text" className="mb-2 block text-sm text-muted">
            {personalization.label}
          </label>
          <input
            id="custom-text"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            maxLength={40}
            placeholder={personalization.placeholder}
            className="min-h-[48px] w-full rounded-lg border border-border bg-card px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted focus:border-steel"
          />
        </div>
      )}

      <div className="mt-6 flex gap-2.5">
        <div className="flex h-12 items-center rounded-lg border border-border bg-secondary">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Adedi azalt"
            className="flex h-11 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            aria-label="Adedi artır"
            className="flex h-11 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.slug, option?.label, qty, note)}
          className={`h-12 flex-1 rounded-lg text-[15px] font-semibold transition-colors ${
            shopier
              ? "border border-line bg-secondary/70 text-foreground hover:border-steel hover:text-steel"
              : "bg-accent text-accent-ink hover:bg-accent-dim"
          }`}
        >
          Sepete ekle
        </button>
        <button
          type="button"
          onClick={() => toggleFav(product.slug)}
          aria-pressed={fav}
          aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            fav
              ? "border-steel bg-card"
              : "border-border bg-secondary/70 hover:border-line"
          }`}
        >
          <Heart className={`h-5 w-5 ${fav ? "fill-steel text-steel" : "text-foreground"}`} />
        </button>
      </div>

      {/* Hibrit Ödeme Kutusu: Kart (Shopier) + Havale/EFT */}
      <div ref={payRef} className="steel-panel mt-4 flex flex-col gap-2.5 rounded-xl bg-secondary p-4">
        {shopier && (
          <a
            href={shopier}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-accent text-[15px] font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
          >
            Kart ile Güvenli Öde
            <span className="text-sm font-normal text-accent-ink/70">· Shopier</span>
          </a>
        )}
        {shopier && (qty > 1 || personalization) && (
          <p className="text-xs leading-relaxed text-muted">
            {qty > 1 && "Shopier bağlantısı seçtiğiniz adedi taşımaz; ödeme sayfasında kontrol edin. "}
            {personalization && "Kartla ödediğinizde yazılacak metni bize WhatsApp’tan da iletin."}
          </p>
        )}
        <a
          href={havale}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center rounded-lg border border-line bg-card/60 text-sm font-medium text-foreground transition-colors hover:border-steel hover:text-steel"
        >
          Havale / EFT ile Sipariş Ver
        </a>
        <p className="pt-1 text-xs leading-relaxed text-muted">
          Havale / EFT seçeneğinde sipariş özetiniz WhatsApp’tan iletilir, IBAN bilgisi yanıt olarak
          gönderilir.{" "}
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-steel/70 underline-offset-4 hover:text-steel"
          >
            Ürün hakkında soru sor
          </a>
        </p>
      </div>

      {/* Mobil sabit satın alma çubuğu */}
      <div
        data-mobile-bar="md"
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,visibility] duration-200 md:hidden ${
          payInView ? "invisible translate-y-full" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted">{option?.label ?? "Birim fiyat"}</p>
            <p className="whitespace-nowrap text-lg font-semibold tabular-nums text-foreground">
              {price}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(product.slug, option?.label, qty, note)}
              aria-label="Sepete ekle"
              className={`flex h-11 items-center justify-center rounded-lg text-sm font-semibold ${
                shopier ? "w-11 border border-line text-foreground" : "bg-accent px-5 text-accent-ink"
              }`}
            >
              {shopier ? <ShoppingBag className="h-5 w-5" /> : "Sepete ekle"}
            </button>
            {shopier && (
              <a
                href={shopier}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink"
              >
                Kart ile Öde
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
