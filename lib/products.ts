import raw from "@/data/products.json";

export type PriceOption = {
  label: string;
  price: string;
  shopierLink: string;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  price: string;
  oldPrice?: string;
  discountBadge?: string;
  image: string;
  /** Birden fazla fotoğraf varsa galeride gösterilir. */
  images?: string[];
  /** Varsa ürün sayfasında etkileşimli 3D görüntüleyici açılır (ör. "/models/vazo.glb"). */
  modelUrl?: string;
  category: string;
  filterTag: string;
  description: string;
  shopierLink?: string;
  priceOptions?: PriceOption[];
  /** Varsa ürün sayfasında baskıya yazılacak metin sorulur ve sipariş mesajına eklenir. */
  personalization?: { label: string; placeholder: string };
};

export const products = raw as unknown as Product[];

export const SITE_URL = "https://www.nexa3dbaski.com.tr";

export const parsePrice = (s: string) => Number(s.replace(/[^\d]/g, ""));

export const formatTL = (n: number) => `${n.toLocaleString("tr-TR")} TL`;

export const categories = Array.from(new Set(products.map((p) => p.category)));

export const findProduct = (slug: string) =>
  products.find((p) => p.slug === slug);

export const productImages = (p: Product) =>
  p.images && p.images.length > 0 ? p.images : [p.image];

export const unitPrice = (p: Product, option?: string) => {
  const opt = option ? p.priceOptions?.find((o) => o.label === option) : undefined;
  return parsePrice(opt ? opt.price : p.price);
};

export const shopierFor = (p: Product, option?: string) => {
  const opt = option ? p.priceOptions?.find((o) => o.label === option) : undefined;
  return opt?.shopierLink ?? p.shopierLink ?? "";
};

/** Türkçe karakterleri ve büyük/küçük harf farkını yok sayan arama normalizasyonu. */
export const normalize = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export const matches = (p: Product, query: string) => {
  const q = normalize(query.trim());
  if (!q) return true;
  const hay = normalize(`${p.name} ${p.category} ${p.filterTag} ${p.description}`);
  return q.split(/\s+/).every((word) => hay.includes(word));
};
