<?php
// Hesap: kayıt, giriş, çıkış, e-posta bağlantıları, şifre. Hata kodları uyelik.js'in beklediği kodlardır.
declare(strict_types=1);
defined('BILGIN') || exit;

const COK = 'Çok fazla deneme yapıldı. Biraz sonra yeniden dene.';
function sifreOz(string $s): string { return password_hash($s, PASSWORD_BCRYPT, ['cost' => 10]); }
function sifreUygun(string $s): void {
    if (mb_strlen($s) < 8) throw new Hata('Password should be at least 8 characters.', 'weak_password', 422);
    if (strlen($s) > 72 || str_contains($s, "\0")) throw new Hata('Şifre en çok 72 karakter olabilir (Türkçe harfler 2 sayılır).', 'validation_failed', 422);
}
function oturumAc(string $uye, string $tur = 'giris'): array {
    $j = rastgele(); $s = time();
    // Bu cihazın önceki oturumu kapanır; bir üyenin en çok 30 açık oturumu olur.
    if ($o = oturum()) q('delete from {oturum} where ozet = ?', $o['ozet']);
    q('insert into {oturum} (ozet, uye, tur, acilis, son) values (?, ?, ?, ?, ?)', jetonOz($j), $uye, $tur, $s, $s);
    $k = sutun('select ozet from {oturum} where uye = ? order by acilis desc, ozet = ? desc limit 30', $uye, jetonOz($j)); q('delete from {oturum} where uye = ? and ozet not in (' . yerler($k) . ')', $uye, ...$k);
    q('update {uye} set giris = ? where id = ?', $s, $uye);
    return ['access_token' => $j, 'token_type' => 'bearer', 'user' => kullanici($uye)];
}
function kullanici(string $uye): array { $u = uyeGetir($uye); return ['id' => $u['id'], 'email' => $u['eposta'], 'identities' => [['provider' => 'email']]]; }

/** E-postaya tek kullanımlık bağlantı yollar. Yazı veritabanına değil, yalnız özeti yazılır. */
function baglantiYolla(array $u, string $tur): bool {
    $j = rastgele(); [$sure, $konu, $yazi, $dugme] = [
        'signup' => [86400, 'Bilgin: e-posta adresini doğrula', ["Merhaba {$u['ad']},", 'Bilgin\'e kaydoldun. Hesabını doğrulamak için aşağıdaki düğmeye dokun. Bağlantı 24 saat geçerlidir.', 'Doğruladıktan sonra yönetici üyeliğini onaylayacak ve sana haber vereceğiz.', 'Bu kaydı sen yapmadıysan bu e-postayı sil.'], 'E-postamı doğrula'],
        'recovery' => [3600, 'Bilgin: yeni şifre belirle', ["Merhaba {$u['ad']},", 'Yeni şifre belirlemek için aşağıdaki düğmeye dokun. Bağlantı 1 saat geçerlidir ve bir kez kullanılır.', 'Bunu sen istemediysen bu e-postayı sil; şifren değişmez.'], 'Yeni şifre belirle'],
        'magiclink' => [86400, 'Bilgin: üyeliğin onaylandı', ["Merhaba {$u['ad']},", 'Bilgin üyeliğin onaylandı. Aşağıdaki düğmeyle hemen girebilirsin (24 saat geçerli, bir kez kullanılır).', 'Sonraki girişlerinde nick\'ini ya da e-posta adresini ve şifreni yaz.'], 'Bilgin\'e gir'],
    ][$tur];
    q('delete from {baglanti} where bitis < ? or (uye = ? and tur = ?)', time(), $u['id'], $tur);
    q('insert into {baglanti} (ozet, uye, tur, bitis) values (?, ?, ?, ?)', jetonOz($j), $u['id'], $tur, time() + $sure);
    return postaGonder($u['eposta'], $konu, $yazi, $dugme, siteAdresi() . "#access_token=$j&type=$tur");
}
/** Bir adrese dakikada 1, günlük yığılmayı önlemek için saatte 5; bir bağlantı noktasından saatte 30 e-posta. */
function postaSiniri(string $e): void {
    if (deneme("p:$e", 60) >= 1 || deneme("p:$e", 3600) >= 5 || deneme('q:' . ipSinir(), 3600) >= 30) throw new Hata('email rate limit exceeded', 'over_email_send_rate_limit', 429);
    denemeYaz("p:$e"); denemeYaz('q:' . ipSinir());
}

