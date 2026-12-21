-- Ana yöneticiyi belirler. Önce uygulamada kendi e-postanla kayıt ol ve e-postanı doğrula,
-- sonra aşağıdaki adresi kendi adresinle değiştirip Supabase > SQL Editor'de çalıştır.
update public.uye set rol = 'yonetici', durum = 'etkin', sahip = true where eposta = lower('SENIN-ADRESIN@ornek.com');
