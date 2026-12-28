import {
  CATEGORY_RULES,
  EXCLUDED_SHOPIER_IDS,
  EXCLUDED_TITLE_WORDS,
} from "@/data/shopier";
import { formatTL, normalize, parsePrice, type PriceOption, type Product } from "@/lib/products";

/** Shopier `GET /v1/products` yanıtının kullanılan alanları (developer.shopier.com, "The product model"). */
export type ShopierProduct = {
  id: string;
  title: string;
  description?: string;
  url: string;
  media?: { url: string; placement?: number }[];
  priceData?: {
    currency: string;
    price: string;
    discount?: boolean;
    discountedPrice?: string;
  };
  stockStatus?: string;
  categories?: { title: string }[];
  variants?: {
    selectionTitle?: string[];
    stockStatus?: string;
    priceData?: { price?: string };
  }[];
  customListing?: boolean;
};

const words = (s: string) => ` ${normalize(s).replace(/[^a-z0-9]+/g, " ").trim()} `;

const slugify = (s: string) => words(s).trim().replace(/ /g, "-").slice(0, 80).replace(/-+$/, "");

/** ".../Nexa3DBaski/47734000" -> "47734000" */
const idFromLink = (link?: string) => link?.match(/\/(\d+)\/?(?:[?#].*)?$/)?.[1];

const amount = (s?: string) => {
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** Satış fiyatı ve varsa indirim öncesi fiyat. TL değilse ya da okunamıyorsa undefined. */
function pricing(s: ShopierProduct) {
  if (s.priceData?.currency !== "TRY") return undefined;
  const price = amount(s.priceData.price);
  if (!price) return undefined;
  const discounted = s.priceData.discount ? amount(s.priceData.discountedPrice) : undefined;
  return discounted && discounted < price ? { price: discounted, before: price } : { price };
}

const percentBadge = (before: number, price: number) => {
  const percent = Math.round((1 - price / before) * 100);
  return percent > 0 ? `%${percent} İndirim` : undefined;
};

/** Varyant fiyatları: yalnızca biri ürünün ana fiyatıyla aynıysa güvenilir sayılır. */
function variantPrices(s: ShopierProduct) {
  const base = pricing(s);
  if (!base || base.before) return [];
  const list = (s.variants ?? []).flatMap((v) => {
    const label = v.selectionTitle?.join(" / ");
    const price = amount(v.priceData?.price);
    return label && price ? [{ label, price, inStock: v.stockStatus !== "outOfStock" }] : [];
  });
  return list.some((v) => v.price === base.price) ? list : [];
}

const inStock = (s: ShopierProduct) => s.stockStatus === "inStock";

/** Yeni ilan mağazaya eklenebilir mi? Emin olunamayan her ilan dışarıda kalır. */
export function isPublicListing(s: ShopierProduct) {
  const title = words(s.title);
  return (
    s.customListing === false &&
    inStock(s) &&
    /^\d+$/.test(s.id) &&
    /^https:\/\/(www\.)?shopier\.com\//.test(s.url) &&
    !!pricing(s) &&
    !!s.media?.some((m) => m.url) &&
    !EXCLUDED_TITLE_WORDS.some((w) => title.includes(words(w)))
  );
}

function plainText(html: string) {
  const entities: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  };
  return html
    .replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d{1,6});/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)))
    .replace(/&([a-z]+);/gi, (m, e) => entities[e.toLowerCase()] ?? m)
    .replace(/\r/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function categorize(s: ShopierProduct, known: string[]) {
  const title = words(s.title);
  const rule = CATEGORY_RULES.find((r) => r.words.some((w) => title.includes(words(w).trimEnd())));
  const own = s.categories?.map((c) => known.find((k) => words(k) === words(c.title))).find(Boolean);
  const category = own ?? rule?.category ?? "Dekorasyon";
  return { category, filterTag: rule?.filterTag ?? category };
}

/** Yereldeki isim, açıklama, görsel, kategori ve rozet korunur; fiyat Shopier'den gelir. */
function updateLocal(p: Product, s: ShopierProduct): Product {
  const now = pricing(s);
  if (!now) return p;

  if (p.priceOptions?.length) {
    const variants = variantPrices(s);
    const options = p.priceOptions.flatMap((o) => {
      const v = variants.find((x) => words(x.label) === words(o.label));
      return v ? [{ ...o, price: formatTL(v.price) }] : [];
    });
    // Seçeneklerin tamamı eşleşmiyorsa yereldeki fiyatlar olduğu gibi kalır
    return options.length === p.priceOptions.length
      ? { ...p, price: formatTL(now.price), priceOptions: options }
      : p;
  }

  const before = p.oldPrice ? parsePrice(p.oldPrice) : now.before;
  const sale = before !== undefined && before > now.price;
  const samePrice = parsePrice(p.price) === now.price;
  const customBadge = p.discountBadge && !/^%\s*\d+/.test(p.discountBadge);
  return {
    ...p,
    price: formatTL(now.price),
    oldPrice: sale ? formatTL(before) : undefined,
    discountBadge:
      customBadge || (sale && samePrice && p.discountBadge)
        ? p.discountBadge
        : sale
          ? percentBadge(before, now.price)
          : undefined,
  };
}

function fromShopier(s: ShopierProduct, slug: string, known: string[]): Product {
  const { price, before } = pricing(s)!;
  const images = [...(s.media ?? [])]
    .sort((a, b) => (a.placement ?? 99) - (b.placement ?? 99))
    .map((m) => m.url)
    .filter(Boolean);
  const variants = variantPrices(s).filter((v) => v.inStock);
  // Fiyat farkı yoksa seçim Shopier sayfasında yapılır; 3'ten fazlası mobilde sığmaz
  const showOptions =
    variants.length > 1 && variants.length <= 3 && new Set(variants.map((v) => v.price)).size > 1;
  const priceOptions: PriceOption[] | undefined = showOptions
    ? variants.map((v) => ({ label: v.label, price: formatTL(v.price), shopierLink: s.url }))
    : undefined;
  return {
    id: Number(s.id),
    slug,
    name: s.title.trim(),
    price: formatTL(price),
    oldPrice: before ? formatTL(before) : undefined,
    discountBadge: before ? percentBadge(before, price) : undefined,
    image: images[0],
    images,
    ...categorize(s, known),
    description: plainText(s.description ?? "") || s.title.trim(),
    shopierLink: s.url,
    priceOptions,
  };
}

/**
 * Yerel ürünler + Shopier.
 * - Yerel ürün Shopier'de stoktaysa fiyatı güncellenir; stokta değilse ya da silinmişse listeden düşer.
 * - Shopier'de olup yerelde olmayan herkese açık ürünler sona eklenir.
 */
export function mergeProducts(local: Product[], remote: ShopierProduct[]): Product[] {
  const excluded = new Set(EXCLUDED_SHOPIER_IDS);
  const byId = new Map(remote.map((s) => [s.id, s]));
  const known = Array.from(new Set(local.map((p) => p.category)));
  const taken = new Set(local.map((p) => p.slug));
  const claimed = new Set<string>();

  const merged = local.flatMap((p) => {
    const id = idFromLink(p.shopierLink);
    if (!id) return [p];
    claimed.add(id);
    p.priceOptions?.forEach((o) => claimed.add(idFromLink(o.shopierLink) ?? id));
    if (excluded.has(id)) return [];
    const s = byId.get(id) ?? remote.find((r) => slugify(r.title) === p.slug);
    if (!s || !inStock(s)) return [];
    claimed.add(s.id);
    return [updateLocal(s.id === id ? p : { ...p, shopierLink: s.url }, s)];
  });

  // Yerelde hiçbir ürün eşleşmediyse yanıt beklenen mağazaya ait değildir
  if (local.length > 0 && merged.length === 0) throw new Error("yerel ürünlerle eşleşme yok");

  const added = remote
    .filter((s) => !claimed.has(s.id) && !excluded.has(s.id) && isPublicListing(s))
    // Numara sırası sabittir: aynı isimli iki üründe slug'lar yer değiştirmez
    .sort((a, b) => Number(a.id) - Number(b.id))
    .map((s) => {
      const base = slugify(s.title) || "urun";
      const slug = taken.has(base) ? `${base}-${s.id}` : base;
      taken.add(slug);
      return fromShopier(s, slug, known);
    })
    .reverse();

  return [...merged, ...added];
}
