/**
 * Shopier'den otomatik eklenen ürünler için elle yönetilen kurallar.
 * Depo herkese açık: buraya müşteri adı yazma, yalnızca ürün numarası kullan.
 */

/** Sitede hiç görünmemesi gereken Shopier ürün numaraları (linkin sonundaki sayı). Ör: ["12345678"] */
export const EXCLUDED_SHOPIER_IDS: string[] = [];

/** Başlığında bunlardan biri geçen yeni ilanlar siteye eklenmez (büyük/küçük harf ve Türkçe karakter fark etmez). */
export const EXCLUDED_TITLE_WORDS: string[] = [
  "özel ilan",
  "özel sipariş",
  "müşteriye özel",
  "taslak",
  "test",
  "deneme",
  "gizli",
  "kapora",
  "ödeme linki",
  "fark ödemesi",
  "bey",
  "hanım",
];

/** Yeni ürünün kategorisi başlığındaki kelimeden bulunur; ilk eşleşen kural geçerlidir. */
export const CATEGORY_RULES: { words: string[]; category: string; filterTag: string }[] = [
  { words: ["anahtarlık"], category: "Kişiye Özel", filterTag: "Anahtarlık" },
  { words: ["numaratör"], category: "Kişiye Özel", filterTag: "Numaratör" },
  { words: ["kişiye özel", "isimlik", "plaka"], category: "Kişiye Özel", filterTag: "Kişiye Özel" },
  { words: ["vazo", "saksı"], category: "Dekorasyon", filterTag: "Vazo" },
  { words: ["mumluk", "tepsi", "dekor", "biblo", "heykel", "tablo"], category: "Dekorasyon", filterTag: "Dekor" },
  { words: ["aparat", "tutucu", "stand", "askı"], category: "Aparat", filterTag: "Aparat" },
];
