# EMİR (4. sınıf ders uygulaması)

Android, iPhone ve bilgisayar tarayıcısında çalışan web uygulaması. Telefona "ana ekrana ekle" ile kurulur.
Adres: https://mexbeyn42.github.io/HCaN/

`uygulama/ayar.js` içindeki Supabase bilgileri boşken üyelik mesajla onaylanır (yerel.js): üye isteğini gönderir, yönetici "Onay" sayfasından kod üretir. Yönetici anahtarı depoda tutulmaz. Supabase bilgileri girilince hesaplar sunucuya taşınır.

- `uygulama/` : uygulamanın kendisi (GitHub Pages'te yayınlanır)
- `supabase/` : üyelik ve kayıtlar için veritabanı kurulumu, yapay zekâ işlevi (`functions/sor`)
- `arac/yayinla.sh` : `uygulama/` klasörünü `gh-pages` dalına gönderip yayınlar
- `arac/ikon.py`, `arac/uret.js` : ikonları, resimleri ve sabit matematik sorularını üretir

## Üyelik kurulumu (bir kez)
1. https://supabase.com adresinde ücretsiz hesap aç, **New project** de.
2. **SQL Editor** > `supabase/kurulum.sql` dosyasının tamamını yapıştır > **Run**.
3. **Authentication > URL Configuration**: *Site URL* ve *Redirect URLs* alanına `https://mexbeyn42.github.io/HCaN/` yaz.
4. **Authentication > Sign In / Providers > Email**: *Confirm email* açık olsun.
5. **Authentication > Emails > SMTP Settings**: kendi e-posta sunucunu gir (ör. Gmail uygulama şifresi veya Brevo).
   Bu yapılmazsa Supabase üyelerine e-posta göndermez.
6. **Authentication > Emails > Templates**:
   - *Confirm signup*, konu: `EMİR: Hesabını doğrula`
     `<p>EMİR hesabını doğrulamak için dokun:</p><p><a href="{{ .ConfirmationURL }}">Hesabımı doğrula</a></p>`
   - *Magic Link* (onay bildirimi olarak kullanılır), konu: `EMİR: Üyeliğin onaylandı`
     `<p>Üyeliğin onaylandı.</p><p><a href="{{ .ConfirmationURL }}">Uygulamaya giriş yap</a></p>`
   - *Reset Password*, konu: `EMİR: Şifre yenileme`
     `<p><a href="{{ .ConfirmationURL }}">Yeni şifre belirle</a></p>`
7. **Project Settings > API**: *Project URL* ve *anon / publishable* anahtarını `uygulama/ayar.js` içine yaz.
8. `arac/yayinla.sh` ile yayınla.
9. Uygulamada kendi e-postanla kayıt ol, doğrula, sonra `supabase/yonetici.sql` içindeki adresi değiştirip SQL Editor'de çalıştır.

Üyelik akışı: kayıt → e-posta doğrulama → yönetici onayı (Üyeler sayfası) → onay e-postası → giriş.

## İletişim ve yapay zekâ (bir kez)
1. **SQL Editor** > `supabase/iletisim-ve-yapay-zeka.sql` dosyasının tamamını yapıştır > **Run**. İletişim bölümü bununla çalışır.
2. https://platform.claude.com adresinde API anahtarı oluştur (ücretlidir; harcama sınırı koy).
3. Supabase > **Edge Functions > Secrets**: adı `ANTHROPIC_API_KEY`, değeri anahtarın. Anahtarı koda, depoya ya da sohbete yazma.
4. **Edge Functions > Deploy a new function > Via Editor**: adı `sor`, içine `supabase/functions/sor/index.ts` dosyasının tamamı.
5. İşlevin ayarlarında **Verify JWT** kapalı olsun (üyelik denetimini işlev kendisi yapar).

Günlük soru sınırı (kişi başı 20, toplam 300) SQL dosyasındaki `kisi_siniri` ve `toplam_sinir` değerleridir. Model, `index.ts` içindeki `MODEL` satırıdır.
