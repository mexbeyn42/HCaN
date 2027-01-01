# İndirici

Android uygulaması: başka uygulamada **Paylaş > İndir** denince açılır; bağlantıdan MP3 (320 kbps), video, resim veya dosya indirir. Hesap, reklam ve izleme yoktur.

- `Paylas.java` : paylaşınca alttan açılan seçim paneli
- `IndirmeServisi.java` : indirme kuyruğu, bildirimler, yt-dlp seçenekleri (`istek`)
- `DosyaIndir.java` : doğrudan dosya bağlantısı; adres bir sayfaysa ana resmi
- `Kayit.java` : biten dosyayı Müzik / Filmler / Resimler / İndirilenler içindeki `Indirici` klasörüne koyar
- `Uygulama.java` : indirme motorunu hazırlar ve günde bir kez yeniler

## Derleme
```
arac/motor.sh                      # güncel yt-dlp'yi gömer
gradle assembleRelease             # arm64 (güncel telefonlar)
gradle assembleRelease -Pabi=armeabi-v7a   # eski 32 bit telefonlar
```
Çıkan APK `zipalign` ve `apksigner` ile imzalanır. İmza anahtarı depoya konmaz; güncelleme hep aynı anahtarla imzalanır ve `versionCode` artırılır.

## Bilinmesi gerekenler
- YouTube sesi kaynakta yaklaşık 130 kbps'dir; 320 kbps MP3 kaynaktaki kaliteyi korur, üstüne çıkarmaz.
- Motor `youtubedl-android` (GPL-3.0), `yt-dlp` ve `ffmpeg` kullanır. APK dağıtılırsa GPL-3.0 koşulları geçerlidir; Google Play bu tür uygulamaları kabul etmez.
- Yalnızca indirme hakkın olan içerikleri indir.
