<?php
// Uygulamanın çağırdığı işlemler (özgünü: supabase/kurulum.sql). Her işlem önce kimin çağırdığına ve yetkisine bakar.
declare(strict_types=1);
defined('BILGIN') || exit;

const KAPANMIS = 'Oturumun kapanmış. Yeniden giriş yap.', BILINMEYEN = 'Bilinmeyen işlem.';
const KANLAR = ['', 'A Rh+', 'A Rh-', 'B Rh+', 'B Rh-', 'AB Rh+', 'AB Rh-', '0 Rh+', '0 Rh-'];
/** Girişsiz de çağrılabilenler; kalanlar oturum ister. */
const HERKESE = ['emir', 'emir_ayar', 'emir_bot', 'emir_koruma', 'emir_nick', 'emir_sayac', 'emir_ziyaret'];
const UYEYE = ['emir_aile', 'emir_alan', 'emir_bag', 'emir_begeni', 'emir_bildirim', 'emir_canli', 'emir_ek', 'emir_foto', 'emir_giris', 'emir_goruntu', 'emir_haber', 'emir_istek', 'emir_mufredat', 'emir_ozellik', 'emir_panel', 'emir_profil', 'emir_rehber', 'emir_rozet', 'emir_sohbet', 'emir_sosyal', 'emir_sunucu', 'emir_temizlik', 'emir_uye', 'emir_yonet', 'emir_yorum'];

function ayarSatir(): array { return tur(satir('select * from {ayar} where tek = 1') ?? throw new RuntimeException('ayar satiri yok'), 'kayit ozel koruma dosya'); }
function kayitAcik(): bool { return (bool) deger('select kayit from {ayar} where tek = 1'); }

function emir(string $i, array $v): mixed {
    if ($i === 'acik') return ['acik' => kayitAcik()];
    $u = ben(); $hedef = no($v);
    if (!$u) etkinDegil(KAPANMIS);
    if ($i === 'ben') return benim($u['id']) + ['acik' => kayitAcik()];
    if ($u['durum'] !== 'etkin') etkinDegil();
    $yon = $u['rol'] === 'yonetici'; $simdi = time();
    switch ($i) {
    case 'nabiz':
        $f = $simdi - sayi('select son from {uye} where id = ? for update', $u['id']);
        if ($f > 0) q('update {uye} set son = ? where id = ?', $simdi, $u['id']);
        $sure = $f > 0 && $f <= 90 && (tam($v, 'c') ?? 0) === 1 ? $f : 0; $dinle = max(0, min(90, tam($v, 'd') ?? 0)); $cevap = max(0, min(200, tam($v, 's') ?? 0));
        if ($sure + $dinle + $cevap > 0) q('insert into {gun} (uye, gun, sn, dinle, soru) values (?, ?, ?, ?, ?) on duplicate key update sn = sn + ?, dinle = dinle + ?, soru = soru + ?', $u['id'], gunYaz(), $sure, $dinle, $cevap, $sure, $dinle, $cevap);
        return ['rol' => $u['rol'], 'durum' => $u['durum']];
    case 'test':
        $n = tam($v, 'n') ?? 0; $d = tam($v, 'd') ?? -1;
        if (!preg_match('/^[0-9a-f]{24}$/D', ms($v, 'k')) || $n < 1 || $n > 200 || $d < 0 || $d > $n) throw new Hata('Geçersiz sonuç.');
        q('insert into {sonuc} (uye, kimlik, ad, dogru, soru, zaman) values (?, ?, ?, ?, ?, ?) on duplicate key update id = id', $u['id'], ms($v, 'k'), sol(ms($v, 'ad'), 60), $d, $n, $simdi);
        return nesne();
    case 'ilerleme-al': return ['v' => deger('select ilerleme from {uye} where id = ?', $u['id'])];
    case 'ilerleme-yaz':
        $x = m($v, 'v'); if ($x === null || mb_strlen($x) > 400000 || !json_decode($x) instanceof stdClass) throw new Hata('Geçersiz ilerleme.');
        q('update {uye} set ilerleme = ?, oz_konu = ?, oz_oyun = ?, oz_galip = ?, oz_cesit = ? where id = ?', $x, ...[...rozetSay($x), $u['id']]);
        return nesne();
    case 'ozet': return ['o' => ozet([$u['id']])[0]];
    case 'bagla':
        $h = $hedef !== null && $yon ? uyeGetir($hedef) : $u;
        if (!$h || $h['rol'] !== 'ogrenci') throw new Hata('Takip kodu yalnızca öğrenci hesabına eklenir.');
        $t = deger("select id from {uye} where kod = ? and rol in ('ogretmen', 'ebeveyn') and durum = 'etkin'", mb_strtoupper(kirp(ms($v, 'kod'))));
        if ($t === null) throw new Hata('Bu kod bulunamadı. Harfleri kontrol et.');
        q('insert into {bag} (takipci, ogrenci) values (?, ?) on duplicate key update takipci = takipci', $t, $h['id']);
        return benim($u['id']);
    case 'bag-kaldir': q('delete from {bag} where takipci = ? and ogrenci = ?', $hedef, $u['id']); return benim($u['id']);
    case 'hesap-sil':
        if ($u['sahip']) throw new Hata('Bu hesap silinemez.');
        uyeSil($u['id']); return nesne();
    case 'uyeler':
        $l = $yon ? sutun('select id from {uye}') : (in_array($u['rol'], ['ogretmen', 'ebeveyn'], true) ? sutun('select ogrenci from {bag} where takipci = ?', $u['id']) : []);
        $o = ozet($l); if (!$yon) foreach ($o as &$x) $x['kad'] = '';
        return ['l' => $o, 'simdi' => $simdi, 'acik' => kayitAcik()];
    case 'uye':
        if (!($yon || in_array($u['rol'], ['ogretmen', 'ebeveyn'], true) && bagliMi($u['id'], $hedef))) yetkisiz('Bu üyeyi görme yetkin yok.');
        $o = $hedef === null ? null : (ozet([$hedef])[0] ?? null); if (!$o) throw new Hata('Üye bulunamadı.');
        if (!$yon) $o['kad'] = '';
        $g = array_column(satirlar('select gun, sn, dinle, soru from {gun} where uye = ? and gun >= ?', $hedef, gunYaz(6)), null, 'gun'); $gunler = [];
        for ($k = 0; $k < 7; $k++) { $x = $g[gunYaz($k)] ?? []; $gunler[] = ['gun' => gunYaz($k), 'sn' => $x['sn'] ?? 0, 'dinle' => $x['dinle'] ?? 0, 'soru' => $x['soru'] ?? 0]; }
        return ['uye' => $o, 'simdi' => $simdi, 'gunler' => $gunler, 'ilerleme' => deger('select ilerleme from {uye} where id = ?', $hedef),
            'testler' => satirlar('select id, ad, dogru, soru, zaman from {sonuc} where uye = ? order by id desc limit 20', $hedef), 'baglar' => $yon ? benim($hedef)['uye']['baglar'] : []];
    case 'kayit-ayar':
        if (!$yon) yetkisiz();
        q('update {ayar} set kayit = ? where tek = 1', (tam($v, 'acik') ?? 0) === 1); return ['acik' => kayitAcik()];
    case 'onay': case 'uye-duzenle': case 'uye-sil':
        if (!$yon) yetkisiz();
        $h = uyeGetir($hedef); if (!$h) throw new Hata('Üye bulunamadı.');
        // Sahip hesabına kimse, yönetici hesaplarına yalnızca sahip dokunabilir.
        if ($h['sahip'] || $h['id'] === $u['id'] || $h['rol'] === 'yonetici' && !$u['sahip']) yetkisiz('Bu hesabı değiştirme yetkin yok.');
        if ($i === 'uye-sil') { uyeSil($h['id']); return nesne(); }
        if ($i === 'onay') {
            if ($h['durum'] !== 'bekliyor' || $h['dogrulandi'] === null) throw new Hata('Bu üye onay beklemiyor.');
            q("update {uye} set durum = 'etkin' where id = ?", $h['id']); return ['eposta' => $h['eposta']];
        }
        $r = ms($v, 'rol'); $d = ms($v, 'durum'); $x = sol(kirp(ms($v, 'ad')), 90);
        if (!in_array($r, ['ogrenci', 'ebeveyn', 'ogretmen', 'yonetici'], true) || !in_array($d, ['bekliyor', 'etkin', 'askida'], true) || $x === '') throw new Hata('Geçersiz bilgi.');
        if ($r === 'yonetici' && !$u['sahip']) yetkisiz('Yönetici atama yetkisi yalnızca ana yöneticide.');
        q('update {uye} set rol = ?, durum = ?, ad = ? where id = ?', $r, $d, $x, $h['id']);
        if ($r !== $h['rol']) q('delete from {bag} where takipci = ? or ogrenci = ?', $h['id'], $h['id']);
        return $d === 'etkin' && $h['durum'] === 'bekliyor' ? ['eposta' => $h['eposta']] : nesne();
    }
    throw new Hata(BILINMEYEN);
}

