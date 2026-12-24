# Sunucu klasörü: çalışma ayarı

## Az token harcama
- Çıktıyı kıs: `| head -40`, `| cut -c1-200`; sayfa kaynağı, şablon ya da günlük bütün hâlde ekrana basılmaz, aranan parça alınır.
- Bir dosya bir kez okunur; büyük dosyada önce `grep -n`, sonra yalnız ilgili satırlar.
- İşler tek komutta toplanır, bağımsız olanlar aynı anda çalışır.
- Ekran görüntüsü yalnız görünüm değişince, küçük ve kırpılmış alınır.
- Ölçüm ve test çıktısı tek satır özet olur; denetimler atlanmaz.
- Alt ajan yalnız kullanıcı isteyince. Ara mesajlar bir iki cümle.
- Bilinen bilgi yeniden araştırılmaz; aşağıdaki "Durum" güncel tutulur.

## Kurallar
- Kullanıcıyla kısa ve sade Türkçe yazılır.
- `main`, `gh-pages`, `uygulama/`, `supabase/` değişmez; yalnız `hcan/tkbilgin-test` dalı.
- Canlıda değişiklikten önce yedek alınır. XenForo çekirdeğine, lisansına ve eklenti telif yazılarına dokunulmaz.
- Şifre, anahtar ve kişisel bilgi depoya yazılmaz.

## Nerede ne var
- `kisisel/` ortak betik (halka, geçiş, renk) · `tek-download/` dosya kartları · `kalkan/` bot koruması ve yönetim paneli
- `seo-reklam/` arama başlıkları (`bolumler.json`) ve reklamlar · `blog-yazar/` forum konularından blog yazısı · `uygulamalar/`, `indir` sayfası ve APK

- `forum-gorunum/` bölüm listesi, alt kısım (`alt.html`; blogun pars-footer-1.php dosyası bundan üretilir), gri simgeler (`gri/`: ad, asıl simgeyle aynı olmalı; yoksa renkli olan görünür) · `giris.html` Bilgin giriş ekranının kopyası (uygulamadaki ekran değişirse yenilenir)
- Dış betikler (reklam, sayaç) `kisisel/on.js` içindeki `tb3` ile ilk dokunuşta ya da 7 saniye sonra iner.

## Durum (24 Aralık 2026)
- İstenen işlerin hepsi yayında: uygulama 1.8, dosya simgeleri, yenileme halkası, panelde konu dosyaları, arama başlıkları, bölüm listesi, alt kısım, hız puanı 95+.
- Duyuru konuları: 196555 (sabit) ve 196596.
- Denenmedi: gerçek telefonda bildirim ve ses, reklamın dolması, Google'ın kendi PageSpeed sayfası.
