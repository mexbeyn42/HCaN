<?php
// Yönetici paneli: izinler, gruplar, üye düzenleme, sunucu durumu ve temizlik.
declare(strict_types=1);
defined('BILGIN') || exit;

function emir_panel(string $i, array $v): mixed {
    $u = yonetici(); $k = ms($v, 'kim'); $x = null;
    if ($i === 'izin-yaz') {
        if (str_starts_with($k, 'uye:')) { $x = deger("select ad from {uye} where id = ? and rol <> 'yonetici'", substr($k, 4)); if ($x === null) throw new Hata('Bu üyenin izinleri değiştirilemez.'); }
        elseif (preg_match('/^ek:(\d{1,9})$/D', $k, $e)) { $x = deger('select ad from {ek_grup} where id = ?', (int) $e[1]); if ($x === null) throw new Hata('Grup bulunamadı.'); $k = 'ek:' . (int) $e[1]; }
        elseif (in_array($k, ['ogrenci', 'ebeveyn', 'ogretmen'], true)) $x = ['ogrenci' => 'Öğrenci', 'ebeveyn' => 'Veli', 'ogretmen' => 'Öğretmen'][$k];
        else throw new Hata('Grup bulunamadı.');
        $l = json(izinSec($v['l'] ?? null)); q('insert into {izin} (kim, l) values (?, ?) on duplicate key update l = ?', $k, $l, $l);
        $x .= ' izinleri değişti';
    } elseif ($i === 'grup-yaz') {
        $x = sol(kirp(ms($v, 'ad')), 40); $n = tamBos($v, 'id');
        if ($x === '') throw new Hata('Grubun adını yaz.');
        if (!preg_match('/^#[0-9a-fA-F]{6}$/D', ms($v, 'renk'))) throw new Hata('Rengi seç.');
        if ($n === null) {
            if (sayi('select count(*) from {ek_grup}') >= 30) throw new Hata('En çok 30 ek grup açılabilir.');
            q('insert into {ek_grup} (ad, renk) values (?, ?)', $x, ms($v, 'renk')); $x = "Grup açıldı: $x";
        } else { q('update {ek_grup} set ad = ?, renk = ? where id = ?', $x, ms($v, 'renk'), $n); $x = "Grup düzenlendi: $x"; }
    } elseif ($i === 'grup-sil') {
        $n = tamBos($v, 'id'); $ad = deger('select ad from {ek_grup} where id = ?', $n); if ($ad === null) throw new Hata('Grup bulunamadı.');
        q('delete from {ek_grup} where id = ?', $n); q("delete from {izin} where kim = concat('ek:', ?)", $n); $x = "Grup silindi: $ad";
    } elseif ($i === 'uye-grup') {
        $t = uyeGetir(no($v)); if (!$t) throw new Hata('Üye bulunamadı.');
        q('delete from {ek_grup_uye} where uye = ?', $t['id']); $l = is_array($v['l'] ?? null) ? $v['l'] : [$v['l'] ?? null];
        foreach (sutun('select id from {ek_grup}') as $g) if (in_array((int) $g, $l, true)) q('insert into {ek_grup_uye} (grup, uye) values (?, ?)', (int) $g, $t['id']);
        $x = $t['ad'] . ' ek grupları değişti';
    } elseif ($i !== 'al') throw new Hata(BILINMEYEN);
    if ($x !== null) { panelKayit($u['id'], $x); q('delete from {panel_kayit} where id <= ?', sayi('select max(id) from {panel_kayit}') - 500); }
    $izin = []; foreach (satirlar("select kim, l from {izin} where l <> '{}'") as $r) $izin[$r['kim']] = nesne(coz($r['l']));
    $uy = []; foreach (satirlar('select grup, uye from {ek_grup_uye}') as $r) $uy[$r['grup']][] = $r['uye'];
    return ['izin' => nesne($izin), 'grup' => array_map(fn($g) => $g + ['uye' => $uy[$g['id']] ?? []], satirlar('select id, ad, renk from {ek_grup} order by id')),
        'kayit' => satirlar("select p.zaman, p.ne, coalesce(t.ad, 'Silinmiş üye') as ad from {panel_kayit} p left join {uye} t on t.id = p.uye order by p.id desc limit 100")];
}

