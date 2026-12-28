<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Nexa3D Baskı — Proje Kuralları

## Marka
Nexa3D Baskı (nexa3dbaski.com.tr), Samsun merkezli 3D baskı ve kişiye özel portre büst atölyesi.

## Hizmetler ve iş modeli
- **Katalog ürünleri:** Shopier üzerinden satılır (`data/products.json` içindeki `shopierLink`).
- **`/ozel-bust` (kişiye özel portre büst):** Online ödeme YOK. Ön değerlendirme WhatsApp / Instagram DM üzerinden yapılır.
- **`/ozel-tablo` (kişiye özel 3D kabartma HueForge tablo):** 24x24 cm 600 TL (+75 TL mat siyah çerçeve, 20x20 cm 450 TL / 24x32 cm 800 TL), otomatik 4 renkli önizleme + karakter/konsept talep formu (baskı öncesi 4 renkli tasarım onayı).
  - **Ödeme: Kart (Shopier) + Havale/EFT hibrit akış.** Kartla ödeme Shopier üzerinden, alternatif olarak Havale/EFT ile ödeme sunulur. İki yöntem de kullanıcıya açıkça gösterilir.
- Telefon/WhatsApp numarası tek kaynaktan gelir: `data/bust.ts` içindeki `WHATSAPP_NUMBER`. Numarayı başka yere sabit yazma.

## Tasarım dili
- **Lacivert + sıcak krem + antrasit** marka paleti (28.12.2026). Palet `app/globals.css` ile aynı tutulur:
  - `#0B162C` zemin ve ana lacivert, `#132A4F` panel/kart ve hover laciverti, `#0F1E3A` ikincil yüzey.
  - `#F5F1EB` koyu zemindeki ana metin ve açık yüzey, `#AAA59D` ikincil metin.
  - `#1C1C1C` antrasit: açık yüzeydeki metin ve üst duyuru şeridi.
  - Çerçeve `rgba(232, 223, 211, 0.13)`, belirgin çizgi `rgba(232, 223, 211, 0.26)`.
  - Ana buton `#E8DFD3` (üzerinde `#0B162C` metin), hover `#F5F1EB`. Açık yüzeyde lacivert buton, krem metin.
  - 3D sahne zemini `#0A1428`. Vurgu ve odak çizgisi: kum `#D8C6AE` (`sand`); açık yüzeyde `#132A4F`.
  - Açık krem alanlar `.surface-light` sınıfıyla kurulur (yalnızca üst menü); aynı renk sınıfları orada kendiliğinden çevrilir. Büyük içerik panelleri krem/beyaz yapılmaz (göz yoruyor), lacivert geçiş kullanılır.
- **Logo:** Her yerde `app/components/BrandMark.tsx` içindeki SVG (`BrandLogo`). Üst menü 36px mobil / 48px masaüstü, alt bilgi 40px / 52px.
- Tipografi: Tüm sitede yalnızca `Bricolage Grotesque` + teknik rakamlarda `tabular-nums` (serif `Newsreader` kullanılmaz).
- İnce 1px çerçeveler ve baskı katmanı çizgileri tasarım dilini oluşturur.
- `GridBackground` ve ızgara dokusu kullanılmaz.
- **YASAK:** mor-mavi gradient, büyük neon/blur glow topları (`blur-[100px]`), `Sparkles` ikonlu rozetler, her yerde cam efekti, gereksiz pill kalabalığı ve klişe AI reklam metinleri.

## Mobil / responsive
- Mobil öncelikli (responsive) tasarım zorunludur.
- Sabit alt çubuklar ile yüzen WhatsApp butonu asla çakışmamalı.

## Dokunulmayacak dosyalar
- `app/not-found.tsx` ve `app/loading.tsx` dosyalarına açıkça istenmedikçe dokunma.

## Bağımlılıklar
- Ekstra npm paketi kurmadan önce mutlaka sor.

## Doğrulama
- Kod değişikliği yaptığın her işin sonunda `npm run build` çalıştır ve TypeScript/build hatası olmadığını doğrula.
