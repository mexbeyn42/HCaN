# TestTer (Android)

Cihaz bilgisi, donanım testi, gizli ayarlar ve sistem temizliği. Kotlin + Jetpack Compose, paket adı `com.tkbilgin.testter` (kod içindeki paket `com.tkbilgin.rontgen`). Bütün veriler uygulamanın içindedir; internet yalnızca mağaza sürümünde, reklam ve satın alma için kullanılır.

Android 7.0 (API 24) ve üstü; `targetSdk` 36. Deneme videoları (`res/raw/v_*`) paketin yaklaşık 11,5 MB'ıdır.

## İki sürüm
- **magaza** (`com.tkbilgin.testter`): reklam ve `omur_boyu` satın alması. Play'e yalnızca bu yüklenir. Kodu `app/src/magaza`.
- **premium** (`com.tkbilgin.testter.premium`): her şey açık; reklam ve ödeme kitaplığı ile internet izni yoktur. Elden kurulur, **Play'e yüklenmez**. Kodu `app/src/premium`.

## Derleme
```
./gradlew testMagazaDebugUnitTest testPremiumDebugUnitTest
./gradlew bundleMagazaRelease      # Play'e yüklenecek .aab
./gradlew assemblePremiumRelease   # Premium .apk
```
İmza için bu klasöre `yukleme.jks` ve `imza.properties` (dosya, parola, takma_ad) konur. İkisi de git'e girmez; kaybetmeyin.

## Yayın sırası
1. **Gizlilik sayfası**: https://www.tkbilgin.com/testter-gizlilik/ (yayında; uygulama ve Play kaydı buraya bağlanır, kaynağı `magaza/gizlilik-tkbilgin.html`). `magaza/app-ads.txt` da sitenin ana dizininde yayında. Sitenin bot kalkanı bu iki adresi engellememeli; yoksa Play ve AdMob sayfaları okuyamaz.
2. **AdMob** (uygulama içi reklam AdSense ile değil AdMob ile olur): uygulamayı ve iki reklam birimini (banner, geçiş) açın, kimlikleri `gradle.properties` içine yazın. Uygulama ve banner kimlikleri yazıldı. Geçiş kimliği boşken geçiş reklamı gösterilmez. Debug derlemesi hep test reklamı kullanır. Reklam görünmüyorsa: Ayarlar ekranının altındaki sürüm yazısına dokununca nedeni (AdMob hata kodu) görünür. *Privacy & messaging* bölümünden GDPR mesajını yayınlayın.
3. Yeniden derleyin, `.aab` dosyasını Play Console'da **Dahili test** kanalına yükleyin.
4. **Ürün**: Play Console > Para kazanma > Tek seferlik ürünler: kimlik `omur_boyu`, fiyatı siz belirleyin, etkinleştirin. Ödeme profili gerekir.
5. Lisans test kullanıcısı ekleyip satın almayı ve geri yüklemeyi deneyin.
6. 2023 sonrası açılan kişisel geliştirici hesaplarında üretimden önce kapalı test (en az 12 kişi, 14 gün) istenir.

Her yüklemede `app/build.gradle.kts` içindeki `versionCode` bir artar. Paket adı ilk yüklemeden sonra değiştirilemez.

## Play Console formları
- **Reklam içerir**: evet. **Reklam kimliği**: evet, reklam amacıyla.
- **Veri güvenliği**: toplanan ve paylaşılan: yaklaşık konum, uygulama etkileşimleri, tanılama, cihaz kimliği (hepsi AdMob; amaç reklam ve analiz; aktarımda şifreli). Google'ın güncel AdMob tablosuyla karşılaştırın.
- **Hedef kitle**: 13 yaş ve üstü. **Kategori**: Araçlar.
- `QUERY_ALL_PACKAGES`, konum, SMS ve kamera izni kullanılmaz. Mikrofon yalnızca testte istenir.
- Sistem temizliği, kullanıcı Shizuku'ya izin verip her uygulama için düğmeye basmadan işlem yapmaz ve yalnızca `Debloat.kt` listesindeki paketlere dokunabilir.

`magaza/`: ikon (kaynağı `ikon.svg`), öne çıkan görsel, örnek ekran görüntüleri ve metinler. Görüntüler örnek verilerle üretilmiştir; yayından önce gerçek telefondan alınanlarla değiştirin.

## Görünüm ve pil
- Simgeler Google Material Symbols Rounded'dır (Apache 2.0); renkli zeminler `arayuz/Ikon.kt` sonundaki `zeminler` tablosundadır.
- Renkler yalnızca `arayuz/Tema.kt` içindeki `Renk`'ten alınır; her rengin aydınlık ve karanlık karşılığı vardır.
- Canlı ölçüm `oku(araMs = …)` ile yapılır: uygulama görünmüyorken durur, pil tasarrufunda üç kat seyrekleşir. Ana ekran bileşeni telefonu uyandırmaz.

## Tanıtım metni
Uygulamadaki **Tanıtım ve kullanım** ile forum konuları tek kaynaktan gelir: `app/src/main/assets/rehber-tr.txt` (İngilizcesi `rehber-en.txt`). Özellik eklenince burayı güncelleyip `python3 magaza/forum/uret.py` çalıştırın. Forum adımları: `magaza/forum/KONU-ACMA.md`. Gizlilik metni `gizlilik-*.txt` ile `magaza/gizlilik-tkbilgin.html` içinde aynı tutulur.

## Simgeler
Ana ekran ve listelerdeki renkli simgeler özgün çizimdir; `python3 arac/simge.py [önizleme.html]` ile `res/drawable/s_*.xml` olarak üretilir. Yeni simge `arac/simge.py` ve `arayuz/Ikon.kt` içindeki `renkli` tablosuna eklenir.

## Modele göre röntgen
Pazar adları `assets/cihaz/` içindedir; `python3 arac/cihaz.py supported_devices.csv` Google Play listesinden yeniden üretir (adres betiğin başında). Çizim tarifleri `veri/Cihazlar.kt` içindeki `bicim` işlevindedir: yeni model için bir satır yeter.
