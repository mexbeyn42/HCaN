<?php
// Yönetim panelindeki ayrıntılı sunucu raporu: PHP, önbellek, veritabanı, güvenlik, görevler ve son hatalar.
declare(strict_types=1);
defined('BILGIN') || exit;

function boyYaz(float $b): string { foreach (['GB' => 1073741824, 'MB' => 1048576, 'KB' => 1024] as $a => $k) if ($b >= $k) return str_replace('.', ',', (string) round($b / $k, $b / $k < 10 ? 1 : 0)) . " $a"; return (int) $b . ' B'; }
function iniBoy(string $k): int { $x = trim((string) ini_get($k)); return $x === '-1' ? -1 : (int) ini_parse_quantity($x); }
function hataDosyasi(): string { return VERI . '/hata.php'; }

/** Bölümler: {ad, l: [[yazı, değer, durum]]}; durum: iyi, orta, kotu ya da boş. */
function sunucuAyrinti(array $u): array {
    $B = []; $ac = fn(bool $x) => $x ? 'Açık' : 'Kapalı'; $s = time(); $ini = fn(string $k) => (string) ini_get($k); $b = fn(string $k) => iniBoy($k) < 0 ? 'Sınırsız' : boyYaz(iniBoy($k));
    // index.php'nin kendi koyduğu sınırlar değil, hostingde ayarlı olan değerler gösterilir.
    $asil = $GLOBALS['asil_ini'] ?? []; $a = fn(string $k) => (string) ($asil[$k] ?? ini_get($k)); $goster = filter_var($a('display_errors'), FILTER_VALIDATE_BOOL);
    $sure = (int) $a('max_execution_time');
    // "gerek": Bilgin'in gerçek ihtiyacı. En büyük istek 5 MB'lık mesaj ekidir; formlar JSON gider, alan sınırına takılmaz.
    $yeter = fn(string $k, int $gerek) => iniBoy($k) <= 0 || iniBoy($k) >= $gerek ? 'iyi' : 'kotu'; $curl = function_exists('curl_version') ? curl_version() : []; $var = fn(string ...$k) => array_filter($k, 'extension_loaded') ? 'Evet' : 'Hayır';
    $gerekli = ['pdo_mysql', 'mbstring', 'openssl', 'curl', 'fileinfo', 'json', 'zlib']; $eksik = array_values(array_filter($gerekli, fn($k) => !extension_loaded($k)));
    $B[] = ['ad' => 'PHP ortamı', 'ust' => PHP_VERSION_ID >= 80300 && !$eksik ? 'Önerilen PHP sürümüne sahipsin. Bilgin\'in bütün özellikleri bu sunucuda sorunsuz çalışır.' : '', 'l' => [
        ['PHP sürümü', PHP_VERSION . ' (' . PHP_SAPI . ')', PHP_VERSION_ID >= 80300 ? 'iyi' : 'orta'],
        ['MySQL sürümü', (string) deger('select version()'), 'iyi'],
        ['PHP memory_limit', $a('memory_limit') . ' · bu sayfa ' . boyYaz(memory_get_peak_usage(true)) . ' kullandı', ($m = (int) ini_parse_quantity($a('memory_limit') ?: '0')) <= 0 || $m >= 67108864 ? 'iyi' : 'orta'],
        ['PHP post_max_size', $b('post_max_size') . ' · 6 MB yeter', $yeter('post_max_size', 6291456)],
        ['PHP upload_max_filesize', $b('upload_max_filesize') . ' · Bilgin kullanmaz', ''],
        ['PHP max_input_vars', $ini('max_input_vars') . ' · Bilgin kullanmaz', ''],
        ['PHP max_execution_time', $sure ? "$sure sn · 30 sn yeter" : 'Sınırsız', $sure >= 30 && $sure <= 300 ? 'iyi' : 'orta'],
        ['PHP max_input_time', $ini('max_input_time') . ' sn', ''],
        ['cURL sürümü', (string) ($curl['version'] ?? 'Yok'), $curl ? 'iyi' : 'kotu'],
        ['cURL SSL sürümü', (string) ($curl['ssl_version'] ?? 'Yok'), $curl ? 'iyi' : 'kotu'],
        ['OpenSSL sürümü', defined('OPENSSL_VERSION_TEXT') ? OPENSSL_VERSION_TEXT : 'Yok', defined('OPENSSL_VERSION_TEXT') ? 'iyi' : 'kotu'],
        ['Snuffleupagus etkin', $var('snuffleupagus'), ''],
        ['Imagick desteği', $var('imagick'), ''],
        ['EXIF desteği', $var('exif'), ''],
        ['GZip desteği', $var('zlib'), extension_loaded('zlib') ? 'iyi' : 'kotu'],
        ['gmp desteği', $var('gmp'), ''],
        ['intl desteği', $var('intl'), ''],
        ['ZipArchive desteği', $var('zip'), ''],
        ['Hataları ziyaretçiye gösterme', $ac($goster), $goster ? 'kotu' : 'iyi'],
        ['Hata kaydı (log_errors)', $ac(filter_var($ini('log_errors'), FILTER_VALIDATE_BOOL)), filter_var($ini('log_errors'), FILTER_VALIDATE_BOOL) ? 'iyi' : 'orta'],
        ['Sunucu saati', date('d.m.Y H:i:s') . ' (İstanbul)', ''],
    ]];
    $l = []; $o = function_exists('opcache_get_status') ? @opcache_get_status(false) : false;
    if (is_array($o)) {
        $m = $o['memory_usage']; $t = $o['opcache_statistics']; $dolu = 100 * ($m['used_memory'] + $m['wasted_memory']) / max(1, $m['used_memory'] + $m['free_memory'] + $m['wasted_memory']); $isabet = (float) $t['opcache_hit_rate'];
        $l[] = ['OPcache (hazır PHP kodu)', $ac((bool) $o['opcache_enabled']), $o['opcache_enabled'] ? 'iyi' : 'orta'];
        $l[] = ['OPcache isabeti', '%' . number_format($isabet, 2, ',', '.'), $isabet >= 90 || $t['hits'] < 1000 ? 'iyi' : 'orta'];
        $l[] = ['OPcache belleği', boyYaz($m['used_memory']) . ' / ' . $ini('opcache.memory_consumption') . ' MB', $dolu < 90 ? 'iyi' : 'orta'];
        $l[] = ['OPcache\'teki dosya', $t['num_cached_scripts'] . ' / ' . $t['max_cached_keys'], $t['num_cached_keys'] < .9 * $t['max_cached_keys'] ? 'iyi' : 'orta'];
        $l[] = ['OPcache dolup yeniden başlama', (string) $t['oom_restarts'], $t['oom_restarts'] ? 'orta' : 'iyi'];
        $l[] = ['JIT', $ac(!empty($o['jit']['on'])), ''];
    } else $l[] = ['OPcache (hazır PHP kodu)', 'Bilgi alınamadı', 'orta'];
    $t0 = hrtime(true); for ($i = 0; $i < 10; $i++) deger('select 1'); $sorgu = (hrtime(true) - $t0) / 1e7;
    $l[] = ['Dosya yolu önbelleği', boyYaz(realpath_cache_size()) . ' / ' . boyYaz(iniBoy('realpath_cache_size')), ''];
    $l[] = ['Veritabanı sorgu süresi', number_format($sorgu, 2, ',', '.') . ' ms', $sorgu < 5 ? 'iyi' : ($sorgu < 30 ? 'orta' : 'kotu')];
    $l[] = ['Bu isteğin sunucudaki süresi', (int) round((microtime(true) - ($_SERVER['REQUEST_TIME_FLOAT'] ?? microtime(true))) * 1000) . ' ms', ''];
    $l[] = ['Sıkıştırma', str_contains((string) ($_SERVER['HTTP_ACCEPT_ENCODING'] ?? ''), 'br') ? 'Tarayıcın Brotli destekliyor' : 'Gzip', ''];
    $B[] = ['ad' => 'Hız ve önbellek', 'l' => $l];

    $d = []; foreach (satirlar("show variables where variable_name in ('innodb_buffer_pool_size', 'max_connections', 'max_user_connections', 'max_allowed_packet', 'wait_timeout')") as $r) $d[strtolower($r['Variable_name'])] = $r['Value'];
    $sv = (string) deger('select version()');
    $B[] = ['ad' => 'Veritabanı ayarları', 'l' => [
        ['Sürüm', $sv, 'iyi'],
        ['Bağlantı', (string) (vt()->getAttribute(PDO::ATTR_CONNECTION_STATUS) ?? ''), ''],
        ['Karakter kümesi', (string) deger('select @@character_set_connection') . ' / ' . (string) deger('select @@collation_connection'), 'iyi'],
        ['Veritabanı belleği (buffer pool)', boyYaz((float) ($d['innodb_buffer_pool_size'] ?? 0)) . ' · bütün sunucuyla ortak', ''],
        ['Aynı anda bağlantı sınırı', ($d['max_connections'] ?? '–') . ' · hesabın için ' . (($d['max_user_connections'] ?? '0') === '0' ? 'sınırsız' : $d['max_user_connections']), ''],
        ['En büyük sorgu', boyYaz((float) ($d['max_allowed_packet'] ?? 0)), ''],
        ['Tablo türü', implode(', ', sutun("select distinct engine from information_schema.tables where table_schema = database() and table_name like 'bilgin\\_%'")), ''],
    ]];
    $yuk = function_exists('sys_getloadavg') ? @sys_getloadavg() : false; $bos = @disk_free_space(VERI); $top = @disk_total_space(VERI);
    $B[] = ['ad' => 'Sunucu', 'l' => array_values(array_filter([
        ['İşletim sistemi', @php_uname('s') . ' ' . @php_uname('r'), ''],
        ['Web sunucusu', sol((string) ($_SERVER['SERVER_SOFTWARE'] ?? '–'), 80), ''],
        ['Senin bağlantın', sol((string) ($_SERVER['SERVER_PROTOCOL'] ?? '–'), 20), ''],
        $yuk ? ['Sunucu yükü (1 / 5 / 15 dk)', implode(' / ', array_map(fn($x) => number_format($x, 1, ',', '.'), $yuk)) . ' · bütün sunucuyla ortak', ''] : null,
        $bos && $top ? ['Sunucu diski', boyYaz($bos) . ' boş / ' . boyYaz($top) . ' · bütün sunucuyla ortak', $bos / $top < .05 ? 'orta' : 'iyi'] : null,
    ]))];

    $ss = satir("select son from {is} where ad = 'cron'"); $gun = satir("select son from {is} where ad = 'gunluk'"); $once = $ss ? $s - (int) $ss['son'] : null;
    $B[] = ['ad' => 'Zamanlanmış görev', 'l' => [
        ['Son çalışma', $once === null ? 'Hiç çalışmadı' : ($once < 120 ? 'Az önce (' . $once . ' sn)' : date('d.m.Y H:i', (int) $ss['son'])), $once !== null && $once < 300 ? 'iyi' : 'orta'],
        ['Son günlük temizlik', $gun ? date('d.m.Y H:i', (int) $gun['son']) : 'Henüz yapılmadı', ''],
    ]];
    $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'; $kok = dirname(__DIR__, 2);
    $B[] = ['ad' => 'Güvenlik', 'l' => [
        ['Güvenli bağlantı (HTTPS)', $https ? 'Evet' : 'Hayır', $https ? 'iyi' : 'kotu'],
        ['Kurulum sayfası (kur.php)', is_file("$kok/kur.php") ? 'Hâlâ duruyor, sil' : 'Silinmiş', is_file("$kok/kur.php") ? 'orta' : 'iyi'],
        ['Kurulum şifresi', (string) ayar('kurulum_sifresi') === '' ? 'Boş' : 'Hâlâ yazılı, boşalt', (string) ayar('kurulum_sifresi') === '' ? 'iyi' : 'orta'],
        ['Dosya klasörüne yazma', is_writable(VERI . '/ek') ? 'Tamam' : 'Yazılamıyor', is_writable(VERI . '/ek') ? 'iyi' : 'kotu'],
        ['E-posta yolu', (string) ayar('smtp_sunucu') !== '' ? 'SMTP' : 'Hostingin kendi gönderimi', ''],
    ]];
    $ge = ['pdo_mysql' => 'Veritabanı', 'mbstring' => 'Türkçe harfler', 'openssl' => 'Şifreleme', 'curl' => 'Bildirim', 'fileinfo' => 'Dosya denetimi', 'json' => 'Veri', 'gd' => 'Resim', 'zlib' => 'Sıkıştırma'];
    $B[] = ['ad' => 'PHP eklentileri', 'l' => array_map(fn($k, $x) => ["$x ($k)", extension_loaded($k) ? 'Yüklü' : 'Yok', extension_loaded($k) ? 'iyi' : ($k === 'gd' ? '' : 'kotu')], array_keys($ge), $ge), 'not' => implode(', ', array_map(fn($x) => $x === 'Zend OPcache' ? 'OPcache' : $x, get_loaded_extensions()))];
    $r = ['b' => $B, 'sahip' => (bool) $u['sahip']];
    if ($u['sahip']) $r['hata'] = array_slice(array_values(array_filter(is_file(hataDosyasi()) ? (array) @file(hataDosyasi(), FILE_IGNORE_NEW_LINES) : [], fn($x) => $x !== '' && !str_starts_with($x, '<?php'))), -15);
    return $r;
}
/** Yöneticinin kendi adresine deneme e-postası; dakikada bir. */
function sunucuPosta(array $u): array {
    if (sayi("select son from {is} where ad = 'posta-dene'") > time() - 60) throw new Hata('Dakikada bir deneme yapılabilir. Biraz sonra yeniden dene.');
    q("insert into {is} (ad, son) values ('posta-dene', ?) on duplicate key update son = ?", time(), time());
    $e = (string) deger('select eposta from {uye} where id = ?', $u['id']);
    if (!postaGonder($e, 'Bilgin: deneme e-postası', ['Bu bir deneme e-postasıdır.', 'Bunu okuyabiliyorsan Bilgin e-posta gönderebiliyor.'], 'Bilgin\'i aç', siteAdresi())) throw new Hata('E-posta gönderilemedi. Sebebi aşağıdaki son hatalarda yazar.');
    return ['kime' => $e];
}