function emir_uye(string $i, array $v): mixed {
    $u = ben(); if (!$u || $u['durum'] !== 'etkin') etkinDegil(KAPANMIS); if ($u['rol'] !== 'yonetici') yetkisiz();
    $h = uyeGetir(no($v)); if (!$h) throw new Hata('Üye bulunamadı.');
    // Sahip hesabını yalnızca kendisi, yönetici hesaplarını yalnızca sahip (ya da hesabın kendisi) değiştirir.
    if ($h['id'] !== $u['id'] && ($h['sahip'] || $h['rol'] === 'yonetici' && !$u['sahip'])) yetkisiz('Bu hesabı değiştirme yetkin yok.');
    switch ($i) {
    case 'al': return ['profil' => satir('select nick, sube, ders, hedef, hakkinda, foto from {profil} where uye = ?', $h['id']) ?? nesne(), 'ek' => ekBilgi($h['id'])];
    case 'profil': profilYaz($h['id'], $v); return nesne();
    case 'ek': ekBilgiYaz($h['id'], $v); return nesne();
    case 'eposta':
        $e = epostaSade(ms($v, 'eposta')); if (!epostaMi($e)) throw new Hata('E-posta adresi geçersiz.');
        if (varMi('select 1 from {uye} where eposta = ? and id <> ?', $e, $h['id'])) throw new Hata('Bu e-posta başka bir hesapta kayıtlı.');
        q('update {uye} set eposta = ?, dogrulandi = coalesce(dogrulandi, ?) where id = ?', $e, time(), $h['id']);
        q('delete from {baglanti} where uye = ?', $h['id']); // eski adrese gitmiş bağlantılar geçersiz olur
        return nesne();
    }
    throw new Hata(BILINMEYEN);
}

function emir_yonet(string $i, array $v): mixed {
    $u = ben(); if (!$u || $u['durum'] !== 'etkin') etkinDegil(KAPANMIS);
    if ($i === 'duyuru') return ['duyuru' => (string) deger('select duyuru from {ayar} where tek = 1')];
    if ($u['rol'] !== 'yonetici') yetkisiz();
    if ($i === 'duyuru-yaz') { q('update {ayar} set duyuru = ? where tek = 1', sol(kirp(ms($v, 'm')), 500)); return nesne(); }
    $h = uyeGetir(no($v)); if (!$h) throw new Hata('Üye bulunamadı.');
    if ($i === 'bilgi') return ['kayit' => $h['kayit'], 'giris' => sayi('select giris from {uye} where id = ?', $h['id']), 'dogrulandi' => $h['dogrulandi'] !== null];
    // Sahip hesabına kimse, yönetici hesaplarına yalnızca sahip dokunabilir. Kendi şifren Profilim sayfasından değişir.
    if ($h['sahip'] || $h['id'] === $u['id'] || $h['rol'] === 'yonetici' && !$u['sahip']) yetkisiz('Bu hesabı değiştirme yetkin yok.');
    if ($i === 'sifre') {
        $y = ms($v, 'yeni'); if (mb_strlen($y) < 8 || strlen($y) > 72 || str_contains($y, "\0")) throw new Hata('Şifre en az 8, en çok 72 karakter olmalı.');
        q('update {uye} set sifre = ? where id = ?', sifreOz($y), $h['id']); q('delete from {baglanti} where uye = ?', $h['id']);
    } elseif ($i !== 'cikis') throw new Hata(BILINMEYEN);
    q('delete from {oturum} where uye = ?', $h['id']);
    return nesne();
}

