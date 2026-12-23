# Bilgin (4. sınıf ders uygulaması)

Android, iPhone ve bilgisayar tarayıcısında çalışan web uygulaması. Telefona "ana ekrana ekle" ile kurulur.
Adres: https://mexbeyn42.github.io/HCaN/

`uygulama/ayar.js` içindeki Supabase bilgileri boşken üyelik mesajla onaylanır (yerel.js): üye isteğini gönderir, yönetici "Onay" sayfasından kod üretir. Yönetici anahtarı depoda tutulmaz. Supabase bilgileri girilince hesaplar sunucuya taşınır.

- `uygulama/` : uygulamanın kendisi (GitHub Pages'te yayınlanır)
- `supabase/` : üyelik ve kayıtlar için veritabanı kurulumu
- `arac/yayinla.sh` : `uygulama/` klasörünü `gh-pages` dalına gönderip yayınlar
- `arac/paket.js` : yayında bütün betikleri tek dosyada birleştirir ve önbellek özetlerini yazar (`yayinla.sh` çağırır)
- `arac/paylas.js` : konu paylaşım sayfaları ve önizleme resimleri (konu eklenince yeniden çalıştır)
- `arac/ikon.py`, `arac/uret.js` : ikonları, resimleri ve sabit matematik sorularını üretir

## Üyelik kurulumu (bir kez)
1. https://supabase.com adresinde ücretsiz hesap aç, **New project** de.
2. **SQL Editor** > `supabase/kurulum.sql` dosyasının tamamını yapıştır > **Run**.
3. **Authentication > URL Configuration**: *Site URL* ve *Redirect URLs* alanına `https://mexbeyn42.github.io/HCaN/` yaz.
4. **Authentication > Sign In / Providers > Email**: *Confirm email* açık olsun.
5. **Authentication > Emails > SMTP Settings**: kendi e-posta sunucunu gir (ör. Gmail uygulama şifresi veya Brevo).
   Bu yapılmazsa Supabase üyelerine e-posta göndermez.
6. **Authentication > Emails > Templates**:
   - *Confirm signup*, konu: `Bilgin: Hesabını doğrula`
     `<p>Bilgin hesabını doğrulamak için dokun:</p><p><a href="{{ .ConfirmationURL }}">Hesabımı doğrula</a></p>`
   - *Magic Link* (onay bildirimi olarak kullanılır), konu: `Bilgin: Üyeliğin onaylandı`
     `<p>Üyeliğin onaylandı.</p><p><a href="{{ .ConfirmationURL }}">Uygulamaya giriş yap</a></p>`
   - *Reset Password*, konu: `Bilgin: Şifre yenileme`
     `<p><a href="{{ .ConfirmationURL }}">Yeni şifre belirle</a></p>`
7. **Project Settings > API**: *Project URL* ve *anon / publishable* anahtarını `uygulama/ayar.js` içine yaz.
8. `arac/yayinla.sh` ile yayınla.
9. Uygulamada kendi e-postanla kayıt ol, doğrula, sonra `supabase/yonetici.sql` içindeki adresi değiştirip SQL Editor'de çalıştır.

Üyelik akışı: kayıt → e-posta doğrulama → yönetici onayı (Üyeler sayfası) → onay e-postası → giriş.

## İletişim (bir kez)
**SQL Editor** > `supabase/iletisim.sql` dosyasının tamamını yapıştır > **Run**.

"Sor Bilgin" kurulum istemez: cevapları `uygulama/yardimci.js` cihazda, ders notlarından ve sözlükten bulur.

## Profil ve yönetici paneli (bir kez)
**SQL Editor** > `supabase/profil.sql` dosyasının tamamını yapıştır > **Run**.

## Anne, baba, öğretmen bağlama (bir kez)
**SQL Editor** > `supabase/bag.sql` dosyasının tamamını yapıştır > **Run**.

## Üye şifresi, hesap bilgileri ve duyuru (bir kez)
**SQL Editor** > `supabase/panel.sql` dosyasının tamamını yapıştır > **Run**.

## Haritalar
`uygulama/harita-veri.js` dosyası `node arac/harita.js <node_modules>` ile üretilir (turkey-map-react, world-atlas, topojson-client).

## Sitede geçirilen süre ve ziyaretçi sayısı (bir kez)
**SQL Editor** > `supabase/sayac.sql` dosyasının tamamını yapıştır > **Run**.

## Mesajlaşma ve bot koruması (bir kez)
**SQL Editor** > `supabase/mesaj-koruma.sql` dosyasının tamamını yapıştır > **Run**.
Koruma açıkken Supabase panelindeki "Add user" düğmesi de reddedilir; üyeyi uygulamadaki Panel > Üyeler bölümünden ekle. Korumayı geçici kapatmak için: `update public.ayar set koruma = false;`

## Ek bilgiler, doğum günü ve canlı takip (bir kez)
**SQL Editor** > `supabase/sosyal.sql` dosyasının tamamını yapıştır > **Run**.

## Üyeler listesi ve dosya gönderme (bir kez)
**SQL Editor** > `supabase/uyeler-dosya.sql` dosyasının tamamını yapıştır > **Run**.
`sosyal.sql` ya da `mesaj-koruma.sql` yeniden çalıştırılırsa bu dosyayı da ardından yeniden çalıştır.

## Şu an sitede ekranı (bir kez)
**SQL Editor** > `supabase/canli.sql` dosyasının tamamını yapıştır > **Run**.

## Uygulama kapalıyken telefon bildirimi (bir kez)
1. **SQL Editor** > `supabase/bildirim.sql` > **Run**.
2. **Edge Functions** > **Deploy a new function** > **Via Editor**; ad: `bildir`; `supabase/functions/bildir/index.ts` içeriğini yapıştır > **Deploy function**.
3. İşlevin ayarlarında **Verify JWT** seçeneğini kapat ve kaydet (kimlik denetimi kodun içinde yapılır).
4. Uygulamada **Mesajlar** > **Bildirimleri aç** > **Deneme bildirimi gönder**.

## İstek bölümü ve görüntülenme sayaçları (bir kez)
**SQL Editor** > `supabase/istek.sql` > **Run**.

## Android APK
- `supabase/yonetim.sql` : yönetici panelinin **Yetkiler**, **Karşılama** ve **Güvenlik** sekmeleri. Bütün SQL dosyalarından sonra bir kez çalıştırılır; `mesaj-koruma.sql` yeniden çalıştırılırsa ardından bu da yeniden çalıştırılır (Google doğrulaması kayıt tetikleyicisindedir). Google anahtarları panelden girilir; gizli anahtar yalnız veritabanında durur, depoya konmaz.
- `supabase/sunucu.sql` : paneldeki **Sunucu durumu** sayfası (veritabanı ve dosya deposu boyutu, kayıt sayıları). `yonetim.sql`'den sonra bir kez çalıştırılır; hiçbir kaydı değiştirmez.
- `supabase/bakim.sql` : üyelerin profil resimlerinin birbirine görünmesi (`emir_foto`). `sunucu.sql`'den sonra bir kez çalıştırılır; çalıştırmak hiçbir şey silmez.
- `supabase/alan.sql` : Admin'deki **Supabase alanı** ve **Temizlik** sayfaları (`emir_alan`, `emir_temizlik`). `bakim.sql`'den sonra bir kez çalıştırılır; çalıştırmak hiçbir şey silmez.
- `supabase/nick.sql` : herkese tek bir nick (yoksa ilk ad; uygulama sahibine HCaN), listelerde nick, nick ile giriş (`emir_nick`). `alan.sql`'den sonra bir kez çalıştırılır; hiçbir şey silmez. `yonetim.sql`, `canli.sql` ya da `bag.sql` yeniden çalıştırılırsa ardından bu dosya da yeniden çalıştırılır.
- `.github/workflows/temizlik.yml` : yayın dalının eski sürümlerini, derleme artıklarını ve GitHub önbelleğini siler. Yalnız elle başlatılır (Actions > Temizlik > Run workflow).
- `android/` : uygulamayı tam ekran açan Android projesi. GitHub Actions ("APK derle") imzasız APK üretir.
- İmzalama depo dışında yapılır (`zipalign`, `apksigner`); imza anahtarı depoya konmaz. Yeni sürümde `versionCode` artırılır, aynı anahtarla imzalanır ve `uygulama/Bilgin.apk` güncellenir.
- 1.1 sürümü yeni bir anahtarla imzalandı; 1.0 kurulu telefonda önce eski uygulama kaldırılır. Doğrulama dosyasında iki parmak izi de durur.
- Adres çubuğunun kalkması için `android/assetlinks.json` dosyası `https://mexbeyn42.github.io/.well-known/assetlinks.json` adresinde yayınlanmalıdır (`mexbeyn42.github.io` deposu, `.nojekyll` dosyasıyla).