function emir_aile(string $i, array $v): mixed {
    $u = etkin(); $kim = no($v) ?? $u['id'];
    // Yalnızca kendisi, yönetici ve o kişiyle bağlantılı olanlar görür.
    if (!($kim === $u['id'] || $u['rol'] === 'yonetici' || bagliMi($u['id'], $kim) || bagliMi($kim, $u['id']))) yetkisiz('Bu bilgileri görme yetkin yok.');
    return ['l' => turler(satirlar("select t.id, t.ad, t.rol, b.iliski, b.takipci = ? as ogrencisi, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto
        from {bag} b join {uye} t on t.id = if(b.takipci = ?, b.ogrenci, b.takipci) left join {profil} p on p.uye = t.id
        where (b.takipci = ? or b.ogrenci = ?) and t.durum = 'etkin' order by t.ad " . ADSIRA . ', t.id', $kim, $kim, $kim, $kim), 'ogrencisi')];
}

function emir_ayar(string $i, array $v): mixed {
    $a = ayarSatir(); $u = ben(); $site = coz($a['site']); $gizli = coz($a['gizli']);
    if ($i === 'al') return ['site' => nesne($site), 'kayit' => $a['kayit'], 'bot' => ($gizli['g'] ?? '') !== '' ? ($site['g'] ?? '') : '', 'benim' => $u ? izinlerim($u['id']) : null]; // gizli anahtar asla gönderilmez
    if (!$u || $u['durum'] !== 'etkin') etkinDegil(); if ($u['rol'] !== 'yonetici') yetkisiz();
    if ($i === 'site') {
        foreach (['baslik' => 90, 'metin' => 600, 'bakimyazi' => 600] as $k => $n) if (array_key_exists($k, $v)) $site[$k] = sol(kirp(ms($v, $k)), $n);
        if (array_key_exists('bakim', $v)) $site['bakim'] = ms($v, 'bakim') === '1';
    } elseif ($i === 'bot') {
        if (ms($v, 'g') === '') unset($site['g'], $gizli['g']);
        else {
            if (!preg_match('/^[A-Za-z0-9_-]{30,60}$/D', ms($v, 'g')) || !preg_match('/^[A-Za-z0-9_-]{30,60}$/D', ms($v, 's')) || ms($v, 'g') === ms($v, 's')) throw new Hata('İki anahtarı da Google sayfasından eksiksiz kopyala.');
            $site['g'] = ms($v, 'g'); $gizli['g'] = ms($v, 's');
        }
    } elseif ($i === 'bot-gec') { q('update {bulmaca} set dogru = 1 where kimlik = ?', ms($v, 'k')); return nesne(); } // yöneticinin panelden eklediği üye
    else throw new Hata(BILINMEYEN);
    q('update {ayar} set site = ?, gizli = ? where tek = 1', json(nesne($site)), json(nesne($gizli)));
    return nesne();
}

function emir_bag(string $i, array $v): mixed {
    $kim = no($v); $x = ms($v, 'iliski'); $u = ben();
    if (!$u || $u['durum'] !== 'etkin' || $u['rol'] !== 'yonetici') yetkisiz();
    if ($i === 'liste') return ['l' => satirlar('select a.id as takipci, a.ad as tad, a.rol as trol, s.id as ogrenci, s.ad as oad, b.iliski from {bag} b join {uye} a on a.id = b.takipci join {uye} s on s.id = b.ogrenci
        where b.takipci = ? or b.ogrenci = ? order by a.ad ' . ADSIRA . ', s.ad ' . ADSIRA . ', a.id', $kim, $kim)];
    $o = uyeGetir(no($v, 'ogrenci')); $t = uyeGetir(no($v, 'takipci'));
    if ($i === 'kaldir') { q('delete from {bag} where takipci = ? and ogrenci = ?', $t['id'] ?? '', $o['id'] ?? ''); return nesne(); }
    if ($i !== 'ekle') throw new Hata(BILINMEYEN);
    if (!$o || $o['rol'] !== 'ogrenci') throw new Hata('Bağlanacak öğrenci bulunamadı.');
    if (!$t || $t['rol'] === 'ogrenci') throw new Hata('Takip eden kişi veli, öğretmen ya da yönetici olmalı.');
    if ($t['durum'] !== 'etkin') throw new Hata('Önce bu kişinin üyeliğini onayla.');
    if (!in_array($x, ['Anne', 'Baba', 'Öğretmen', 'Diğer yakını'], true)) throw new Hata('Kim olduğunu seç.');
    q('insert into {bag} (takipci, ogrenci, iliski) values (?, ?, ?) on duplicate key update iliski = ?', $t['id'], $o['id'], $x, $x);
    return nesne();
}

function emir_begeni(string $i, array $v): mixed {
    $u = etkin(); $k = ms($v, 'konu');
    if (preg_match('/^[a-z0-9_-]{1,60}$/D', $k)) {
        if ($i === 'begen' && sayi('select count(*) from {begeni} where uye = ?', $u['id']) < 1000) q('insert into {begeni} (uye, konu) values (?, ?) on duplicate key update uye = uye', $u['id'], $k);
        elseif ($i === 'geri') q('delete from {begeni} where uye = ? and konu = ?', $u['id'], $k);
    }
    return ['l' => nesne(array_column(satirlar('select konu, count(*) as n from {begeni} group by konu'), 'n', 'konu')), 'ben' => sutun('select konu from {begeni} where uye = ?', $u['id'])];
}

/** Üyenin cihazını kaydeder. "plan": iftar, kandil ve bayram haberinin saatleri (yazıları ve üyenin yeri sunucuya gelmez). */
function emir_bildirim(string $i, array $v): mixed {
    $u = etkin(); $a = ms($v, 'e'); $oz = hash('sha256', $a); $simdi = time();
    if ($i === 'abone') {
        // Yalnızca bilinen bildirim servislerinin adresleri kabul edilir.
        if (!cihazMi($a) && (mb_strlen($a) > 600 || !preg_match('#^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[!-~]*$#D', $a))) throw new Hata('Bu cihazın bildirim servisi desteklenmiyor.');
        q("insert into {push_abone} (adres_oz, adres, uye, zaman, plan) values (?, ?, ?, ?, '[]') on duplicate key update uye = ?, zaman = ?", $oz, $a, $u['id'], $simdi, $u['id'], $simdi);
        $kal = sutun('select adres_oz from {push_abone} where uye = ? order by zaman desc, adres_oz = ? desc limit 5', $u['id'], $oz);
        q('delete from {push_abone} where uye = ? and adres_oz not in (' . yerler($kal) . ')', $u['id'], ...$kal);
    } elseif ($i === 'plan') {
        if (!is_array($v['z'] ?? null) || !array_is_list($v['z'])) return nesne();
        $z = []; foreach ($v['z'] as $x) { $x = metinYap($x) ?? ''; if (preg_match('/^[0-9]{10}$/D', $x) && (int) $x >= $simdi && (int) $x <= $simdi + 3456000) $z[(int) $x] = 1; }
        $z = array_keys($z); sort($z); $z = array_slice($z, 0, 200);
        q('update {push_abone} set plan = ?, plan_ilk = ? where adres_oz = ? and uye = ?', json($z), $z[0] ?? null, $oz, $u['id']);
    } elseif ($i === 'birak') q('delete from {push_abone} where adres_oz = ? and uye = ?', $oz, $u['id']);
    return nesne();
}

/** Google reCAPTCHA: işareti sunucu Google'a sorar; onaylanan bulmaca kayıtta bir kez kullanılır. */
function emir_bot(string $k, string $t): mixed {
    $s = (string) (coz(ayarSatir()['gizli'])['g'] ?? ''); if ($s === '') return ['tamam' => true];
    if (!preg_match('/^[A-Za-z0-9_-]{20,6000}$/D', $t)) throw new Hata('Robot olmadığını göster.');
    // Her bulmacayla en çok 3 kez sorulabilir.
    if (q('update {bulmaca} set deneme = deneme + 1 where kimlik = ? and dogru = 0 and deneme < 3 and zaman > ?', $k, time() - 1800)->rowCount() < 1) throw new Hata('Doğrulamanın süresi doldu. Sayfayı yenile.');
    $c = curl_init('https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query(['secret' => $s, 'response' => $t]), CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_PROTOCOLS_STR => 'https']);
    $r = curl_exec($c); if (!is_string($r) || curl_getinfo($c, CURLINFO_RESPONSE_CODE) !== 200) throw new Hata('Google doğrulamasına ulaşılamadı. Biraz sonra yeniden dene.');
    if ((coz($r)['success'] ?? false) !== true) return ['tamam' => false];
    q('update {bulmaca} set dogru = 1 where kimlik = ?', $k); return ['tamam' => true];
}
function botAdi(string $ua): string {
    foreach (['googlebot|google-inspection|googleother|lighthouse' => 'Google', 'bingbot|bingpreview' => 'Bing', 'yandex' => 'Yandex', 'applebot' => 'Apple', 'duckduck' => 'DuckDuckGo', 'gptbot|chatgpt|oai-search' => 'OpenAI', 'claudebot|claude-|anthropic' => 'Claude', 'perplexity' => 'Perplexity',
        'facebookexternal|meta-external' => 'Meta', 'pinterest' => 'Pinterest', 'petalbot' => 'Petal', 'ahrefs|semrush|dotbot|mj12' => 'SEO robotu', 'bot\b|crawl|spider|slurp|headless|preview|python-|curl/|wget' => 'Robot'] as $k => $ad) if (preg_match("#$k#", strtolower($ua))) return $ad;
    return '';
}

/** Çevrim içi üyeler. Gizlenen üyeyi yalnızca sahip görür. Toplam süre yalnızca yöneticiye gider. Mesaj içeriği hiç gitmez. */
const GORULME = 'greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0))';
function emir_canli(): mixed {
    $u = etkin(); $yon = $u['rol'] === 'yonetici'; $simdi = time();
    $l = satirlar('select t.id, ' . GORUNEN . " as ad, t.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto, coalesce(n.sayfa, '') as sayfa, " . GORULME . ' as son, if(?, coalesce(s.sn, 0), null) as sn
        from {uye} t left join {sure} s on s.uye = t.id left join {nerede} n on n.uye = t.id left join {profil} p on p.uye = t.id
        where t.durum = \'etkin\' and (? or t.gizli = 0 or t.id = ?) and ' . GORULME . ' > ? order by son desc, t.id', $yon, (bool) $u['sahip'], $u['id'], $simdi - 150);
    return ['simdi' => $simdi, 'l' => turler($l, '', 'son sn'), 'ziyaretci' => sayi('select count(*) from {ziyaret} where son > ?', $simdi - 180)];
}

function emir_ek(string $i, array $v): mixed {
    $hedef = no($v); $u = etkin(); $yon = $u['rol'] === 'yonetici'; $simdi = time();
    switch ($i) {
    case 'okunmamis': return ['n' => $yon ? sayi('select count(*) from {mesaj} where okundu = 0 and yonetimden = 0') : sayi('select count(*) from {mesaj} where okundu = 0 and yonetimden = 1 and uye = ?', $u['id'])];
    case 'mesaj-gonder':
        $x = sol(kirp(ms($v, 'metin')), 1000); if ($x === '') throw new Hata('Mesaj boş olamaz.');
        if ($yon) { if (!uyeGetir($hedef)) throw new Hata('Üye bulunamadı.'); }
        else {
            if (sayi('select count(*) from {mesaj} where uye = ? and yonetimden = 0 and zaman > ?', $u['id'], $simdi - 86400) >= 30) throw new Hata('Bugün çok mesaj gönderdin. Yarın yeniden dene.');
            $hedef = $u['id'];
        }
        q('insert into {mesaj} (uye, yonetimden, metin, zaman) values (?, ?, ?, ?)', $hedef, $yon, $x, $simdi); return nesne();
    case 'konusmalar':
        if (!$yon) yetkisiz();
        return ['l' => turler(satirlar('select g.uye as id, t.ad, t.rol, g.son, g.zaman, g.yeni, m.metin from (select uye, max(id) as son, max(zaman) as zaman, sum(okundu = 0 and yonetimden = 0) as yeni from {mesaj} group by uye) g
            join {uye} t on t.id = g.uye join {mesaj} m on m.id = g.son order by g.son desc'), '', 'son zaman yeni')];
    case 'mesajlar':
        if (!$yon) $hedef = $u['id'];
        q('update {mesaj} set okundu = 1 where uye = ? and yonetimden = ? and okundu = 0', $hedef, !$yon);
        return ['ad' => deger('select ad from {uye} where id = ?', $hedef), 'l' => array_reverse(turler(satirlar('select id, yonetimden, metin, zaman from {mesaj} where uye = ? order by id desc limit 100', $hedef), 'yonetimden'))];
    }
    throw new Hata(BILINMEYEN);
}

function emir_foto(array $v): mixed {
    $u = etkin();
    if (isset($v['yaz'])) return fotoBuyukYaz($u, ms($v, 'yaz'), ms($v, 'foto'));
    if (isset($v['buyuk'])) return ['foto' => fotoBuyuk($u, ms($v, 'buyuk'))];
    if (!is_array($v['l'] ?? null) || !array_is_list($v['l'])) return nesne();
    $l = array_values(array_filter(array_map(fn($x) => metinYap($x) ?? '', array_slice($v['l'], 0, 40)), 'uuidMi')); if (!$l) return nesne();
    return nesne(array_column(satirlar("select p.uye, p.foto from {profil} p join {uye} t on t.id = p.uye where p.foto <> '' and t.durum = 'etkin' and (t.gizli = 0 or ? or t.id = ?) and p.uye in (" . yerler($l) . ')', (bool) $u['sahip'], $u['id'], ...$l), 'foto', 'uye'));
}

function emir_giris(string $i, array $v): mixed {
    $u = etkin(); $simdi = time();
    if ($i === 'yaz') {
        // IP adresi tarayıcının söylediği değil, sunucuya gelen istektir.
        $a = ip(); $c = in_array(ms($v, 'cihaz'), ['android', 'ios', 'windows', 'mac', 'linux'], true) ? ms($v, 'cihaz') : 'web'; $p = ms($v, 'uygulama') === '1'; $il = sol(ms($v, 'il'), 60); $ulke = sol(ms($v, 'ulke'), 60);
        $s = satir('select * from {giris} where uye = ? order by id desc limit 1', $u['id']);
        if ($s && $s['cihaz'] === $c && (bool) $s['uygulama'] === $p && $s['ip'] === $a && $s['zaman'] > $simdi - 21600) q("update {giris} set zaman = ?, il = coalesce(nullif(?, ''), il), ulke = coalesce(nullif(?, ''), ulke) where id = ?", $simdi, $il, $ulke, $s['id']);
        else {
            q('insert into {giris} (uye, zaman, cihaz, uygulama, ip, il, ulke) values (?, ?, ?, ?, ?, ?, ?)', $u['id'], $simdi, $c, $p, $a, $il, $ulke);
            $k = sutun('select id from {giris} where uye = ? order by id desc limit 30', $u['id']); q('delete from {giris} where uye = ? and id < ?', $u['id'], min($k));
        }
        return nesne();
    }
    // Kayıtları yalnızca yönetici görür.
    if ($u['rol'] !== 'yonetici') yetkisiz();
    if ($i === 'son') return ['l' => turler(satirlar('select g.uye, g.zaman, g.cihaz, g.uygulama, g.ip, g.il, g.ulke from {giris} g join (select max(id) as id from {giris} group by uye) s on s.id = g.id order by g.uye'), 'uygulama')];
    if ($i === 'gecmis') return ['l' => turler(satirlar('select zaman, cihaz, uygulama, ip, il, ulke from {giris} where uye = ? order by id desc limit 30', no($v)), 'uygulama')];
    throw new Hata(BILINMEYEN);
}

function emir_goruntu(string $i, array $v): mixed {
    $u = etkin(); $k = ms($v, 'konu'); $simdi = time();
    if ($i === 'say' && preg_match('/^[a-z0-9_-]{1,60}$/D', $k) && (varMi('select 1 from {goruntu} where konu = ?', $k) || sayi('select count(*) from {goruntu}') < 6000)) {
        $yeni = q('insert into {goruntu_son} (uye, konu, zaman) values (?, ?, ?) on duplicate key update zaman = if(zaman <= ?, ?, zaman)', $u['id'], $k, $simdi, $simdi - 60, $simdi)->rowCount();
        if ($yeni > 0) q('insert into {goruntu} (konu, n) values (?, 1) on duplicate key update n = n + 1', $k);
    }
    return ['l' => nesne(array_column(satirlar('select konu, n from {goruntu}'), 'n', 'konu'))];
}

function emir_haber(string $i, array $v): mixed {
    $u = etkin(); $yon = izin($u['id'], 'haber_yaz');
    if ($i === 'liste') return ['okundu' => sayi('select son from {haber_okur} where uye = ?', $u['id']),
        'l' => turler(satirlar("select h.id, h.tur, h.baslik, h.metin, h.bag, h.onem, h.zaman, coalesce(y.ad, 'Yönetici') as ad, if(?, (select count(*) from {haber_okur} o where o.son >= h.id), null) as goren
            from {haber} h left join {uye} y on y.id = h.yazan order by h.id desc limit 50", $yon), 'onem', 'goren')];
    if ($i === 'okudum') {
        // Var olmayan bir numara gelecekteki bildirimleri okunmuş saydırmasın.
        $n = min(tamBos($v, 'id') ?? 0, sayi('select max(id) from {haber}'));
        q('insert into {haber_okur} (uye, son) values (?, ?) on duplicate key update son = greatest(son, ?)', $u['id'], $n, $n); return nesne();
    }
    if (!$yon) yetkisiz();
    if ($i === 'sil') { q('delete from {haber} where id = ?', tamBos($v, 'id')); return nesne(); }
    if ($i !== 'yaz') throw new Hata(BILINMEYEN);
    $b = sol(kirp(ms($v, 'baslik')), 100); $m = sol(kirp(ms($v, 'metin')), 6000); $g = ms($v, 'bag'); $t = ms($v, 'tur');
    if ($b === '') throw new Hata('Başlık yaz.');
    if (!in_array($t, ['duyuru', 'konu', 'etkinlik', 'guncelleme'], true)) $t = 'duyuru'; if (!preg_match('/^[A-Za-z0-9_-]{0,60}$/D', $g)) $g = '';
    $n = tamBos($v, 'id'); $onem = ms($v, 'onem') === '1';
    if ($n === null) { q('insert into {haber} (tur, baslik, metin, bag, onem, yazan, zaman) values (?, ?, ?, ?, ?, ?, ?)', $t, $b, $m, $g, $onem, $u['id'], time()); $n = (int) vt()->lastInsertId(); }
    else {
        if (!varMi('select 1 from {haber} where id = ?', $n)) throw new Hata('Bildirim bulunamadı.');
        q('update {haber} set tur = ?, baslik = ?, metin = ?, bag = ?, onem = ? where id = ?', $t, $b, $m, $g, $onem, $n);
    }
    return ['id' => $n];
}

function emir_istek(string $i, array $v): mixed {
    $no = tamBos($v, 'no'); $u = etkin(); $yon = izin($u['id'], 'istek_cevap'); $simdi = time();
    if ($i === 'liste') return ['l' => satirlar('select s.id, s.tur, s.metin, s.zaman, s.durum, s.cevap, t.id as uye, t.ad, t.rol from {istek} s join {uye} t on t.id = s.uye where ? or s.uye = ? order by s.id desc limit 200', $yon, $u['id'])];
    if ($i === 'gonder') {
        $x = kirp(ms($v, 'metin'));
        if (mb_strlen($x) < 5 || mb_strlen($x) > 600) throw new Hata('İsteğin 5 ile 600 harf arasında olsun.');
        if (!in_array(ms($v, 'tur'), ['Yeni konu ya da soru', 'Uygulama özelliği', 'Hata bildirimi', 'Diğer'], true)) throw new Hata('İstek türünü seç.');
        if (sayi('select count(*) from {istek} where uye = ? and zaman > ?', $u['id'], $simdi - 86400) >= 5) throw new Hata('Bir günde en çok 5 istek gönderebilirsin.');
        kapaliYazma($u['id'], 'istek', 'istek', 'istek_gun');
        q("insert into {istek} (uye, tur, metin, zaman, cevap) values (?, ?, ?, ?, '')", $u['id'], ms($v, 'tur'), $x, $simdi);
    } elseif ($i === 'cevapla') {
        if (!$yon) yetkisiz();
        if (!in_array(ms($v, 'durum'), ['Yeni', 'İnceleniyor', 'Yapılacak', 'Yapıldı', 'Yapılmayacak'], true)) throw new Hata('Durumu seç.');
        q('update {istek} set durum = ?, cevap = ? where id = ?', ms($v, 'durum'), sol(kirp(ms($v, 'cevap')), 600), $no);
    } elseif ($i === 'sil') q("delete from {istek} where id = ? and (? or (uye = ? and durum = 'Yeni'))", $no, $yon, $u['id']);
    else throw new Hata(BILINMEYEN);
    return nesne();
}

/** Bot koruması: kayıt olan cihaz küçük bir bulmaca çözer; sunucu çözümü denetlemeden üyelik açılmaz. */
function emir_koruma(): mixed {
    $simdi = time(); $a = 'k:' . ipSinir(); q('delete from {bulmaca} where zaman < ?', $simdi - 1800);
    if (deneme($a, 1800) >= 150) throw new Hata('Şu an çok fazla istek var. Biraz sonra yeniden dene.'); denemeYaz($a); // Tek bir yer ortak havuzu dolduramaz.
    if (sayi('select count(*) from {bulmaca}') >= 3000) throw new Hata('Şu an çok fazla istek var. Biraz sonra yeniden dene.');
    $k = bin2hex(random_bytes(16)); q('insert into {bulmaca} (kimlik, zaman) values (?, ?)', $k, $simdi);
    return ['k' => $k];
}

/** i = 'bos': kayıt formu için nick boş mu? i = 'gir': nick ve şifre DOĞRUYSA giriş e-postasını verir. Yanlışta neyin yanlış olduğu söylenmez. */
function emir_nick(string $i, array $v): mixed {
    $k = bosluk(ms($v, 'k')); $s = ms($v, 's'); $x = sade($k); $a = ipSinir(); $simdi = time();
    $cok = ['hata' => 'Çok fazla deneme yapıldı. 10 dakika sonra yeniden dene ya da e-posta adresinle gir.']; $yanlis = ['hata' => 'Nick ya da şifre yanlış.'];
    q('delete from {nick_deneme} where zaman < ?', $simdi - 3600);
    if ($i === 'bos') {
        if (deneme("b:$a") >= 60) return $cok; denemeYaz("b:$a");
        return ['hata' => match (true) { !nickUygun($k) => 'Nick 2-20 karakter olmalı; harf, rakam, boşluk, nokta ve tire yazılabilir.', in_array($x, YASAK_NICK, true) => 'Bu nick kullanılamaz. Başka bir nick seç.', nickSahibi($k, null) !== null => 'Bu nick alınmış. Başka bir nick seç.', default => null }];
    }
    if ($i !== 'gir') return nesne();
    if ($k === '' || mb_strlen($k) > 90 || $s === '' || mb_strlen($s) > 100) return $yanlis;
    // Aynı nick için denemeler sıraya girer (kilit index.php'de alınır); aynı anda çok istekle sınır aşılamaz.
    if (deneme("n:$x") >= 10 || deneme("i:$a") >= 30) return $cok;
    // Önce nick; yoksa bu adı ya da ad soyadı taşıyan tek üye.
    $kim = nickSahibi($k, null);
    if ($kim === null) { $l = []; foreach (satirlar('select id, ad from {uye}') as $r) if (sade(kirp($r['ad'])) === $x || sade(ilkSoz($r['ad'])) === $x) $l[] = $r['id']; $kim = count($l) === 1 ? $l[0] : null; }
    $h = $kim === null ? null : satir('select eposta, sifre from {uye} where id = ?', $kim);
    if (sifreDogru($s, $h['sifre'] ?? '')) return ['eposta' => $h['eposta']];
    denemeYaz("n:$x"); denemeYaz("i:$a"); return $yanlis;
}
/** Üye yoksa da şifre hesaplanır; süreden üyenin var olup olmadığı anlaşılmaz. */
function sifreDogru(string $s, string $oz): bool {
    $d = password_verify($s, $oz !== '' ? $oz : '$2y$10$abcdefghijklmnopqrstuuJ8k1oN1Vq1Q5n6m1mQ0m1rVnq0Yy5e.');
    return $d && $oz !== '';
}

function emir_profil(string $i, array $v): mixed {
    $u = etkin(); $yon = $u['rol'] === 'yonetici'; $kim = no($v) ?? $u['id'];
    switch ($i) {
    case 'al': // Bir profili yalnızca sahibi, yönetici ve sahibini takip eden öğretmen/veli görür.
        if (!($kim === $u['id'] || $yon || bagliMi($u['id'], $kim))) yetkisiz('Bu profili görme yetkin yok.');
        return satir("select t.id, t.ad, t.rol, coalesce(p.nick, '') as nick, coalesce(p.sube, '') as sube, coalesce(p.ders, '') as ders, coalesce(p.hedef, '') as hedef, coalesce(p.hakkinda, '') as hakkinda, coalesce(p.foto, '') as foto from {uye} t left join {profil} p on p.uye = t.id where t.id = ?", $kim) ?? nesne();
    case 'hepsi': return ['l' => satirlar('select t.id, t.rol, p.nick, p.foto from {profil} p join {uye} t on t.id = p.uye where ? or t.id = ? or exists (select 1 from {bag} b where b.takipci = ? and b.ogrenci = t.id)', $yon, $u['id'], $u['id']), 'sinif' => sinifim($u['id'])];
    case 'kaydet': profilYaz($u['id'], $v); return nesne();
    case 'temizle': // Yönetici uygunsuz takma ad, yazı ya da resmi kaldırır.
        if (!$yon) yetkisiz();
        if (q('delete from {profil} where uye = ?', $kim)->rowCount()) profilAc($kim);
        return nesne();
    case 'panel':
        if (!$yon) yetkisiz();
        $g = array_column(satirlar('select gun, count(*) as kisi, sum(sn) as sn, sum(dinle) as dinle, sum(soru) as soru from {gun} where gun >= ? group by gun', gunYaz(13)), null, 'gun'); $gunler = [];
        for ($k = 0; $k < 14; $k++) { $x = $g[gunYaz($k)] ?? []; $gunler[] = ['gun' => gunYaz($k), 'kisi' => (int) ($x['kisi'] ?? 0), 'sn' => (int) ($x['sn'] ?? 0), 'dinle' => (int) ($x['dinle'] ?? 0), 'soru' => (int) ($x['soru'] ?? 0)]; }
        return ['gunler' => $gunler, 'testler' => satirlar('select s.id as sira, s.uye as id, t.ad as kisi, t.rol, s.ad, s.dogru, s.soru, s.zaman from {sonuc} s join {uye} t on t.id = s.uye order by s.id desc limit 30'),
            'baglar' => satirlar('select a.ad as takipci, a.rol as trol, b.ad as ogrenci from {bag} x join {uye} a on a.id = x.takipci join {uye} b on b.id = x.ogrenci'),
            'mesaj' => sayi('select count(*) from {mesaj} where okundu = 0 and yonetimden = 0'), 'kayit' => kayitAcik()];
    }
    throw new Hata(BILINMEYEN);
}

function emir_rehber(string $i, array $v): mixed {
    $u = etkin(); $sahip = (bool) $u['sahip'];
    if ($i === 'liste') return ['sahip' => $sahip, 'l' => turler(satirlar("select a.id, a.ad, a.rol, (a.gizli = 1 and ?) as gizli, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto from {uye} a left join {profil} p on p.uye = a.id
        where a.durum = 'etkin' and (? or a.gizli = 0) order by a.ad " . ADSIRA . ', a.id limit 300', $sahip, $sahip), 'gizli')]; // Gizlenen üyeleri yalnızca sahip görür.
    if ($i === 'gizle') {
        if (!$sahip) yetkisiz('Bu yetki yalnızca uygulama sahibinde.');
        q('update {uye} set gizli = ? where id = ?', ms($v, 'gizli') === '1', no($v)); return nesne();
    }
    throw new Hata(BILINMEYEN);
}

/** Rozet için ilerlemeden çıkan sayılar: [konu, oyun, galibiyet, oyun çeşidi]. İlerleme yazılırken bir kez hesaplanır. */
function rozetSay(?string $x): array {
    $j = coz($x); $k = 0; $sayi = fn($y) => is_numeric($y) ? (float) $y : 0.0;
    if (is_array($j['t'] ?? null)) foreach ($j['t'] as $t) if (!in_array(metinYap(is_array($t) ? ($t['o'] ?? null) : null) ?? '', ['', '0', 'false'], true)) $k++;
    $o = is_array($j['oy'] ?? null) ? $j['oy'] : []; $oyun = (int) round(min(max($sayi($o['n'] ?? 0), 0), 5000)); $galip = (int) round(min(max($sayi($o['g'] ?? 0), 0), $oyun));
    return [$k, $oyun, $galip, is_array($o['l'] ?? null) ? min(count($o['l']), 60) : 0];
}
function rozetler(string $kosul, mixed ...$p): array {
    return turler(satirlar("select t.id, t.rol, t.sahip, coalesce(o.yildiz, 0) as yildiz, t.oz_konu as konu, t.oz_oyun as oyun, t.oz_galip as galip, t.oz_cesit as cesit, coalesce(g.sn, 0) as sn, coalesce(g.dinle, 0) as dinle, coalesce(g.soru, 0) as cevap, coalesce(g.gun, 0) as gun,
        (select count(*) from {sonuc} s where s.uye = t.id) as test, (select count(*) from {bag} b where b.takipci = t.id or b.ogrenci = t.id) as bag
        from {uye} t left join (select uye, sum(sn) as sn, sum(dinle) as dinle, sum(soru) as soru, count(*) as gun from {gun} group by uye) g on g.uye = t.id left join {ozellik} o on o.uye = t.id where $kosul", ...$p), 'sahip yildiz', 'konu oyun galip cesit sn dinle cevap gun test bag');
}
function rozetTop(array $s): int { return intdiv($s['sn'], 60) + intdiv($s['dinle'], 60) + $s['cevap'] + $s['test'] * 20 + $s['konu'] * 10 + $s['gun'] * 15 + $s['oyun'] * 2 + $s['galip'] * 5; }
/** On rozetin düzeyi (0-4), rozet.js FAAL sırasıyla. Eşikler orada da aynı olmalı (yama.js). */
function rozetDuzey(array $s): string {
    $e = [[$s['test'], 1, 10, 50, 150], [$s['cevap'], 50, 500, 2000, 6000], [intdiv($s['dinle'], 60), 10, 60, 300, 900], [$s['konu'], 5, 25, 100, 250], [intdiv($s['sn'], 60), 30, 300, 1500, 6000], [$s['gun'], 3, 15, 60, 180], [$s['bag'], 1, 3, 10, 25], [$s['oyun'], 5, 50, 200, 600], [$s['galip'], 1, 20, 100, 300], [$s['cesit'], 3, 10, 20, 24]];
    return implode('', array_map(fn($x) => count(array_filter(array_slice($x, 1), fn($y) => $x[0] >= $y)), $e));
}
/** Herkese aynı giden, ağır sorgulu cevaplar için kısa süreli saklama (sunucunun geçici klasörü; dışarıdan açılmaz). */
function saklaSil(string $ad): void { @unlink(sys_get_temp_dir() . '/bilgin-' . $ad . '-' . substr(hash('sha256', __DIR__), 0, 16) . '.json'); }
function saklaAl(string $ad, int $sn, callable $f): array {
    $d = sys_get_temp_dir() . '/bilgin-' . $ad . '-' . substr(hash('sha256', __DIR__), 0, 16) . '.json';
    if (is_file($d) && @filemtime($d) > time() - $sn && is_array($j = json_decode((string) @file_get_contents($d), true))) return $j;
    $j = $f(); $g = @tempnam(dirname($d), 'blg'); if ($g !== false) { @file_put_contents($g, json_encode($j)); @chmod($g, 0600); @rename($g, $d); } return $j;
}
function emir_rozet(string $i, array $v): mixed {
    $u = etkin();
    // Herkes yalnızca puanı ve rozet düzeylerini görür; çalışma ayrıntıları gönderilmez. Liste herkese aynıdır, iki dakika saklanır.
    if ($i === 'hepsi') return ['l' => saklaAl('rozet', 120, fn() => array_map(fn($s) => ['id' => $s['id'], 'rol' => $s['rol'], 'sahip' => $s['sahip'], 'yildiz' => $s['yildiz'], 'puan' => rozetTop($s), 'd' => rozetDuzey($s)], rozetler("t.durum = 'etkin'")))];
    $kim = no($v) ?? $u['id'];
    if (!($kim === $u['id'] || $u['rol'] === 'yonetici' || bagliMi($u['id'], $kim))) yetkisiz('Bu bilgileri görme yetkin yok.');
    $r = rozetler('t.id = ?', $kim)[0] ?? null; if (!$r) return nesne(); unset($r['id']); return $r;
}

function emir_sayac(string $i, array $v): mixed {
    $u = ben(); if ($u && $u['durum'] !== 'etkin') $u = null; $k = ms($v, 'k'); $simdi = time();
    if (varMi('select 1 from {ziyaret} where son < ?', $simdi - 180)) q('delete from {ziyaret} where son < ?', $simdi - 180);
    if ($i === 'nabiz') {
        if (!$u) {
            if (preg_match('/^[0-9a-f]{32}$/D', $k) && (varMi('select 1 from {ziyaret} where kimlik = ?', $k) || sayi('select count(*) from {ziyaret}') < 1000)) q('insert into {ziyaret} (kimlik, son) values (?, ?) on duplicate key update son = ?', $k, $simdi, $simdi);
            return nesne();
        }
        q('delete from {ziyaret} where kimlik = ?', $k);
        // Süreyi sunucu ölçer: iki nabız arası en çok 90 saniye sayılır, açık sekme sayısı süreyi artırmaz. (sn, son'dan önce yazılmalı.)
        q('insert into {sure} (uye, sn, son) values (?, 0, ?) on duplicate key update sn = sn + if(? and ? - son between 1 and 90, ? - son, 0), son = ?', $u['id'], $simdi, ms($v, 'c') === '1', $simdi, $simdi, $simdi);
    }
    if (!$u) etkinDegil(KAPANMIS);
    if ($i === 'sure') {
        $kim = no($v) ?? $u['id'];
        if (!($kim === $u['id'] || $u['rol'] === 'yonetici' || bagliMi($u['id'], $kim))) yetkisiz('Bu üyeyi görme yetkin yok.');
        return ['sn' => sayi('select sn from {sure} where uye = ?', $kim)];
    }
    // Üyelere yalnızca sayılar gösterilir, isim gösterilmez.
    return ['uye' => sayi("select count(*) from {uye} where durum = 'etkin'"), 'cevrim' => sayi("select count(*) from {uye} t left join {sure} s on s.uye = t.id where t.durum = 'etkin' and greatest(t.son, coalesce(s.son, 0)) > ?", $simdi - 150),
        'ziyaretci' => sayi('select count(*) from {ziyaret}'), 'test' => sayi('select count(*) from {sonuc}')];
}

const KISI = "a.id, a.ad, a.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto";
const ARADA = '((kimden = ? and kime = ?) or (kimden = ? and kime = ?))';
function emir_sohbet(string $i, array $v): mixed {
    $u = etkin(); $ben = $u['id']; $yon = $u['rol'] === 'yonetici'; $a = ayarSatir(); $kim = no($v); $simdi = time();
    $yazisti = fn() => $kim !== null && varMi('select 1 from {ozel} where ' . ARADA, $ben, $kim, $kim, $ben);
    switch ($i) {
    case 'okunmamis': return ['n' => sayi('select count(*) from {ozel} m where m.kime = ? and m.okundu = 0 and not exists (select 1 from {engel} e where e.uye = ? and e.engellenen = m.kimden)', $ben, $ben)];
    case 'kisiler':
        $x = sade(kirp(ms($v, 'q'))); if (mb_strlen($x) < 2) return ['l' => []];
        $l = []; $u_ = satirlar("select a.id, a.ad, coalesce(p.nick, '') as nick from {uye} a left join {profil} p on p.uye = a.id where a.durum = 'etkin' and a.id <> ? and (? or a.gizli = 0) order by a.ad " . ADSIRA . ', a.id', $ben, (bool) $u['sahip']);
        foreach ($u_ as $r) if (str_contains(sade($r['ad'] . ' ' . $r['nick']), $x)) { $l[] = $r['id']; if (count($l) === 12) break; }
        return ['l' => $l ? satirlar('select ' . KISI . ' from {uye} a left join {profil} p on p.uye = a.id where a.id in (' . yerler($l) . ') order by a.ad ' . ADSIRA . ', a.id', ...$l) : []];
    case 'kart':
        $r = satir('select ' . KISI . ", a.gizli from {uye} a left join {profil} p on p.uye = a.id where a.id = ? and a.durum = 'etkin'", $kim);
        if (!$r || !($yon || !$r['gizli'] || $yazisti())) return nesne(); unset($r['gizli']); return $r;
    case 'konusmalar':
        return ['acik' => $a['ozel'], 'l' => turler(satirlar('select ' . KISI . ", g.son, g.yeni, if(m.metin = '', concat('Dosya: ', m.dosya_ad), m.metin) as metin, m.zaman
            from (select if(kimden = ?, kime, kimden) as diger, max(id) as son, sum(kime = ? and okundu = 0) as yeni from {ozel} where kimden = ? or kime = ? group by diger) g
            join {ozel} m on m.id = g.son join {uye} a on a.id = g.diger left join {profil} p on p.uye = a.id order by g.son desc", $ben, $ben, $ben, $ben), '', 'son yeni')];
    case 'mesajlar':
        $t = satir('select ' . KISI . ', a.gizli from {uye} a left join {profil} p on p.uye = a.id where a.id = ?', $kim);
        if (!$t || $t['id'] === $ben || $t['gizli'] && !$yon && !$yazisti()) throw new Hata('Üye bulunamadı.');
        unset($t['gizli']);
        q('update {ozel} set okundu = 1 where kime = ? and kimden = ? and okundu = 0', $ben, $kim);
        return ['acik' => $a['ozel'], 'dosya' => $a['dosya'], 'kisi' => $t, 'engelledim' => varMi('select 1 from {engel} where uye = ? and engellenen = ?', $ben, $kim),
            'l' => array_reverse(turler(satirlar('select id, kimden = ? as benim, metin, zaman, sikayet, dosya, dosya_ad from {ozel} where ' . ARADA . ' order by id desc limit 100', $ben, $ben, $kim, $kim, $ben), 'benim sikayet'))];
    case 'gonder':
        $t = uyeGetir($kim); if (!$t || $t['durum'] !== 'etkin' || $t['id'] === $ben) throw new Hata('Bu üyeye mesaj gönderilemiyor.');
        if (!$yon) {
            if (!$a['ozel']) throw new Hata('Üyeler arası mesajlaşma şu an kapalı.');
            if (varMi('select 1 from {engel} where uye = ? and engellenen = ?', $ben, $kim)) throw new Hata('Bu üyeyi engelledin. Önce engeli kaldır.');
            if (varMi('select 1 from {engel} where uye = ? and engellenen = ?', $kim, $ben)) throw new Hata('Bu üyeye mesaj gönderilemiyor.');
        }
        $x = sol(kirp(ms($v, 'metin')), 500); $f = ms($v, 'dosya');
        if ($t['gizli'] && !$yon && !$yazisti()) throw new Hata('Bu üyeye mesaj gönderilemiyor.');
        if ($f !== '') {
            if (!$a['dosya'] && !$yon) throw new Hata('Dosya gönderme şu an kapalı.');
            // Dosya gönderenin kendi klasöründe gerçekten yüklenmiş olmalı.
            if (explode('/', $f)[0] !== $ben || !varMi('select 1 from {dosya} where ad = ?', $f)) throw new Hata('Dosya bulunamadı.');
        }
        if ($x === '' && $f === '') throw new Hata('Mesaj boş olamaz.');
        if (!$yon) {
            if (preg_match('~(https?://|www\.|\.(com|net|org)\b)~iu', $x) || preg_match('/[0-9]{10}/', str_replace([' ', '(', ')', '.', '-'], '', $x))) throw new Hata('Güvenlik için mesajda bağlantı ve telefon numarası gönderilemez.');
            if (sayi('select count(*) from {ozel} where kimden = ? and zaman > ?', $ben, $simdi - 60) >= 10) throw new Hata('Çok hızlı yazıyorsun. Biraz bekle.');
            if (sayi('select count(*) from {ozel} where kimden = ? and zaman > ?', $ben, $simdi - 86400) >= 150) throw new Hata('Bugün çok mesaj gönderdin. Yarın yeniden dene.');
            if ($x !== '' && sayi('select count(distinct kime) from {ozel} where kimden = ? and metin = ? and kime <> ? and zaman > ?', $ben, $x, $kim, $simdi - 3600) >= 3) throw new Hata('Aynı mesajı çok kişiye gönderemezsin.');
        }
        kapaliYazma($ben, 'ozel', 'sohbet', 'mesaj_gun');
        q('insert into {ozel} (kimden, kime, metin, zaman, dosya, dosya_ad) values (?, ?, ?, ?, ?, ?)', $ben, $kim, $x, $simdi, $f, $f === '' ? '' : sol(m($v, 'dosya_ad') ?? 'dosya', 80));
        return nesne();
    case 'engelle':
        if (ms($v, 'ac') === '1') { q('delete from {engel} where uye = ? and engellenen = ?', $ben, $kim); return nesne(); }
        if (!varMi("select 1 from {uye} where id = ? and id <> ? and rol <> 'yonetici'", $kim, $ben)) throw new Hata('Bu üye engellenemez.');
        q('insert into {engel} (uye, engellenen) values (?, ?) on duplicate key update uye = uye', $ben, $kim); return nesne();
    case 'sikayet': q('update {ozel} set sikayet = 1 where id = ? and kime = ?', tam($v, 'no'), $ben); return nesne();
    }
    if (!$yon) yetkisiz();
    switch ($i) {
    case 'denetim': return ['acik' => $a['ozel'], 'dosya' => $a['dosya'], 'l' => turler(satirlar('select m.id, a.ad as kimden, b.ad as kime, m.kimden as kimden_id, m.metin, m.zaman, m.sikayet, m.dosya, m.dosya_ad
        from {ozel} m join {uye} a on a.id = m.kimden join {uye} b on b.id = m.kime order by m.sikayet desc, m.id desc limit 150'), 'sikayet')];
    case 'sil': $f = deger('select dosya from {ozel} where id = ?', tam($v, 'no')); q('delete from {ozel} where id = ?', tam($v, 'no')); return ['dosya' => $f ?? ''];
    case 'dosya-ayar': q('update {ayar} set dosya = ? where tek = 1', ms($v, 'acik') === '1'); return nesne();
    // Mesajı silinmiş (ya da hiç gönderilmemiş) dosyalar.
    case 'yetim': return ['l' => sutun('select o.ad from {dosya} o where ' . YETIM . ' limit 100', $simdi - 3600)];
    case 'ayar': q('update {ayar} set ozel = ? where tek = 1', ms($v, 'acik') === '1'); return nesne();
    }
    throw new Hata(BILINMEYEN);
}
const YETIM = 'o.zaman < ? and not exists (select 1 from {ozel} m where m.dosya = o.ad)';

function sayfaAdi(array $v): string { $x = sol(ms($v, 's'), 80); return preg_match('/^[A-Za-z0-9_-]*$/D', $x) ? $x : ''; }
function neredeYaz(string $uye, string $x): void { q('insert into {nerede} (uye, sayfa, zaman) values (?, ?, ?) on duplicate key update sayfa = ?, zaman = ?', $uye, $x, time(), $x, time()); }
function ekBilgiYaz(string $uye, array $v): void {
    $d = ms($v, 'dogum') === '' ? null : ms($v, 'dogum'); $kan = ms($v, 'kan');
    if ($d !== null && (!preg_match('/^(\d{4})-(\d\d?)-(\d\d?)$/D', $d, $p) || !checkdate((int) $p[2], (int) $p[3], (int) $p[1]) || ($d = sprintf('%s-%02d-%02d', $p[1], $p[2], $p[3])) < '1920-01-01' || $d > gunYaz())) throw new Hata('Doğum tarihi geçersiz.');
    if (!in_array($kan, KANLAR, true)) throw new Hata('Kan grubu geçersiz.');
    $l = [$d, sol(kirp(ms($v, 'memleket')), 40), $kan, ms($v, 'kutlama') === '1'];
    q('insert into {ek_bilgi} (uye, dogum, memleket, kan, kutlama) values (?, ?, ?, ?, ?) on duplicate key update dogum = ?, memleket = ?, kan = ?, kutlama = ?', $uye, ...$l, ...$l);
}
function ekBilgi(string $uye): array|object { $r = satir('select dogum, memleket, kan, kutlama from {ek_bilgi} where uye = ?', $uye); return $r ? tur($r, 'kutlama') : nesne(); }
function emir_sosyal(string $i, array $v): mixed {
    $u = etkin(); $kim = no($v) ?? $u['id'];
    switch ($i) {
    case 'sayfa': neredeYaz($u['id'], sayfaAdi($v)); return nesne();
    case 'bilgi':
        if (!($kim === $u['id'] || $u['rol'] === 'yonetici' || bagliMi($u['id'], $kim))) yetkisiz('Bu bilgileri görme yetkin yok.');
        return ekBilgi($kim);
    case 'bilgi-yaz': ekBilgiYaz($u['id'], $v); return nesne();
    case 'ana':
        // Bütün üyelere yalnızca takma ad (yoksa ilk ad) gösterilir; yaş ve doğum tarihi gösterilmez.
        $g = [date('m-d')]; if (date('m-d') === '02-28' && !checkdate(2, 29, (int) date('Y'))) $g[] = '02-29'; // 29 Şubat doğumlular, artık olmayan yıllarda 28 Şubat'ta kutlanır.
        return ['yeni' => deger('select ' . GORUNEN . " from {uye} t left join {profil} p on p.uye = t.id where t.durum = 'etkin' and t.gizli = 0 order by t.kayit desc, t.id limit 1"),
            'dogum' => satirlar('select t.id, t.rol, ' . GORUNEN . " as ad from {ek_bilgi} b join {uye} t on t.id = b.uye left join {profil} p on p.uye = t.id where t.durum = 'etkin' and t.gizli = 0 and b.kutlama = 1 and date_format(b.dogum, '%m-%d') in (" . yerler($g) . ') order by t.ad ' . ADSIRA . ', t.id', ...$g)];
    }
    throw new Hata(BILINMEYEN);
}

function emir_ziyaret(string $i, array $v): mixed {
    $u = ben(); if ($u && $u['durum'] !== 'etkin') $u = null; $k = ms($v, 'k'); $simdi = time(); $bugun = gunYaz();
    if ($i === 'yaz') {
        if (!preg_match('/^[0-9a-f]{32}$/D', $k)) return nesne();
        $x = sayfaAdi($v); $c = in_array(ms($v, 'd'), ['android', 'ios', 'windows', 'mac', 'linux'], true) ? ms($v, 'd') : 'web'; $n = ms($v, 'h') === '1' ? 1 : 0; $a = ip(); $b = botAdi(tarayici());
        if ($u) {
            neredeYaz($u['id'], $x);
            // Bugün aynı cihaz önce ziyaretçi olarak sayıldıysa iki kez sayılmaz.
            $e = satir('select ilk, hit from {tekil} where gun = ? and kimlik = ? and uye is null', $bugun, $k); if ($e) q('delete from {tekil} where gun = ? and kimlik = ? and uye is null', $bugun, $k);
            $eh = (int) ($e['hit'] ?? 0); $ilk = $e['ilk'] ?? $simdi;
            q('insert into {tekil} (gun, kimlik, uye, aygit, ilk, son, hit, sayfa, cihaz, ip) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) on duplicate key update aygit = ?, son = ?, hit = hit + ?, sayfa = ?, cihaz = ?, ip = ?, ilk = least(ilk, ?)',
                $bugun, 'u:' . $u['id'], $u['id'], $k, $ilk, $simdi, $eh + max($n, $e ? 0 : 1), $x, $c, $a, $k, $simdi, $eh + $n, $x, $c, $a, $ilk);
        } elseif (varMi('select 1 from {tekil} where gun = ? and kimlik = ?', $bugun, $k)) q('update {tekil} set son = ?, hit = hit + ?, sayfa = ?, ip = ? where gun = ? and kimlik = ?', $simdi, $n, $x, $a, $bugun, $k);
        else {
            if (sayi('select count(*) from {tekil} where gun = ?', $bugun) >= 20000 || $a !== '' && sayi('select count(*) from {tekil} where son > ? and ip = ? and uye is null', $simdi - 3600, $a) >= 60) return nesne();
            $say = !varMi('select 1 from {tekil} where gun = ? and aygit = ?', $bugun, $k);
            q('insert into {tekil} (gun, kimlik, ilk, son, hit, sayfa, cihaz, bot, ip, say) values (?, ?, ?, ?, 1, ?, ?, ?, ?, ?) on duplicate key update gun = gun', $bugun, $k, $simdi, $simdi, $x, $c, $b, $a, $say);
            q('delete from {tekil} where gun < ?', gunYaz(90)); q("update {tekil} set ip = '' where gun < ? and ip <> ''", gunYaz(2));
        }
        return nesne();
    }
    if (!$u) etkinDegil(KAPANMIS);
    $yon = $u['rol'] === 'yonetici'; $sahip = (bool) $u['sahip'];
    if ($i === 'canli') {
        if (kapali($u['id'], 'canli')) yetkisiz('Bu bölüm sana kapalı.');
        // IP adresini yalnız yönetici görür.
        return emir_canli() + ['z' => satirlar("select substr(md5(concat(kimlik, ?)), 1, 4) as no, sayfa, son, cihaz, bot, if(?, ip, null) as ip from {tekil} where uye is null and son > ? order by son desc, kimlik limit 200", $bugun, $yon, $simdi - 180),
            'ip' => $yon ? (array_column(satirlar('select uye, ip from {tekil} where gun = ? and uye is not null', $bugun), 'ip', 'uye') ?: null) : null];
    }
    if ($i === 'ozet') {
        $kisi = $yeni = $gun = null;
        if (izin($u['id'], 'canli')) {
            $kisi = satirlar('select * from (select t.id, ' . GORUNEN . ' as ad, ' . GORUNEN . ' as nick, t.rol, ' . GORULME . " as son from {uye} t left join {sure} s on s.uye = t.id left join {nerede} n on n.uye = t.id left join {profil} p on p.uye = t.id where t.durum = 'etkin' and (? or t.gizli = 0 or t.id = ?)) q where q.son > ? order by q.son desc, q.id", $sahip, $u['id'], $simdi - 172800);
            foreach ($kisi as &$r) { $r['son'] = (int) $r['son']; $r['b'] = $r['son'] >= gunBasi(); } unset($r);
        }
        if (izin($u['id'], 'rehber')) $yeni = satirlar('select t.id, ' . GORUNEN . ' as ad, ' . GORUNEN . " as nick, t.rol from {uye} t left join {profil} p on p.uye = t.id where t.durum = 'etkin' and (? or t.gizli = 0) order by t.kayit desc, t.id limit 12", $sahip);
        if (izin($u['id'], 'ziyaret_gor')) $gun = array_map('intval', satir("select coalesce(sum(say = 1 and bot = '' and gun = ?), 0) as tekil, coalesce(sum(uye is not null and gun = ?), 0) as uye, coalesce(sum(uye is null and say = 1 and bot = '' and gun = ?), 0) as ziyaretci, coalesce(sum(if(bot = '' and gun = ?, hit, 0)), 0) as hit, coalesce(sum(say = 1 and bot = '' and gun = ?), 0) as dun from {tekil} where gun >= ?", $bugun, $bugun, $bugun, $bugun, gunYaz(1), gunYaz(1)));
        return ['simdi' => $simdi, 'kisi' => $kisi, 'yeni' => $yeni, 'ziyaretci' => sayi("select count(*) from {tekil} where uye is null and bot = '' and son > ?", $simdi - 180), 'robot' => sutun("select distinct bot from {tekil} where bot <> '' and son > ? order by bot", $simdi - 900), 'gun' => $gun, 'alt' => altBilgi($u, $simdi)];
    }
    if ($i === 'gunluk') {
        if (!izin($u['id'], 'ziyaret_gor')) yetkisiz('Günlük ziyaretçileri görme yetkin yok.');
        $g = gunYaz(min(max(tamBos($v, 'once') ?? 0, 0), 89)); $seri = [];
        $t = array_column(satirlar("select gun, sum(uye is not null) as uye, sum(uye is null and say = 1 and bot = '') as ziyaretci, sum(if(bot = '', hit, 0)) as hit from {tekil} where gun >= ? group by gun", gunYaz(29)), null, 'gun');
        for ($y = 29; $y >= 0; $y--) { $x = $t[gunYaz($y)] ?? []; $seri[] = ['gun' => gunYaz($y), 'uye' => (int) ($x['uye'] ?? 0), 'ziyaretci' => (int) ($x['ziyaretci'] ?? 0), 'hit' => (int) ($x['hit'] ?? 0)]; }
        return ['gun' => $g, 'yon' => $yon, 'seri' => $seri, 'robot' => sayi("select count(*) from {tekil} where gun = ? and bot <> ''", $g),
            'l' => satirlar('select z.uye as id, if(t.id is null, null, ' . GORUNEN . ') as ad, if(t.id is null, null, ' . GORUNEN . ") as nick, t.rol, if(z.uye is null, substr(md5(concat(z.kimlik, z.gun)), 1, 4), null) as no, z.ilk, z.son, z.hit, z.sayfa, z.cihaz, z.bot, if(?, z.ip, null) as ip
                from {tekil} z left join {uye} t on t.id = z.uye left join {profil} p on p.uye = t.id where z.gun = ? and (t.id is null or ? or t.gizli = 0) order by z.son desc, z.kimlik limit 300", $yon, $g, $sahip)];
    }
    throw new Hata(BILINMEYEN);
}
