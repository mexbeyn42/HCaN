<?php
// Mesaj ekleri: resim ve PDF, en çok 5 MB. Dosyalar web'den doğrudan açılamaz; yalnız süreli imzalı bağlantıyla verilir.
declare(strict_types=1);
defined('BILGIN') || exit;

const EK_TUR = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif', 'pdf' => 'application/pdf'], EK_EN = 5242880;
const EK_AD = '#^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{24}\.(jpg|png|webp|gif|pdf)$#D';

function ekYolu(string $ad): string { if (!preg_match(EK_AD, $ad)) throw new Hata('Dosya bulunamadı.'); return VERI . '/ek/' . $ad . '.dat'; }
/** Kaydı hemen, dosyanın kendisini işlem kesinleşince siler. */
function dosyaSil(array $adlar): array {
    $l = [];
    foreach ($adlar as $a) if (is_string($a) && preg_match(EK_AD, $a) && q('delete from {dosya} where ad = ?', $a)->rowCount()) { $l[] = ['name' => $a]; $GLOBALS['sonra'][] = function () use ($a) { @unlink(ekYolu($a)); @rmdir(dirname(ekYolu($a))); }; }
    return $l;
}
function imzaAnahtari(): string {
    $x = deger("select veri from {is} where ad = 'imza'"); if ($x) return $x;
    q("insert ignore into {is} (ad, veri) values ('imza', ?)", bin2hex(random_bytes(32))); return (string) deger("select veri from {is} where ad = 'imza'");
}
function ekImza(string $ad, int $bitis): string { return b64(hash_hmac('sha256', "ek|$ad|$bitis", imzaAnahtari(), true)); }

/** Yükleme: yalnızca etkin üye, kendi klasörüne, günde en çok 20 dosya. Gerçek tür dosyanın içinden okunur. */
function ekYukle(string $ad): array {
    $u = etkin(); $a = ayarSatir(); $yok = fn(string $m) => new Hata($m, 'storage', 403);
    if (!preg_match(EK_AD, $ad, $e) || explode('/', $ad)[0] !== $u['id'] || !($u['rol'] === 'yonetici' || $a['ozel'] && $a['dosya'])) throw $yok('new row violates row-level security policy');
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > EK_EN) throw new Hata('The object exceeded the maximum allowed size', 'storage', 413);
    $f = fopen('php://input', 'rb'); $b = (string) stream_get_contents($f, EK_EN + 1); fclose($f);
    if ($b === '' || strlen($b) > EK_EN) throw new Hata('The object exceeded the maximum allowed size', 'storage', 413);
    $t = EK_TUR[$e[1]]; $g = (new finfo(FILEINFO_MIME_TYPE))->buffer($b);
    if ($g !== $t || ($t !== 'application/pdf' && (@getimagesizefromstring($b)['mime'] ?? '') !== $t) || ($t === 'application/pdf' && !str_starts_with($b, '%PDF-'))) throw new Hata('mime type is not supported', 'storage', 415);
    return kilitle('ek:' . $u['id'], function () use ($ad, $u, $b, $t, $yok) {
        if (sayi('select count(*) from {dosya} where uye = ? and zaman > ?', $u['id'], time() - 86400) >= 20) throw $yok('new row violates row-level security policy');
        if (varMi('select 1 from {dosya} where ad = ?', $ad)) throw new Hata('The resource already exists', 'storage', 409);
        $y = ekYolu($ad); if (!is_dir(dirname($y)) && !@mkdir(dirname($y), 0755, true) && !is_dir(dirname($y))) throw new RuntimeException('ek klasoru acilamadi');
        if (@file_put_contents($y, $b, LOCK_EX) !== strlen($b)) { @unlink($y); throw new RuntimeException('dosya yazilamadi'); }
        @chmod($y, 0644); q('insert into {dosya} (ad, uye, tur, boyut, zaman) values (?, ?, ?, ?, ?)', $ad, $u['id'], $t, strlen($b), time());
        return ['path' => $ad];
    });
}
/** Açma: yükleyen, mesajın alıcısı ve yönetici. */
function ekBag(string $ad, int $sure): array {
    $u = etkin(); $yok = new Hata('Object not found', 'storage', 404);
    if (!preg_match(EK_AD, $ad) || !($d = satir('select boyut, zaman from {dosya} where ad = ?', $ad))) throw $yok;
    if (!($u['rol'] === 'yonetici' || explode('/', $ad)[0] === $u['id'] || varMi('select 1 from {ozel} where dosya = ? and kime = ?', $ad, $u['id']))) throw $yok;
    $b = time() + max(10, min(3600, $sure)); return ['yol' => 'index.php?is=dosya&y=' . rawurlencode($ad) . "&b=$b&i=" . ekImza($ad, $b), 'boyut' => (int) $d['boyut'], 'zaman' => (int) $d['zaman']];
}
function ekVer(string $ad, string $bitis, string $imza): never {
    $y = null;
    if (preg_match(EK_AD, $ad, $e) && ctype_digit($bitis) && (int) $bitis > time() && hash_equals(ekImza($ad, (int) $bitis), $imza) && varMi('select 1 from {dosya} where ad = ?', $ad)) $y = ekYolu($ad);
    if (!$y || !is_file($y)) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); exit('Dosya bulunamadı ya da bağlantının süresi doldu.'); }
    header('Content-Type: ' . EK_TUR[$e[1]]); header('Content-Length: ' . filesize($y)); header('Content-Disposition: inline; filename="bilgin-dosya.' . $e[1] . '"');
    header('Cache-Control: private, max-age=3000'); if ($e[1] !== 'pdf') header("Content-Security-Policy: default-src 'none'; sandbox");
    while (ob_get_level()) ob_end_clean(); readfile($y); exit;
}
