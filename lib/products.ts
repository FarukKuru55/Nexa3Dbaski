export type PriceOption = {
  label: string;
  price: string;
  shopierLink: string;
  /** Shopier sayfası bu paketi kendiliğinden seçmiyorsa, orada seçilmesi gereken seçeneğin adı. */
  shopierLabel?: string;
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

export const SITE_URL = "https://www.nexa3dbaski.com.tr";

/** "1.299,90 TL" -> 1299.9 */
export const parsePrice = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", "."));

export const formatTL = (n: number) =>
  `${n.toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} TL`;

export const categoriesOf = (list: Product[]) => Array.from(new Set(list.map((p) => p.category)));

/**
 * Tarayıcıdaki ürün kaydı. Sepet, favoriler ve hızlı bakış yalnızca slug saklar; ürünü buradan bulur.
 * Sunucuda `getProducts()` (lib/shopier.ts) ile alınan liste CatalogSync bileşeniyle buraya yazılır.
 */
const registry = new Map<string, Product>();

export const registerProducts = (list: Product[]) => {
  for (const p of list) registry.set(p.slug, p);
};

export const findProduct = (slug: string) => registry.get(slug);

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

/** Kartla ödemeden önce Shopier ekranında elle seçilmesi gereken paket. */
export const shopierChoice = (p: Product, option?: string) =>
  option ? p.priceOptions?.find((o) => o.label === option)?.shopierLabel : undefined;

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
