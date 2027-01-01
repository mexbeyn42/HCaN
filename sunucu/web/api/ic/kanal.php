<?php
// Canlı oyun odaları: kısa yoklama. İstemci bütün kanallarını tek istekte sorar; bekleyen istek yoktur, sunucuyu meşgul tutmaz.
declare(strict_types=1);
defined('BILGIN') || exit;

const ODA_OMUR = 25; // saniye: bu süre haber gelmezse oyuncu odadan çıkmış sayılır
function ms_(): int { return (int) (microtime(true) * 1000); }

/** İstek: {c, k: [{ad, son, a?, iz?}], g: [{k, e, v}], b: [kanal...]}  Cevap: {k: {ad: {son, l: [[olay, veri]...], p: {anahtar: veri}}}} */
function kanal(array $v): array {
    $u = etkin(); $c = ms($v, 'c'); if (!preg_match('/^[0-9a-f]{16,32}$/D', $c)) throw new Hata('Geçersiz bağlantı.'); $s = time();
    $gecerli = fn($ad) => is_string($ad) && preg_match('/^(oyun-[A-Z0-9]{6}|cagri-[0-9a-f-]{36})$/D', $ad); $o = [];
    $liste = fn(string $k) => array_slice(is_array($v[$k] ?? null) ? array_values($v[$k]) : [], 0, 40);
    foreach ($liste('b') as $ad) if ($gecerli($ad)) q('delete from {oda_kisi} where kanal = ? and baglanti = ?', $ad, $c);
    // Kimlik kaynaktan değil oturumdan yazılır: kimse başkasının adına odaya giremez, başkasının adına çağrı yollayamaz.
    foreach (array_slice($liste('k'), 0, 6) as $k) {
        if (!is_array($k) || !$gecerli($k['ad'] ?? null)) continue; $ad = $k['ad']; $a = $k['a'] ?? ''; $iz = $k['iz'] ?? null;
        if (!str_starts_with($ad, 'oyun-') || !is_array($iz) || !is_string($a) || !preg_match('/^[0-9-]{3,40}$/D', $a)) continue;
        $iz['uid'] = $u['id']; $iz = json($iz); if (strlen($iz) > 1000) continue;
        $var_ = satir('select baglanti, veri, son from {oda_kisi} where kanal = ? and anahtar = ?', $ad, $a);
        if (!$var_) { if (sayi('select count(*) from {oda_kisi} where kanal = ?', $ad) < 30) q('insert into {oda_kisi} (kanal, anahtar, baglanti, veri, son) values (?, ?, ?, ?, ?) on duplicate key update kanal = kanal', $ad, $a, $c, $iz, $s); }
        elseif ($var_['baglanti'] === $c && ($var_['veri'] !== $iz || $var_['son'] < $s - 5)) q('update {oda_kisi} set veri = ?, son = ? where kanal = ? and anahtar = ?', $iz, $s, $ad, $a);
    }
    $g = $liste('g');
    if ($g && sayi('select count(*) from {olay} where uye = ? and zaman > ?', $u['id'], ms_() - 60000) > 900) $g = [];
    foreach ($g as $x) {
        if (!is_array($x) || !$gecerli($x['k'] ?? null) || !in_array($x['e'] ?? null, ['d', 'm', 'h', 'a', 'c'], true) || !is_array($x['v'] ?? null)) continue;
        if (str_starts_with($x['k'], 'cagri-') !== ($x['e'] === 'c')) continue; if ($x['e'] === 'c') $x['v']['id'] = $u['id'];
        $d = json($x['v']); if (strlen($d) > 100000) continue;
        // Aynı odanın olayları sırayla yazılır ki okuyan, arada kalan bir olayı atlamasın.
        kilitle('oda:' . $x['k'], fn() => q('insert into {olay} (kanal, kimden, uye, olay, veri, zaman) values (?, ?, ?, ?, ?, ?)', $x['k'], $c, $u['id'], $x['e'], $d, ms_()));
    }
    foreach (array_slice($liste('k'), 0, 6) as $k) {
        if (!is_array($k) || !$gecerli($k['ad'] ?? null)) continue; $ad = $k['ad'];
        // Çağrı kanalını yalnız sahibi dinleyebilir; başkası yalnız yazabilir.
        if (str_starts_with($ad, 'cagri-') && $ad !== 'cagri-' . $u['id']) { $o[$ad] = ['son' => 0, 'l' => [], 'p' => nesne()]; continue; }
        $en = sayi('select max(id) from {olay} where kanal = ?', $ad); $son = is_int($k['son'] ?? null) ? min($k['son'], $en) : $en; $l = [];
        if ($son < $en) foreach (satirlar('select id, kimden, olay, veri from {olay} where kanal = ? and id > ? and zaman > ? order by id limit 200', $ad, $son, ms_() - 60000) as $r) { $son = $r['id']; if ($r['kimden'] !== $c) $l[] = [$r['olay'], json_decode($r['veri'])]; }
        if (!$l) $son = max($son, $en);
        $p = []; if (str_starts_with($ad, 'oyun-')) foreach (satirlar('select anahtar, veri from {oda_kisi} where kanal = ? and son > ? order by anahtar', $ad, $s - ODA_OMUR) as $r) $p[$r['anahtar']] = json_decode($r['veri']);
        $o[$ad] = ['son' => $son, 'l' => $l, 'p' => nesne($p)];
    }
    return ['k' => nesne($o)];
}
