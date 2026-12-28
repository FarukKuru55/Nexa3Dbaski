import "server-only";
import { cache } from "react";
import raw from "@/data/products.json";
import type { Product } from "@/lib/products";
import { mergeProducts, type ShopierProduct } from "@/lib/shopier-merge";

const API = "https://api.shopier.com/v1/products";
const PAGE_SIZE = 50;
const MAX_PAGES = 20;

const localProducts = raw as unknown as Product[];

/** Shopier geçici olarak yanıt vermezse son başarılı liste kullanılır (sunucu süreci yaşadığı sürece). */
let lastGood: Product[] | undefined;

async function fetchPage(token: string, page: number) {
  const res = await fetch(`${API}?limit=${PAGE_SIZE}&page=${page}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    next: { revalidate: 300, tags: ["shopier"] },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body: unknown = await res.json();
  if (!Array.isArray(body)) throw new Error("beklenmeyen yanıt biçimi");
  return {
    items: body as ShopierProduct[],
    pages: Number(res.headers.get("shopier-pagination-total-pages")) || 1,
  };
}

async function fetchAll(token: string) {
  const first = await fetchPage(token, 1);
  const items = [...first.items];
  for (let page = 2; page <= Math.min(first.pages, MAX_PAGES); page++) {
    items.push(...(await fetchPage(token, page)).items);
  }
  return items;
}

/**
 * Sitenin tek ürün kaynağı: data/products.json + Shopier.
 * Token yoksa ya da Shopier hata verirse hata fırlatmaz, eldeki son iyi listeye döner.
 */
export const getProducts = cache(async (): Promise<Product[]> => {
  const token = process.env.SHOPIER_PAT?.trim();
  if (!token) return localProducts;
  try {
    lastGood = mergeProducts(localProducts, await fetchAll(token));
    return lastGood;
  } catch (e) {
    // Yalnızca kısa neden yazılır; istek başlıkları ve yanıt gövdesi loglanmaz
    console.warn(`[shopier] ${lastGood ? "son iyi liste" : "products.json"} kullanılıyor: ${e instanceof Error ? e.message : "bilinmeyen hata"}`);
    return lastGood ?? localProducts;
  }
});
