# Bilgin (4. sınıf ders uygulaması)

Android, iPhone ve bilgisayar tarayıcısında çalışan web uygulaması. Telefona "ana ekrana ekle" ile kurulur.
Adres: https://mexbeyn42.github.io/HCaN/

`uygulama/ayar.js` içindeki Supabase bilgileri boşken üyelik mesajla onaylanır (yerel.js): üye isteğini gönderir, yönetici "Onay" sayfasından kod üretir. Yönetici anahtarı depoda tutulmaz. Supabase bilgileri girilince hesaplar sunucuya taşınır.

- `uygulama/` : uygulamanın kendisi (GitHub Pages'te yayınlanır)
- `supabase/kurulum.sql` : bütün veritabanı tek dosyada. Yeni projede bir kez çalıştırılır; kurulu olanda yeniden çalıştırmak kayıt silmez.
- `supabase/temizlik.sql` : süresi geçmiş kayıtları siler, tabloları sıkıştırır ve açılan yeri yazar. İstendiğinde çalıştırılır.
- `supabase/dizin.sql` : üyeye göre aramaları hızlandıran dizinler (kurulum.sql içinde de vardır).
- `supabase/functions/bildir` : telefon bildirimi gönderen işlev
- `arac/yayinla.sh` : `uygulama/` klasörünü `gh-pages` dalına gönderip yayınlar
- `arac/paket.js` : yayında betikleri iki pakette birleştirir (seyrek değişen dersler, sık değişen uygulama) ve önbellek özetlerini yazar, betikleri ve stil dosyasını küçültür (`yayinla.sh` çağırır; Node ve internet ister)
- `arac/resim.py` : yayındaki resimleri görüntüyü bozmadan küçültür (`yayinla.sh` çağırır; eklentileri yoksa atlanır)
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
9. Uygulamada kendi e-postanla kayıt ol, doğrula, sonra `supabase/kurulum.sql` dosyasının sonundaki "Ana yönetici" satırını kendi adresinle SQL Editor'de çalıştır.

Üyelik akışı: kayıt → e-posta doğrulama → yönetici onayı (Üyeler sayfası) → onay e-postası → giriş.

## Haritalar
`uygulama/harita-veri.js` dosyası `node arac/harita.js <node_modules>` ile üretilir (turkey-map-react, world-atlas, topojson-client).

## Bot koruması
Koruma açıkken Supabase panelindeki "Add user" düğmesi de reddedilir; üyeyi uygulamadaki Admin > Üyeler bölümünden ekle. Korumayı geçici kapatmak için: `update public.ayar set koruma = false;`

## Uygulama kapalıyken telefon bildirimi (bir kez)
1. **Edge Functions** > **Deploy a new function** > **Via Editor**; ad: `bildir`; `supabase/functions/bildir/index.ts` içeriğini yapıştır > **Deploy function**.
2. İşlevin ayarlarında **Verify JWT** seçeneğini kapat ve kaydet (kimlik denetimi kodun içinde yapılır).
3. Uygulamada **Mesajlar** > **Bildirimleri aç** > **Deneme bildirimi gönder**.

### İftar, kandil ve bayram haberi (bir kez)
1. `supabase/haber.sql` içeriğini SQL Editor'de çalıştır.
2. `bildir` işlevinin kodunu `supabase/functions/bildir/index.ts` ile değiştirip yeniden **Deploy** et.

Dinî günler `uygulama/takvim.js` içindedir; her yıl Diyanet takvimi açıklanınca yeni yılın günleri eklenir.

## Android APK
- `.github/workflows/temizlik.yml` : yayın dalının eski sürümlerini, derleme artıklarını ve GitHub önbelleğini siler. Yalnız elle başlatılır (Actions > Temizlik > Run workflow).
- `android/` : uygulamayı tam ekran açan Android projesi. GitHub Actions ("APK derle") imzasız APK üretir.
- İmzalama depo dışında yapılır (`zipalign`, `apksigner`); imza anahtarı depoya konmaz. Yeni sürümde `versionCode` artırılır, aynı anahtarla imzalanır ve `uygulama/Bilgin.apk` güncellenir.
- 1.1 sürümü yeni bir anahtarla imzalandı; 1.0 kurulu telefonda önce eski uygulama kaldırılır. Doğrulama dosyasında iki parmak izi de durur.
- Adres çubuğunun kalkması için `android/assetlinks.json` dosyası `https://mexbeyn42.github.io/.well-known/assetlinks.json` adresinde yayınlanmalıdır (`mexbeyn42.github.io` deposu, `.nojekyll` dosyasıyla).
