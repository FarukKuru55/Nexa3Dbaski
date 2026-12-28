"use client";

import { registerProducts, type Product } from "@/lib/products";

/** Sunucudan gelen güncel ürünleri sepet, favoriler ve hızlı bakışın kullandığı kayda yazar. */
export default function CatalogSync({ products }: { products: Product[] }) {
  registerProducts(products);
  return null;
}
