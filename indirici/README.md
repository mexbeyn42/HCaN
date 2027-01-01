# İndirici

Android uygulaması: başka uygulamada **Paylaş > İndir** denince açılır; bağlantıdan ses (12 tür), video (10 tür), resim veya dosya indirir. İndirilenler dosya yöneticisi görünümünde listelenir.

| | Premium (`premium`) | Mağaza (`magaza`) |
|---|---|---|
| Paket adı | `com.tkbilgin.indirici` | `com.tkbilgin.indirme` |
| Dosya | APK | AAB (Google Play) |
| Reklam | yok | AdMob afişi, gelmezse `reklam.json` |
| 4K/2K, kayıpsız ses, 50 öğelik liste | açık | `premium` ürünü satın alınınca |
| YouTube | açık | kapalı (YouTube koşulları, Play kuralları) |
| Motor güncellemesi | uygulama içinden, haftada bir ve Wi-Fi'de | yalnız yeni uygulama sürümüyle |

Ortak kod `app/src/main`, sürüme özel kod `app/src/premium` ve `app/src/magaza` içinde (`Surum.java`).

- `Ekran.java` : açık/koyu görünüm seçimi; renkli simgeler özgün çizim (`node arac/simgeler.js`), menü simgeleri Fluent System Icons (Microsoft, MIT)
- `Bicim.java` : dosya türleri, kaliteler, dönüştürme seçenekleri
- `Paylas.java` : paylaşınca alttan açılan seçim paneli
- `AnaEkran.java`, `Dosyalar.java` : ana sayfa, dosya listesi, ayarlar ve hakkında
- `IndirmeServisi.java` : indirme kuyruğu, bildirimler, yt-dlp ve ffmpeg
- `DosyaIndir.java` : doğrudan dosya bağlantısı; adres bir sayfaysa ana resmi
- `Kayit.java` : biten dosyayı Müzik / Filmler / Resimler / İndirilenler içindeki `Indirici` klasörüne koyar
- `magaza/.../Satis.java`, `Reklam.java`, `PremiumEkran.java` : satın alma, reklam, Premium ekranı
- `app/src/main/assets/*.md`, `Metin.java` : uygulama içi kılavuz ve yasal metinler; değişince `python3 arac/metin.py` site sayfalarını ve forum konusunu (`magaza/forum/konu.txt`) yeniler
- `site/` : www.tkbilgin.com köküne yüklenecek sayfalar (gizlilik, koşullar, lisanslar, `reklam.json`, `app-ads.txt`)
- `magaza/` : mağaza metni, görseller ve Play Console adımları

## Derleme
```
arac/motor.sh                      # güncel yt-dlp'yi gömer (her yeni sürümde çalıştır)
export IMZA_DOSYA=/yol/indirici-imza.jks IMZA_SIFRE_DOSYASI=/yol/indirici-imza-sifre.txt
gradle assemblePremiumRelease      # Premium APK
gradle bundleMagazaRelease -Pabi=arm64-v8a,armeabi-v7a,x86_64 \
  -PadmobUygulama=ca-app-pub-…~… -PadmobAfis=ca-app-pub-…/… -PplayLisans=…
```
İmza anahtarı depoya konmaz; güncelleme hep aynı anahtarla imzalanır ve `versionCode` artırılır. AdMob numaraları verilmezse Google'ın gelir getirmeyen deneme reklamları görünür. `playLisans`: Play Console > Para kazanma kurulumu > Lisanslama anahtarı.

## Bilinmesi gerekenler
- YouTube sesi kaynakta yaklaşık 130 kbps'dir; 320 kbps MP3 ya da FLAC kaynaktaki kaliteyi korur, üstüne çıkarmaz.
- `youtubedl-android` GPL-3.0'dır. Dağıtımda kaynak kodu açık kalmalıdır; kapalı kaynaklı AdMob ve Play Billing kitaplıklarıyla birlikte dağıtım GPL açısından tartışmalıdır.
- Yalnızca indirme hakkın olan içerikleri indir.
