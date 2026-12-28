import { Suspense } from "react";
import type { Metadata } from "next";
import Catalog from "./Catalog";
import CatalogSync from "@/app/components/CatalogSync";
import { getProducts } from "@/lib/shopier";

export const metadata: Metadata = {
  title: "Mağaza | Nexa3D Baskı",
  description:
    "3D baskı vazo, saksı, kişiye özel anahtarlık ve numaratör. Samsun'da basılır, Türkiye'ye gönderilir.",
};

export default async function Urunler() {
  const products = await getProducts();

  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CatalogSync products={products} />
      <Catalog products={products} />
    </Suspense>
  );
}
