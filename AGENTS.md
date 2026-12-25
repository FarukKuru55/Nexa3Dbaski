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
- **Fırçalanmış Çelik / 3D Extruder (Hassas Tezgâh / Slicer Atölyesi)** teması: derin gece çeliği zemin, üst kenarda ince 1px metalik pah yansıması, fırçalanmış gümüş-beyaz tipografi. Palet (`app/globals.css` ile aynı tutulur):
  - `#070B14` zemin, `#0E1524` ikincil yüzey, `#131E2F` yükselen panel/kart yüzeyi.
  - `#E8EEF7` ana metin, `#838EA0` ikincil metin.
  - Çerçeve `rgba(180, 198, 224, 0.12)`, belirgin çizgi `rgba(180, 198, 224, 0.24)`.
  - Ana buton `#DCE4F0` (üzerinde `#070B14` metin), hover `#C7D3E4`.
  - 3D sahne zemini `#0A101D`.
  - Tek teknik vurgu rengi: `#7FA6D1` (yalnızca aktif durumlarda, katman/Z-ekseni göstergesinde ve "Önerilen" etiketinde).
- Tipografi: Tüm sitede yalnızca `Bricolage Grotesque` + teknik rakamlarda `tabular-nums` (serif `Newsreader` kullanılmaz).
- İnce 1px çerçeveler ve logodaki nozul/katman formu tasarım dilini oluşturur.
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
