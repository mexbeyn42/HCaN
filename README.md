# EMİR (4. sınıf ders uygulaması)

- `uygulama/` : ders uygulaması (dersler, sorular, sesli okuma, giriş ekranı)
- `eklenti/` : WordPress eklentisi (üyelik, takip, telefona kurulum)
- `arac/paketle.sh` : WordPress'e yüklenecek `tekbilgin-ders.zip` dosyasını üretir
- `arac/ikon.py` : uygulama ikonlarını logodan üretir
- `arac/uret.js` : resim setini ve sabit matematik sorularını yeniden üretir

## Kurulum
1. WordPress > Eklentiler > Yeni eklenti ekle > Eklenti yükle > `tekbilgin-ders.zip` > Etkinleştir.
2. Soldaki **EMİR** menüsünden yönetici hesabını oluştur.
3. Uygulama `https://siteadresin/ders/` adresinde açılır. Site HTTPS olmalıdır.

Güncellemede `TBD_SURUM` değerini artır; yoksa telefonlar eski dosyaları önbellekten açar.
