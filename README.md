# EMİR (4. sınıf ders uygulaması)

- `uygulama/` : ders uygulaması (dersler, sorular, sesli okuma, giriş ekranı)
- `eklenti/` : WordPress eklentisi (üyelik, takip, telefona kurulum)
- `arac/paketle.sh` : WordPress'e yüklenecek `tekbilgin-ders.zip` dosyasını üretir
- `arac/ikon.py` : uygulama ikonlarını logodan üretir
- `arac/uret.js` : resim setini ve sabit matematik sorularını yeniden üretir

## Kurulum
1. WordPress > Eklentiler > Yeni eklenti ekle > Eklenti yükle > `tekbilgin-ders.zip` > Etkinleştir.
2. Soldaki **EMİR** menüsünden yönetici hesabını e-posta adresinle oluştur.
   Aynı sayfadaki **Deneme e-postası gönder** ile e-postanın ulaştığını kontrol et (ulaşmıyorsa bir SMTP eklentisi kur).

Üyelik akışı: kayıt → e-posta doğrulama → yönetici onayı (Üyeler sayfası) → onay e-postası → giriş.
3. Uygulama `https://siteadresin/ders/` adresinde açılır. Site HTTPS olmalıdır.

Güncellemede `TBD_SURUM` değerini artır; yoksa telefonlar eski dosyaları önbellekten açar.

## Herkese açık link (GitHub Pages)
Bu adres dersleri açmaz; kapak sayfasını gösterir ve üyelik için `tkbilgin.com/ders` adresine yönlendirir.
`arac/yayinla.sh` `uygulama/` klasörünü `gh-pages` dalına gönderir. GitHub'da **Settings > Pages > Deploy from a branch > gh-pages / (root)** seçilince adres `https://mexbeyn42.github.io/HCaN/` olur. Ücretsiz hesapta depo herkese açık (public) olmalıdır.
