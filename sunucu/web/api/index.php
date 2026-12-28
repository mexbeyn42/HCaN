<?php
// Bilgin sunucusu: uygulamanın bütün istekleri buraya gelir. index.php?is=<iş>
declare(strict_types=1);
if (PHP_VERSION_ID < 80200) { http_response_code(500); exit('PHP 8.2 ya da daha yeni bir sürüm gerekiyor.'); }
const BILGIN = 1;
// Hostingde kaynak ölçer kuruluysa (sunucu/kalkan/olcer.php) bu isteğin tüketimini de sayar.
if (is_file($olcer = dirname(__DIR__, 3) . '/bilgin-kalkan/olcer.php')) { require_once $olcer; TB_Olcer::basla('bilgin'); }
// Kalkan kuruluysa: forum panelinden engellenen ülke ve adresler Bilgin'i de kullanamaz. Kalkan hata verirse Bilgin açık kalır.
try {
    if (is_file($kalkan = dirname(__DIR__, 3) . '/bilgin-kalkan/kalkan.php')) { require_once $kalkan; $engelli = !TB_Kalkan::bilgin(); }
} catch (Throwable) { $engelli = false; }
if ($engelli ?? false) { http_response_code(403); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); exit('{"code":"KALKAN","message":"Bulunduğun yerden Bilgin kullanılamıyor."}'); }
// Hostingin değerleri raporda görünür; Bilgin'in istekleri daha dar sınırla çalışır ki takılan bir istek sunucuyu meşgul etmesin.
$GLOBALS['asil_ini'] = ['memory_limit' => ini_get('memory_limit'), 'max_execution_time' => ini_get('max_execution_time'), 'display_errors' => ini_get('display_errors')];
ini_set('memory_limit', '256M'); set_time_limit(60);
ini_set('display_errors', '0'); ini_set('zlib.output_compression', '0'); /* sıkıştırmayı web sunucusu yapar; dosya boyutu şaşmasın */ ini_set('html_errors', '0'); error_reporting(E_ALL);
set_error_handler(function (int $n, string $m, string $f, int $s): bool { if (error_reporting() & $n) throw new ErrorException($m, 0, $n, $f, $s); return true; });
foreach (['temel', 'izin', 'emir', 'panel', 'posta', 'hesap', 'dosya', 'kanal', 'bildir', 'is', 'sunucu', 'yorum', 'ozellik', 'mufredat', 'alt'] as $d) require __DIR__ . "/ic/$d.php";
$GLOBALS['sonra'] = [];

header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: no-referrer'); header('X-Robots-Tag: noindex'); header('X-LiteSpeed-Cache-Control: no-cache'); header_remove('X-Powered-By');
function cevap(mixed $x, int $durum = 200): void {
    http_response_code($durum); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json($x);
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();
}
function rpc(string $fn, array $v): mixed {
    $uye = in_array($fn, UYEYE, true); if (!$uye && !in_array($fn, HERKESE, true)) throw new Hata('Could not find the function', 'PGRST202');
    if ($uye && !oturum()) throw new Hata("permission denied for function $fn", '42501');
    if ($fn === 'emir_bot') return emir_bot(ms($v, 'k'), ms($v, 't')); // Google beklenirken işlem açık tutulmaz
    if ($fn === 'emir_sunucu' && m($v, 'i') === 'posta') { $u = yonetici(); if (!$u['sahip']) yetkisiz(); return sunucuPosta($u); } // e-posta beklenirken işlem açık tutulmaz
    if ($fn === 'emir_koruma') return islem(fn() => emir_koruma());
    if ($fn === 'emir_canli') return emir_canli();
    $p = is_array($v['v'] ?? null) && !($v['v'] && array_is_list($v['v'])) ? $v['v'] : [];
    if ($fn === 'emir_foto') return emir_foto($p);
    $i = m($v, 'i') ?? match ($fn) { 'emir_alan', 'emir_sunucu' => 'al', 'emir_temizlik' => 'say', default => throw new Hata('Could not find the function', 'PGRST202') };
    $is = fn() => islem(fn() => $fn($i, $p));
    return $fn === 'emir_nick' && $i === 'gir' ? kilitle('nick:' . sade(bosluk(ms($p, 'k'))), $is) : $is();
}

try {
    $is = is_string($_GET['is'] ?? null) ? $_GET['is'] : ''; $al = fn(string $k) => is_string($_GET[$k] ?? null) ? $_GET[$k] : '';
    if ($is === 'dosya' && $_SERVER['REQUEST_METHOD'] === 'GET') ekVer($al('y'), $al('b'), $al('i'));
    if ($is === 'cihaz') { cevap(cihazSor($al('k'))); exit; }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') throw new Hata('Yalnız uygulama kullanabilir.', 'PGRST202');
    if ($is === 'yukle') { cevap(ekYukle($al('y'))); }
    else {
        if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 3000000) throw new Hata('İstek çok büyük.', '54000', 413);
        $g = (string) file_get_contents('php://input'); $v = $g === '' ? [] : json_decode($g, true, 64); if (!is_array($v) || preg_match('/(?<!\\\\)(\\\\\\\\)*\\\\u0000/', $g)) throw new Hata('invalid input syntax for type json', '22P02');
        cevap(match ($is) {
            'rpc' => rpc($al('ad'), $v), 'kanal' => kanal($v), 'bildir' => bildir($v),
            'ek-bag' => ekBag(ms($v, 'ad'), tam($v, 'sure') ?? 3600),
            'ek-sil' => islem(function () use ($v) { yonetici(); return dosyaSil(array_slice(is_array($v['l'] ?? null) ? $v['l'] : [], 0, 200)); }),
            default => hesap($is, $v),
        });
    }
} catch (Hata $x) { cevap(['code' => $x->kod, 'message' => $x->getMessage()], $x->durum); $GLOBALS['sonra'] = []; }
catch (Throwable $x) { hataYaz($x); $GLOBALS['sonra'] = []; if (!headers_sent()) cevap(['code' => 'XX000', 'message' => 'Sunucuda bir sorun oldu.'], $x instanceof PDOException || $x instanceof RuntimeException ? 503 : 500); }
// Cevap gittikten sonra: silinen dosyalar, e-postalar ve dakikalık işler.
try { foreach ($GLOBALS['sonra'] as $f) $f(); dakika(); } catch (Throwable $x) { hataYaz($x); }
