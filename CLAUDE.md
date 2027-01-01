# Bilgin

4. sınıf ders uygulaması: sade JS (çerçeve ve derleme yok), Supabase, ince Android sarmalayıcı. Kurulum ve yayın ayrıntıları `README.md` içinde; yalnızca gerekince ilgili bölümünü oku.

- `uygulama/`: uygulama. Dersler `makale-*.js` ve `dersler/`, görünüm `stil.css`, üyelik `uyelik.js`, yönetim `yonetim.js`.
- `supabase/kurulum.sql`: bütün veritabanı. `arac/yayinla.sh`: `gh-pages` dalına yayınlar.
- `indirici/`: ayrı Android uygulaması (müzik, video, dosya indirir; `premium` ve `magaza` sürümleri). Ayrıntı `indirici/README.md`.

## Token tasarrufu
- Kısa ve Türkçe yanıt ver. Yaptığın işi uzun uzun anlatma.
- Büyük dosyaları bütün okuma; önce ara, sonra yalnızca ilgili satırları oku: `sozluk-buyuk.js`, `ikonlar.js`, `harita-veri.js`, `harita2-veri.js`, `supabase.js` (kütüphane), `stil.css`, `kurulum.sql`.
- Bu dosyalarda satırlar çok uzundur; arama çıktısını kısalt (`grep -no '.\{0,80\}kelime.\{0,80\}'`).
- İstenmedikçe alt ajan başlatma, skill veya eklenti kurma.
