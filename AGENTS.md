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
- Koyu atölye / galeri teması: sıcak mat kömür zemin, hafif yükselen yüzeyler, sıcak kemik beyazı tipografi. Palet (`app/globals.css` ile aynı tutulur):
  - `#111110` zemin, `#181715` ikincil yüzey, `#1F1E1B` kart yüzeyi, `#F2EFE9` metin, `#9D9A93` ikincil metin.
  - Çerçeve `rgba(242,239,233,0.10)`, belirgin çizgi `rgba(242,239,233,0.22)`.
  - Ana buton mat fildişi `#EDE8DF` (üzerinde `#111110` metin), hover `#DCD5C9`.
  - 3D sahne zemini `#161513`.
  - Vurgu: yalnızca "Önerilen" ve aktif renk halkasında sakin bronz/kehribar `#D4A373`.
- İnce 1px çerçeveler; hiyerarşi tipografi ve boşlukla kurulur (Apple / Teenage Engineering çizgisinde sade).
- `GridBackground` ve ızgara dokusu kullanılmaz; lacivert + neon mavi "AI şablonu" görünümüne dönülmez.
- **YASAK:** büyük neon/blur glow topları, Sparkles ikonlu rozetler, gereksiz pill kalabalığı ve klişe AI reklam metinleri.

## Mobil / responsive
- Mobil öncelikli (responsive) tasarım zorunludur.
- Sabit alt çubuklar ile yüzen WhatsApp butonu asla çakışmamalı.

## Dokunulmayacak dosyalar
- `app/not-found.tsx` ve `app/loading.tsx` dosyalarına açıkça istenmedikçe dokunma.

## Bağımlılıklar
- Ekstra npm paketi kurmadan önce mutlaka sor.

## Doğrulama
- Kod değişikliği yaptığın her işin sonunda `npm run build` çalıştır ve TypeScript/build hatası olmadığını doğrula.