/** Kayıt bulmacası, saatlik sınır ve reCAPTCHA denetimi (özgünü: emir_bot_engeli). Bulmaca bir kez kullanılır. */
function botEngeli(array $m): void {
    $a = ayarSatir(); $g = (coz($a['gizli'])['g'] ?? '') !== ''; if (!$a['koruma'] && !$g) return; $s = time();
    if (sayi('select count(*) from {uye} where kayit > ?', $s - 3600) >= 60) throw new Hata('emir: cok fazla kayit', 'unexpected_failure', 500);
    $n = q('delete from {bulmaca} where kimlik = ? and zaman between ? and ? and (dogru = 1 or ?)', ms($m, 'bk'), $s - 1800, $s - 3, !$g)->rowCount();
    if (!preg_match('/^[0-9]{1,9}$/D', ms($m, 'bn')) || !str_starts_with(hash('sha256', ms($m, 'bk') . ':' . ms($m, 'bn')), '0000') || $n < 1) throw new Hata('emir: bot korumasi', 'unexpected_failure', 500);
}
/** Birkaç dakikalık e-posta adresi mi? (alt alan adları dahil) */
function geciciPosta(string $e): bool { $d = substr((string) strrchr($e, '@'), 1); foreach (require __DIR__ . '/gecici-posta.php' as $g) if ($d === $g || str_ends_with($d, '.' . $g)) return true; return false; }
function hesapKayit(array $v): array {
    $e = epostaSade(ms($v, 'email')); $s = ms($v, 'password'); $m = is_array($v['data'] ?? null) ? $v['data'] : [];
    if (!epostaMi($e) || geciciPosta($e)) throw new Hata('Unable to validate email address: invalid format', 'email_address_invalid', 400);
    sifreUygun($s); $oz = sifreOz($s); $dogrula = ayar('eposta_dogrulama') !== false;
    if (!kayitAcik()) throw new Hata('Database error saving new user', 'unexpected_failure', 500);
    islem(fn() => botEngeli($m));
    $var_ = satir('select id, eposta, ad, dogrulandi from {uye} where eposta = ?', $e);
    if ($var_ && $var_['dogrulandi'] !== null) return ['user' => ['id' => uuid(), 'email' => $e, 'identities' => []], 'session' => null];
    if ($dogrula) postaSiniri($e);
    // Onaylanmamış adresle yeniden kayıt: son yazılan şifre geçerli olur. Yoksa adresi önceden başkası yazdıysa onun şifresi kalırdı.
    if ($var_) { islem(function () use ($var_, $oz) { q('update {uye} set sifre = ? where id = ? and dogrulandi is null', $oz, $var_['id']); baglantiYolla($var_, 'signup'); }); return ['user' => ['id' => $var_['id'], 'email' => $e, 'identities' => [['provider' => 'email']]], 'session' => null]; }
    $r = ms($m, 'rol'); if (!in_array($r, ['ogrenci', 'ebeveyn', 'ogretmen'], true)) $r = 'ogrenci';
    $id = uuid();
    try {
        islem(function () use ($id, $e, $oz, $m, $r, $dogrula) {
            do { $k = ''; for ($n = 0; $n < 6; $n++) $k .= 'ABCDEFGHJKLMNPRSTUVYZ23456789'[random_int(0, 28)]; } while (varMi('select 1 from {uye} where kod = ?', $k));
            q('insert into {uye} (id, eposta, ad, rol, kod, sifre, dogrulandi, kayit) values (?, ?, ?, ?, ?, ?, ?, ?)', $id, $e, sol(kirp(ms($m, 'ad')), 90), $r, $k, $oz, $dogrula ? null : time(), time());
            profilAc($id, kirp(ms($m, 'nick')));
            if ($sn = sinifNo(ms($m, 'sinif'))) q('update {profil} set sube = ? where uye = ?', "$sn. sınıf", $id);
        });
    } catch (PDOException $x) { if (($x->errorInfo[1] ?? 0) === 1062) throw new Hata('User already registered', 'user_already_exists', 422); throw $x; }
    if ($dogrula) {
        if (!baglantiYolla(['id' => $id, 'eposta' => $e, 'ad' => ilkSoz(ms($m, 'ad'))], 'signup')) { q('delete from {uye} where id = ? and dogrulandi is null', $id); throw new Hata('Error sending confirmation email', 'email_address_not_authorized', 500); }
        return ['user' => kullanici($id), 'session' => null];
    }
    $o = islem(fn() => oturumAc($id)); return ['user' => $o['user'], 'session' => $o];
}
function hesapGiris(array $v): array {
    $e = epostaSade(ms($v, 'email')); $s = ms($v, 'password'); $a = ipSinir(); $yanlis = fn() => new Hata('Invalid login credentials', 'invalid_credentials', 400);
    if ($e === '' || strlen($e) > 191 || $s === '' || strlen($s) > 400) throw $yanlis();
    return kilitle("e:$e", function () use ($e, $s, $a, $yanlis) {
        // Aynı yerden 10, her yerden toplam 40 yanlış şifre; bir bağlantı noktasından 30 yanlış.
        if (deneme("e:$e|$a") >= 10 || deneme("e:$e") >= 40 || deneme("i:$a") >= 30) throw new Hata(COK, 'over_request_rate_limit', 429);
        $u = satir('select id, sifre, dogrulandi from {uye} where eposta = ?', $e);
        if (!sifreDogru($s, $u['sifre'] ?? '')) { denemeYaz("e:$e|$a"); denemeYaz("e:$e"); denemeYaz("i:$a"); throw $yanlis(); }
        if ($u['dogrulandi'] === null) throw new Hata('Email not confirmed', 'email_not_confirmed', 400);
        if (password_needs_rehash($u['sifre'], PASSWORD_BCRYPT, ['cost' => 10])) q('update {uye} set sifre = ? where id = ?', sifreOz($s), $u['id']);
        return islem(fn() => oturumAc($u['id']));
    });
}
/** E-postadaki bağlantı: istemci POST ile getirir, böylece bağlantıyı önden açan e-posta tarayıcıları onu tüketmez. */
function hesapTakas(array $v): array {
    $a = ipSinir(); if (deneme("t:$a") >= 60) throw new Hata(COK, 'over_request_rate_limit', 429);
    return islem(function () use ($v, $a) {
        $b = satir('select ozet, uye, tur from {baglanti} where ozet = ? and bitis > ? for update', jetonOz(ms($v, 'token')), time());
        if (!$b) { denemeYaz("t:$a"); return ['session' => null]; }
        q('delete from {baglanti} where ozet = ?', $b['ozet']);
        q('update {uye} set dogrulandi = coalesce(dogrulandi, ?) where id = ?', time(), $b['uye']); // bağlantı o adrese gittiği için adres de doğrulanmış olur
        return ['session' => oturumAc($b['uye'], $b['tur']), 'type' => $b['tur']];
    });
}
function hesap(string $is, array $v): array {
    switch ($is) {
    case 'kayit': return hesapKayit($v);
    case 'giris': return ['session' => hesapGiris($v)];
    case 'takas': return hesapTakas($v);
    case 'cikis':
        $o = oturum(); if (!$o) return [];
        match (ms($v, 'scope')) { 'others' => q('delete from {oturum} where uye = ? and ozet <> ?', $o['uye'], $o['ozet']), 'global' => q('delete from {oturum} where uye = ?', $o['uye']), default => q('delete from {oturum} where ozet = ?', $o['ozet']) };
        return [];
    case 'sifre':
        $o = oturum(); if (!$o) throw new Hata('Auth session missing!', 'session_not_found', 401);
        // Açık kalmış bir oturumdan şifre değiştirilemez: az önce şifreyle ya da e-posta bağlantısıyla girilmiş olmalı.
        if ($o['acilis'] < time() - 900) throw new Hata('Güvenlik için yeniden giriş yapıp tekrar dene.', 'reauthentication_needed', 403);
        $s = ms($v, 'password'); sifreUygun($s);
        if (sifreDogru($s, (string) deger('select sifre from {uye} where id = ?', $o['uye']))) throw new Hata('New password should be different from the old password.', 'same_password', 422);
        $oz = sifreOz($s);
        islem(function () use ($o, $oz) { q('update {uye} set sifre = ? where id = ?', $oz, $o['uye']); q('delete from {baglanti} where uye = ?', $o['uye']); if ($o['tur'] === 'recovery') q('delete from {oturum} where uye = ? and ozet <> ?', $o['uye'], $o['ozet']); });
        return ['user' => kullanici($o['uye'])];
    case 'yeniden': case 'unuttum':
        // Adres kayıtlı değilse de aynı cevap verilir.
        $e = epostaSade(ms($v, 'email')); if (!epostaMi($e)) throw new Hata('Unable to validate email address: invalid format', 'email_address_invalid', 400);
        postaSiniri($e); $u = satir('select id, eposta, ad, dogrulandi from {uye} where eposta = ?', $e);
        if ($u && ($is === 'unuttum' || $u['dogrulandi'] === null)) { $u['ad'] = ilkSoz($u['ad']); $GLOBALS['sonra'][] = fn() => baglantiYolla($u, $is === 'unuttum' ? 'recovery' : 'signup'); }
        return [];
    case 'onay': // Onay bildirimini yalnız yönetici gönderebilir ve yalnız etkin üyeye.
        $y = ben(); if (!$y || $y['durum'] !== 'etkin' || $y['rol'] !== 'yonetici') throw new Hata('Signups not allowed for otp', 'otp_disabled', 403);
        $u = satir("select id, eposta, ad from {uye} where eposta = ? and durum = 'etkin' and rol <> 'yonetici'", epostaSade(ms($v, 'email'))); $u && $u['ad'] = ilkSoz($u['ad']);
        if (!$u || !baglantiYolla($u, 'magiclink')) throw new Hata('Error sending magic link email', 'email_send_failed', 500);
        return [];
    }
    throw new Hata('Bilinmeyen işlem.', 'PGRST202');
}
