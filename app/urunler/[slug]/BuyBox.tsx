"use client";

import { useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import { addToCart, toggleFav, useStore } from "@/lib/store";
import { shopierFor, parsePrice, formatTL, type Product } from "@/lib/products";
import { buildWhatsAppLink } from "@/data/bust";

export default function BuyBox({ product }: { product: Product }) {
  const options = product.priceOptions ?? [];
  const [optIdx, setOptIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const { favs } = useStore();
  const fav = favs.includes(product.slug);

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
      "",
      `Toplam: ${total}`,
      "IBAN bilgisini paylaşabilir misiniz?",
    ].join("\n"),
  );

  return (
    <div className="mt-6">
      <p className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold tabular-nums">{price}</span>
        {product.oldPrice && !option && (
          <span className="text-lg tabular-nums text-muted line-through">{product.oldPrice}</span>
        )}
        {product.discountBadge && !option && (
          <span className="rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">
            {product.discountBadge.replace("İndirim", "indirim")}
          </span>
        )}
      </p>

      {options.length > 0 && (
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm text-muted">Seçenek</legend>
          <div className="flex gap-2" role="radiogroup">
            {options.map((o, i) => (
              <button
                key={o.label}
                role="radio"
                aria-checked={i === optIdx}
                onClick={() => setOptIdx(i)}
                className={`flex-1 rounded-lg border px-4 py-3 text-left transition-colors ${
                  i === optIdx ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"
                }`}
              >
                <span className="block text-sm text-muted">{o.label}</span>
                <span className="block text-lg font-semibold tabular-nums">{o.price}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex gap-3">
        <div className="flex h-13 items-center rounded-full border border-border">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Adedi azalt"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            aria-label="Adedi artır"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={() => addToCart(product.slug, option?.label, qty)}
          className={`h-13 flex-1 rounded-full text-base font-semibold transition-colors ${
            shopier
              ? "border border-line text-foreground hover:border-foreground/50 hover:bg-foreground/[0.04]"
              : "bg-accent text-accent-ink hover:bg-accent-dim"
          }`}
        >
          Sepete ekle
        </button>
        <button
          onClick={() => toggleFav(product.slug)}
          aria-pressed={fav}
          aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
          className="flex h-13 w-13 items-center justify-center rounded-full border border-border transition-colors hover:border-accent/50"
        >
          <Heart className={`h-5 w-5 ${fav ? "fill-accent text-accent" : ""}`} />
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {shopier && (
          <a
            href={shopier}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-13 items-center justify-center gap-2 rounded-full bg-accent text-base font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
          >
            Kart ile Güvenli Öde
            <span className="text-sm font-normal text-accent-ink/70">· Shopier</span>
          </a>
        )}
        <a
          href={havale}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center rounded-full border border-line text-[15px] font-medium text-foreground transition-colors hover:border-foreground/50 hover:bg-foreground/[0.04]"
        >
          Havale / EFT ile Sipariş Ver
        </a>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        Havale / EFT seçeneğinde sipariş özetiniz WhatsApp’tan iletilir, IBAN bilgisi size yanıt olarak gönderilir.{" "}
        <a
          href={ask}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-line underline-offset-4 hover:decoration-foreground"
        >
          Ürün hakkında soru sor
        </a>
      </p>
    </div>
  );
}
