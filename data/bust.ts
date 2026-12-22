// Kişiye özel 3D portre büst hizmeti: tüm içerik tek yerden yönetilir.

export const WHATSAPP_NUMBER = "905466698179";
export const INSTAGRAM_URL = "https://www.instagram.com/nexa3dbaski/";

export const bustImages: { src: string; alt: string }[] = [
  {
    src: "/images/bust.png",
    alt: "Kişiye özel 3D portre büst atölye baskı örnekleri",
  },
];

export type BustFinish = {
  id: string;
  name: string;
  hex: string;
};

export const bustFinishes: BustFinish[] = [
  { id: "beyaz", name: "Beyaz", hex: "#f4f4f2" },
  { id: "krem", name: "Ten Rengi", hex: "#ebd3be" },
  { id: "gri", name: "Gri", hex: "#8d949c" },
  { id: "kil", name: "Kahverengi / Kil", hex: "#9e674d" },
];

export type BustSize = {
  id: string;
  height: string;
  name: string;
  price: number;
  note: string;
  popular?: boolean;
};

export const bustSizes: BustSize[] = [
  {
    id: "15",
    height: "15 cm",
    name: "Küçük Boy",
    price: 1500,
    note: "Kompakt, masaüstü kullanımına ideal.",
  },
  {
    id: "20",
    height: "20 cm",
    name: "Orta Boy",
    price: 2100,
    note: "Yüz detaylarının en net çıktığı ideal ölçü.",
    popular: true,
  },
  {
    id: "25",
    height: "25 cm",
    name: "Büyük Boy",
    price: 3000,
    note: "Vitrinde ve raflarda güçlü bir duruş.",
  },
];

export const formatPrice = (n: number) =>
  `${n.toLocaleString("tr-TR")} TL`;

export const bustReasons = [
  {
    title: "Fotoğraflarınıza özel modelleme",
    desc: "Büstünüz hazır bir kalıptan değil, gönderdiğiniz fotoğraflardan dijital olarak sıfırdan modellenir.",
  },
  {
    title: "Detaylar korunur",
    desc: "Yüz hatları, saç dokusu, mimikler ve gözlük gibi karakteristik detaylar öne çıkarılır.",
  },
  {
    title: "İsme özel kaide",
    desc: "Dilerseniz isim, tarih veya kısa bir mesajla kaideyi tamamen size özgü hale getirebilirsiniz.",
  },
  {
    title: "Sade ve modern görünüm",
    desc: "Ev ve ofis dekoruna kolayca uyum sağlayan, ışığı güzel yakalayan mat ve pürüzsüz yüzey.",
  },
];

export const bustSteps = [
  {
    number: "01",
    title: "Fotoğraflarınızı gönderin",
    desc: "İyi ışık alan, yüz hatlarının net göründüğü 1 adet tam önden ve 1 adet yandan (profil) fotoğraf yeterli.",
  },
  {
    number: "02",
    title: "Ön değerlendirme",
    desc: "Fotoğraflarınızı inceler, size uygun boyutu önerir ve net fiyatı bildiririz.",
  },
  {
    number: "03",
    title: "Modelleme",
    desc: "Büstünüz 3 boyutlu olarak modellenir. Üretime geçmeden önce sürecin durumunu sizinle paylaşırız.",
  },
  {
    number: "04",
    title: "Baskı ve teslimat",
    desc: "Onaylanan model basılır, kontrol edilir ve özenle paketlenerek size ulaştırılır.",
  },
];

export const bustCustomTypes = [
  {
    title: "Çiftli & Mesleki Konsept",
    desc: "İki kişilik portre büstler, mesleğe özel önlük, aksesuar veya temalı kaide detaylarıyla hazırlanır.",
  },
  {
    title: "Evcil Hayvan Figürü",
    desc: "Kedi veya köpeğinizin fotoğrafından, isminin işlendiği özel kaideyle masaüstü figürü üretilir.",
  },
  {
    title: "İsme Özel Kaide",
    desc: "Tüm tekli ve özel çalışmalara kabartma isim, tarih ya da kısa bir not eklenebilir.",
  },
];

export const occasions = [
  "Doğum günü",
  "Yıldönümü",
  "Mezuniyet",
  "Çalışma masası",
  "Evcil hayvan figürü",
  "Çiftli tasarım",
];

export const bustFaqs = [
  {
    q: "Hangi fotoğrafları göndermeliyim?",
    a: "İyi ışık alan, yüzün net göründüğü bir tam önden ve bir yandan (profil) fotoğraf yeterli. Gözlük, sakal veya saç modeli gibi detaylar fotoğrafta görünüyorsa büste de yansıtılır.",
  },
  {
    q: "Hangi boyutu seçmeliyim?",
    a: "Yüz detaylarının en net çıktığı ideal ölçü 20 cm olduğu için çoğunlukla orta boyu öneriyoruz. Masaüstü için 15 cm, vitrin ve raflar için 25 cm tercih edilebilir.",
  },
  {
    q: "Çiftli, evcil hayvan veya farklı konsept tasarımlar yapıyor musunuz?",
    a: "Evet. Tekli portre büstlerin yanı sıra çiftli özel tasarımlar, evcil hayvan figürleri ve konsept modeller de hazırlıyoruz. Fiyat için fotoğraf ve isteğinizle birlikte yazmanız yeterli.",
  },
  {
    q: "Kaideye isim yazdırabilir miyim?",
    a: "Evet, isme özel kaide seçeneği mevcut. Talebinizi mesajınıza eklemeniz yeterli.",
  },
  {
    q: "Sipariş nasıl veriliyor?",
    a: "Sitemizde online ödeme bulunmuyor. Formu doldurup WhatsApp üzerinden bize yazabilir veya Instagram’dan DM gönderebilirsiniz. Ön değerlendirmeden sonra ödeme ve teslimat detaylarını birlikte netleştiriyoruz.",
  },
];

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const defaultBustMessage =
  "Merhaba, kişiye özel 3D portre büst hakkında ön değerlendirme almak istiyorum.";
