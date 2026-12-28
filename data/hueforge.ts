// Kişiye özel 3D kabartma tablo (HueForge) hizmeti: tüm içerik tek yerden yönetilir.

export type HueforgeSize = {
  id: string;
  /** Genişlik (cm) */
  w: number;
  /** Yükseklik (cm) */
  h: number;
  label: string;
  name: string;
  price: number;
  popular?: boolean;
};

export const hueforgeSizes: HueforgeSize[] = [
  { id: "15x20", w: 15, h: 20, label: "15 × 20 cm", name: "Küçük", price: 550 },
  { id: "20x20", w: 20, h: 20, label: "20 × 20 cm", name: "Kare", price: 650 },
  { id: "18x24", w: 18, h: 24, label: "18 × 24 cm", name: "Büyük", price: 750, popular: true },
];

export const DEFAULT_HUEFORGE_SIZE = "18x24";

/** Sitenin her yerinde "…’den başlayan" olarak gösterilen başlangıç fiyatı */
export const HUEFORGE_MIN_PRICE = Math.min(...hueforgeSizes.map((s) => s.price));

/** "15×20, 20×20 ve 18×24 cm" */
export const HUEFORGE_SIZES_TEXT = `${hueforgeSizes
  .map((s) => `${s.w}×${s.h}`)
  .join(", ")
  .replace(/, ([^,]*)$/, " ve $1")} cm`;

/** Atölyenin kendi çizdiği, telifsiz 4 renkli örnek tasarım */
export const HUEFORGE_EXAMPLE_IMAGE = "/images/tablo-portre.jpg";

/** Üretim süresi (ücretsiz kargo özet satırında ayrıca gösterilir) */
export const HUEFORGE_LEAD_TIME = "Üretim: 2–3 iş günü";

/** Karakter / konsept sekmesindeki hızlı ilham önerileri */
export const hueforgePromptSuggestions: readonly string[] = [
  "Evcil Hayvan",
  "Aile Portresi",
  "Çift Portresi",
  "Bebek Portresi",
  "Spor Otomobil",
  "Atatürk Portre",
];

export const hueforgeSteps = [
  {
    number: "01",
    title: "Fotoğraf veya Konsept İletin",
    desc: "Kendi fotoğrafınızı önizleyip WhatsApp’tan gönderin ya da istediğiniz karakter ve konsepti bize yazın.",
  },
  {
    number: "02",
    title: "4 Renkli Tasarım Onayı",
    desc: "Atölyede fotoğrafınıza veya talebinize en uygun 4 filament rengini netleştirir, baskıdan önce onayınıza sunarız.",
  },
  {
    number: "03",
    title: "Katmanlı 3D Baskı & Kargo",
    desc: "Onayınız sonrası tablo 4 renkli katmanlar halinde basılır, kontrol edilir ve özenle paketlenerek gönderilir.",
  },
];

export const hueforgeFaqs = [
  {
    q: "3D kabartma tablo (HueForge) nedir?",
    a: "Farklı renklerdeki filamentlerin çok ince katmanlar halinde üst üste basılmasıyla oluşan, ışığa göre derinlik kazanan kabartmalı bir tablodur. Açık ve koyu tonlar baskıdaki katman kalınlığıyla elde edilir.",
  },
  {
    q: "Baskıdan önce nasıl görüneceğini görebilir miyim?",
    a: "Evet. Sitedeki önizleme fotoğrafınızdan 4 referans renk çıkararak yaklaşık bir fikir verir. Gerçek üretim öncesinde son 4 renkli tasarımı atölyede hazırlayıp WhatsApp’tan onayınıza sunuyoruz; onayınız olmadan baskıya geçmiyoruz.",
  },
  {
    q: "Fotoğrafım bir yere yükleniyor mu?",
    a: "Hayır. Önizleme tamamen kendi cihazınızda (tarayıcınızda) oluşturulur ve sunucumuza gönderilmez. Sipariş vermek istediğinizde fotoğrafı yalnızca WhatsApp üzerinden siz paylaşırsınız.",
  },
  {
    q: "Elimde fotoğraf yok, istediğim karakteri veya konsepti bastırabilir miyim?",
    a: "Evet. “Karakter / Konsept İste” sekmesinden istediğiniz karakteri, filmi, oyunu, aracı veya temayı yazmanız yeterli. Size özel görsel alternatiflerini WhatsApp’tan gönderip onayınızla basıyoruz.",
  },
  {
    q: "Ödemeyi nasıl yapıyorum?",
    a: "Tasarım onayınızdan sonra ödemeyi Kart (Shopier) veya Havale/EFT ile yapabilirsiniz. İki ödeme seçeneğini de WhatsApp üzerinden paylaşıyoruz.",
  },
];