// ---- Sunucu durumu
/** Tabloların boyutu; adlar panelin bildiği biçimde yazılır. */
function tabloBoy(): array {
    try { vt()->exec('SET SESSION information_schema_stats_expiry = 0'); } catch (PDOException) {} // yalnız MySQL 8'de vardır
    $l = [];
    foreach (satirlar("select table_name as ad, coalesce(data_length, 0) + coalesce(index_length, 0) as b, coalesce(table_rows, 0) as n from information_schema.tables where table_schema = database() and table_name like 'bilgin\\_%' order by 2 desc, 1") as $r) {
        $a = substr($r['ad'], strlen(ONEK)); $a = match ($a) { 'dosya' => 'storage.objects', 'oturum' => 'auth.sessions', 'baglanti' => 'auth.flow_state', default => "public.$a" };
        $l[] = ['ad' => $a, 'b' => (int) $r['b'], 'n' => (int) $r['n'], 'olu' => 0];
    }
    return $l;
}
function dosyaBoy(string $k = '1 = 1', mixed ...$p): array { return array_map('intval', satir("select count(*) as n, coalesce(sum(o.boyut), 0) as b from {dosya} o where $k", ...$p)); }
function sinirlar(): array { return ['vt' => max(0, (int) ayar('vt_sinir_mb')) * 1048576, 'alan' => max(0, (int) ayar('alan_sinir_mb')) * 1048576]; }
/** Sitedeki dosyaların toplamı ve türleri; 15 dakika saklanır. */
function siteBoy(): array {
    $s = satir("select son, veri from {is} where ad = 'site'"); if ($s && $s['son'] > time() - 900) return coz($s['veri']);
    $t = []; $b = $n = $son = 0;
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(dirname(__DIR__, 2), FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::LEAVES_ONLY, RecursiveIteratorIterator::CATCH_GET_CHILD) as $f) {
        if (!$f->isFile() || $f->isLink() || str_contains($f->getPathname(), '/api/veri/')) continue;
        $u = strtolower($f->getExtension()); $g = match (true) { in_array($u, ['png', 'jpg', 'webp', 'svg'], true) => 'Resimler', $u === 'js' => 'Betikler (js)', $u === 'php' => 'Sunucu kodu (php)', $u === 'apk' => 'Android uygulaması (apk)', $u === 'woff2' => 'Yazı tipleri', $u === 'html' || $u === 'css' => 'Sayfa ve biçim (html, css)', default => 'Diğer' };
        $t[$g] = ($t[$g] ?? 0) + $f->getSize(); $b += $f->getSize(); $n++; if ($u === 'html' || $u === 'js') $son = max($son, $f->getMTime());
    }
    arsort($t); $r = ['b' => $b, 'n' => $n, 'son' => $son, 'tur' => array_map(null, array_keys($t), array_values($t))];
    q("insert into {is} (ad, son, veri) values ('site', ?, ?) on duplicate key update son = ?, veri = ?", time(), json($r), time(), json($r));
    return $r;
}
function emir_alan(string $i, array $v): mixed {
    if ((ben()['rol'] ?? '') !== 'yonetici' || ben()['durum'] !== 'etkin') yetkisiz();
    $t = tabloBoy();
    return ['vt' => array_sum(array_column($t, 'b')), 'tablo' => $t, 'dosya' => dosyaBoy(), 'bos' => dosyaBoy(YETIM, time() - 3600), 'sinir' => sinirlar()];
}
function emir_sunucu(string $i, array $v): mixed {
    if ((ben()['rol'] ?? '') !== 'yonetici' || ben()['durum'] !== 'etkin') yetkisiz();
    if ($i !== 'al') {
        if ($i === 'ayrinti') return sunucuAyrinti(ben());
        if (!ben()['sahip']) yetkisiz();
        if ($i === 'hata-sil') { if (is_file(hataDosyasi())) @file_put_contents(hataDosyasi(), "<?php exit; ?>\n", LOCK_EX); return nesne(); }
        throw new Hata(BILINMEYEN);
    }
    $s = time(); $t = tabloBoy(); $d = [];
    try { foreach (satirlar("show global status where variable_name in ('Uptime', 'Threads_connected', 'Innodb_buffer_pool_read_requests', 'Innodb_buffer_pool_reads')") as $r) $d[strtolower($r['Variable_name'])] = (int) $r['Value']; } catch (PDOException) {}
    $say = fn(string $tablo, string $alan = 'zaman', string $k = '1 = 1') => array_map(fn($g) => sayi("select count(*) from {{$tablo}} where $alan > ? and $k", $s - $g * 86400), [1, 7, 30]);
    $ok = $d['innodb_buffer_pool_read_requests'] ?? 0;
    return ['vt' => array_sum(array_column($t, 'b')), 'tablo' => array_map(fn($x) => ['ad' => $x['ad'], 'b' => $x['b']], array_slice($t, 0, 10)), 'dosya' => dosyaBoy(), 'site' => siteBoy(), 'sinir' => sinirlar(),
        'surum' => (string) deger('select version()'), 'php' => PHP_VERSION, 'baslama' => $s - ($d['uptime'] ?? 0), 'bagli' => $d['threads_connected'] ?? 1, 'enbagli' => (int) deger('select @@max_connections'), 'isabet' => $ok ? round(100 * (1 - ($d['innodb_buffer_pool_reads'] ?? 0) / $ok), 1) : null,
        'olay' => ['giris' => $say('giris'), 'kayit' => $say('uye', 'kayit'), 'islem' => $say('panel_kayit'), 'mesaj' => $say('ozel'), 'sikayet' => $say('ozel', 'zaman', 'sikayet = 1'), 'istek' => $say('istek')]];
}
/** v.l verilirse yalnız seçilen bölümler silinir; verilmezse hepsi. Üyelere, derslere, mesajlara ve test sonuçlarına dokunan bir satır bu listede yoktur. */
function emir_temizlik(string $i, array $v): mixed {
    $u = ben(); if (!$u || $u['durum'] !== 'etkin' || $u['rol'] !== 'yonetici') yetkisiz();
    if (!in_array($i, ['say', 'sil'], true)) throw new Hata(BILINMEYEN);
    $s = time(); $l = []; $top = 0; $sec = is_array($v['l'] ?? null) ? $v['l'] : null;
    foreach ([
        ['bulmaca', 'Süresi dolmuş kayıt soruları', 'bulmaca', 'zaman < ?', $s - 1800, 'length(kimlik) + 30'],
        ['robot', '7 günden eski robot ziyaretleri', 'tekil', "bot <> '' and gun < ?", gunYaz(7), 'length(concat(kimlik, aygit, sayfa, ip)) + 60'],
        ['ziyaret', '90 günden eski ziyaret kayıtları', 'tekil', 'gun < ?', gunYaz(90), 'length(concat(kimlik, aygit, sayfa, ip)) + 60'],
        ['sayac', 'Eski çevrim içi sayaçları', 'ziyaret', 'son < ?', $s - 86400, 'length(kimlik) + 30'],
        ['goruntu', '7 günden eski sayfa açma izleri', 'goruntu_son', 'zaman < ?', $s - 604800, 'length(konu) + 60'],
        ['deneme', 'Eski giriş denemesi kayıtları', 'nick_deneme', 'zaman < ?', $s - 3600, 'length(anahtar) + 30'],
        ['anahtar', 'Uzun süredir kullanılmayan oturumlar', 'oturum', 'son < ?', $s - 180 * 86400, '150'],
        ['yarim', 'Süresi geçmiş e-posta bağlantıları', 'baglanti', 'bitis < ?', $s, '150'],
        ['is', 'Bitmiş oyun odası kayıtları', 'olay', 'zaman < ?', ($s - 300) * 1000, 'length(veri) + 100'],
    ] as [$k, $ad, $tablo, $kosul, $p, $boy]) {
        if ($i === 'sil' && $sec !== null && !in_array($k, $sec, true)) continue;
        $r = satir("select count(*) as n, coalesce(sum($boy), 0) as b from {{$tablo}} where $kosul", $p); $n = (int) $r['n'];
        if ($i === 'sil' && $n > 0) $n = q("delete from {{$tablo}} where $kosul", $p)->rowCount();
        $top += $n; $l[] = ['k' => $k, 'ad' => $ad, 'n' => $n, 'b' => (int) $r['b']];
    }
    if ($i === 'sil' && $top > 0) panelKayit($u['id'], "Artık veriler temizlendi: $top kayıt");
    return ['l' => $l, 'n' => $top];
}
