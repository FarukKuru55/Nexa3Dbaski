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
- **`/ozel-tablo` (kişiye özel 3D kabartma HueForge tablo):** 15x20 cm 550 TL / 20x20 cm 650 TL / 18x24 cm 750 TL (önerilen); sitede "550 TL'den başlayan" diye geçer. Çerçeve ve stand sitede gösterilmez, soran müşteriye WhatsApp'tan teklif edilir (29.12.2026). Otomatik 4 renkli önizleme + karakter/konsept talep formu (baskı öncesi 4 renkli tasarım onayı).
  - **Ödeme: Kart (Shopier) + Havale/EFT hibrit akış.** Kartla ödeme Shopier üzerinden, alternatif olarak Havale/EFT ile ödeme sunulur. İki yöntem de kullanıcıya açıkça gösterilir.
- **Kargo ve teslim:** Tüm ürünlerde kargo ücretsiz, fiyatlar sabit. Büst, 3D model onayından sonra 3–5 iş gününde, yoğun dönemde 5–7 iş gününde kargoya verilir (`data/bust.ts` içindeki `BUST_LEAD_TIME`).
- E-posta: `info@nexa3dbaski.com.tr` posta kutusu henüz aktif değil; kullanıcı açıldığını söyleyene kadar sitede gösterilmez. İletişim yolları WhatsApp ve Instagram.
- Telefon/WhatsApp numarası tek kaynaktan gelir: `data/bust.ts` içindeki `WHATSAPP_NUMBER`. Numarayı başka yere sabit yazma.

## Tasarım dili
- **Yön: Kil ve Keten** (28.12.2026). Sevdiklerine hediye arayan ziyaretçi için sıcak, modern ve diri bir atölye dili. Tozlu, soluk kahverengi olmamalı.
- **Bütün renkler yalnızca `app/globals.css` değişkenlerinde durur; bileşenlere renk kodu yazılmaz** (filament renkleri ve WhatsApp yeşili hariç). Saydam tonlar `rgb(var(--glow) / 0.4)` biçiminde, 3D sahnelerde `cssColor()` ile okunur.
- Bütün sayfalar bu palettedir (Faz 2, 28.12.2026); ton kullanıcı tarafından onaylandı, değiştirilmez. Varsayılan değerler `@theme` / `:root` içindedir, sayfaya ayrıca tema vermek gerekmez.
  - Varsayılan (keten): zemin `#E1CCB0`, kart `#ECDCC5`, metin `#2B1A12`, ikincil metin `#5E4434`, ana buton `#A63F1C` (üzerinde `#FFF3E4`).
  - `.tema-kil` (3D büst sahnesi ve fiyat paneli): `#7C412A` ve sıcak ışık geçişi, metin `#FFF3E3`, ana buton `#FBEAD2`.
  - `.tema-koyu` (duyuru şeridi, alt bilgi): `#44261A`, metin `#FBECD9`.
  - Büyük içerik panelleri beyaz ya da açık krem yapılmaz (göz yoruyor).
- **Logo:** Her yerde `app/components/BrandMark.tsx` içindeki SVG (`BrandLogo`). Üst menü 36px mobil / 48px masaüstü, alt bilgi 40px / 52px.
- Tipografi: Tüm sitede yalnızca `Bricolage Grotesque` + teknik rakamlarda `tabular-nums` (serif `Newsreader` kullanılmaz).
- İnce 1px çerçeveler ve baskı katmanı çizgileri tasarım dilini oluşturur.
- **3D büst:** `public/models/bust-pla.glb` (300 bin üçgen, Meshopt; yükleyici `lib/three-kit.ts` içindeki `createLoader`). 27 MB ham dosya `kaynak/` klasöründedir ve git'e girmez; model `node scripts/buest-hazirla.mjs kaynak/bust-ham.glb public/models/bust-pla.glb` ile yeniden üretilir. Varsayılan renk Ten Rengi / Krem `#E2C7A8`, ana ışık 50–60° yandan gelir, ön dolgu kısıktır. Ana sayfa 3D görünümle açılır.
- Çizgi film gibi duran SVG çizim kullanılmaz; görseller fotoğraf ya da kendi modelimizin çekimi olur.
- Hitap her yerde "siz". Dokunma alanı en az 44px. Büst adımları: Kimin için? → Boy ve renk → Gönderim.
- Izgara dokusu, Z ekseni cetveli, teknik ölçü etiketleri (0.12mm gibi), dev arka plan yazısı ve ürün fotoğrafının üstüne renk katmanı kullanılmaz. 3D büstteki tel kafes yalnızca düğmeyle açılır.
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
