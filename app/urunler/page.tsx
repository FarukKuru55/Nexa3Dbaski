import { Suspense } from "react";
import type { Metadata } from "next";
import Catalog from "./Catalog";

export const metadata: Metadata = {
  title: "Mağaza | Nexa3D Baskı",
  description:
    "3D baskı vazo, saksı, kişiye özel anahtarlık ve numaratör. Samsun'da basılır, Türkiye'ye gönderilir.",
};

export default function Urunler() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Catalog />
    </Suspense>
  );
}
