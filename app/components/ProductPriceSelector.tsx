"use client";

import { useState } from "react";

interface PriceOption {
  label: string;
  price: string;
  shopierLink: string;
}

interface ProductPriceSelectorProps {
  price: string;
  shopierLink: string;
  priceOptions?: PriceOption[];
}

export default function ProductPriceSelector({
  price,
  shopierLink,
  priceOptions,
}: ProductPriceSelectorProps) {
  const [selected, setSelected] = useState<number>(0);

  if (!priceOptions || priceOptions.length === 0) {
    return (
      <>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted">Fiyat</p>
          <p className="mt-1 text-3xl font-bold text-accent font-mono">
            {price}
          </p>
        </div>
        <a
          href={shopierLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)]"
        >
          Shopier&apos;den Satın Al
        </a>
      </>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted mb-3">Seçenek</p>
      <div className="flex gap-3">
        {priceOptions.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => setSelected(idx)}
            className={`flex-1 rounded-xl border-2 p-4 text-center transition-all duration-200 ${
              selected === idx
                ? "border-accent bg-accent/10 shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]"
                : "border-border bg-secondary hover:border-accent/30 hover:bg-secondary/80"
            }`}
          >
            <span
              className={`block text-sm font-semibold ${
                selected === idx ? "text-accent" : "text-muted"
              }`}
            >
              {opt.label}
            </span>
            <span
              className={`mt-1 block text-xl font-bold font-mono ${
                selected === idx ? "text-accent" : "text-foreground"
              }`}
            >
              {opt.price}
            </span>
          </button>
        ))}
      </div>
      <a
        href={priceOptions[selected].shopierLink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)]"
      >
        Shopier&apos;den Satın Al
      </a>
    </div>
  );
}
