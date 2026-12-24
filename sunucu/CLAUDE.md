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
- `forum-eklentileri/` dört forum eklentisi (Etiket: anahtar kelime, Benzer: sekmeli benzer konular, Onek: ön ek ve afiş, Rozet: rozet ve profil); `hazirla.py` paketler. LESS içinde `hsla(var(--xf-…))` yazılmaz, bütün stil dosyası bozulur; `@xf-…` kullanılır.
- `android/chrome/` Chrome tabanlı üç uygulama (`yap.sh`) · `android/bagimsiz/` Chrome'suz sürümler · `logo/` K işareti düzeltilmiş logo

## Durum (24 Aralık 2026)
- Yayında: Chrome tabanlı uygulama 2.2 (önerilen), bağımsız 1.9, yeni logo ve simgeler, dört eklenti, konu sayfası ve çevrim içi tasarımı, alt kısım 4 sütun. Hız puanı 96-100.
- XFSkins/MatchedThreads ve XenGenTr/XGTOnekTasarimlari yalnız pasif; kaldırılmadı, verisi duruyor. Yedek: `~/bilgin-tasima/24aralik-eklenti-oncesi` ve `24aralik-chrome-oncesi`.
- "Sekme başına konu" ayarını kullanıcı 5 yaptı; değiştirilmez.
- Duyuru konuları: 196555 (sabit) ve 196596.
- Denenmedi: gerçek telefonda Chrome bildirimi, reklamın dolması, üye girişiyle konu açma ve profil sayfası.
