<?php
// Profildeki seçmeli kartlar (alan.json), sınıf seçimi ve kurucunun verdiği yıldız. Kartlarda serbest yazı yoktur: çocuklar kişisel bilgi yazamaz.
declare(strict_types=1);
defined('BILGIN') || exit;

function ozellikAlan(): array { static $a = null; return $a ??= array_column(coz((string) file_get_contents(__DIR__ . '/alan.json'))['alan'], 4, 0); }
function sinifNo(string $s): int { return preg_match('/\d{1,2}/', $s, $m) && $m[0] >= 1 && $m[0] <= 12 ? (int) $m[0] : 0; }
function sinifim(string $uye): int { return sinifNo((string) deger('select sube from {profil} where uye = ?', $uye)); }
function emir_ozellik(string $i, array $v): mixed {
    $u = etkin(); $kim = no($v) ?? $u['id'];
    switch ($i) {
    case 'al':
        // Kimlik belirtmeyen kartları bütün üyeler görür; gizli üye yalnız yöneticiye ve kendine görünür.
        $r = satir('select t.rol, t.gizli, t.sahip, p.sube, p.ders, o.alan, o.yildiz from {uye} t left join {profil} p on p.uye = t.id left join {ozellik} o on o.uye = t.id where t.id = ?', $kim);
        if (!$r || ($r['gizli'] && $kim !== $u['id'] && $u['rol'] !== 'yonetici')) return nesne();
        return ['alan' => nesne(coz((string) $r['alan'])), 'sinif' => sinifNo((string) $r['sube']), 'ders' => (string) $r['ders'], 'yildiz' => (bool) $r['yildiz'], 'veren' => (bool) deger('select sahip from {uye} where id = ?', $u['id'])];
    case 'yaz':
        $d = []; $g = is_array($v['alan'] ?? null) ? $v['alan'] : [];
        foreach (ozellikAlan() as $k => $l) if (is_string($g[$k] ?? null) && isset($l[$g[$k]])) $d[$k] = $g[$k];
        $j = json_encode((object) $d, JSON_UNESCAPED_UNICODE); q("insert into {ozellik} (uye, alan) values (?, ?) on duplicate key update alan = ?", $u['id'], $j, $j); return ['alan' => nesne($d)];
    case 'sinif':
        $n = (int) ($v['n'] ?? 0); if ($n < 1 || $n > 12) throw new Hata('Sınıf geçersiz.');
        q('update {profil} set sube = ? where uye = ?', "$n. sınıf", $u['id']); return ['sinif' => $n];
    case 'yildiz':
        if (!deger('select sahip from {uye} where id = ?', $u['id'])) yetkisiz('Yıldızı yalnız kurucu verebilir.');
        if (!varMi('select 1 from {uye} where id = ?', $kim)) throw new Hata('Üye bulunamadı.');
        $n = ($v['n'] ?? '') == 1 ? 1 : 0; q("insert into {ozellik} (uye, alan, yildiz) values (?, '{}', ?) on duplicate key update yildiz = ?", $kim, $n, $n); saklaSil('rozet'); return ['yildiz' => (bool) $n];
    }
    throw new Hata('Bilinmeyen istek.');
}
