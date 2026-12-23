<?php
// Ortak parçalar: ayarlar, veritabanı, hata, oturum, küçük yardımcılar.
declare(strict_types=1);
defined('BILGIN') || exit;

const ONEK = 'bilgin_', VERI = __DIR__ . '/../veri';
date_default_timezone_set('Europe/Istanbul');
mb_internal_encoding('UTF-8');

/** İstemciye kodu ve yazısıyla giden hata. */
final class Hata extends Exception {
    public function __construct(string $m, public string $kod = 'P0001', public int $durum = 0) {
        parent::__construct($m);
        if (!$durum) $this->durum = match ($kod) { 'PT401', '42501' => 401, 'PT403' => 403, 'PGRST202' => 404, default => 400 };
    }
}
function yetkisiz(string $m = 'Yetkin yok.'): never { throw new Hata($m, 'PT403'); }
function etkinDegil(string $m = 'Üyeliğin etkin değil.'): never { throw new Hata($m, 'PT401'); }

function ayar(string $k): mixed {
    static $a = null;
    if ($a === null) { ob_start(); try { $a = @include __DIR__ . '/../ayar.php'; } finally { ob_end_clean(); } if (!is_array($a)) $a = []; }
    return $a[$k] ?? null;
}
function siteAdresi(): string {
    $a = trim((string) ayar('adres'));
    return ($a !== '' ? rtrim($a, '/') : 'https://bilgin.tkbilgin.com') . '/';
}

// ---- Veritabanı
function vt(): PDO {
    static $p = null;
    if ($p) return $p;
    if ((string) ayar('vt_ad') === '') throw new RuntimeException('ayar.php doldurulmamis');
    $s = (string) ayar('vt_sunucu') ?: 'localhost'; $kapi = '';
    if (preg_match('/^(.+):(\d+)$/', $s, $m)) { $s = $m[1]; $kapi = ';port=' . $m[2]; }
    $yer = str_starts_with($s, '/') ? "unix_socket=$s" : "host=$s$kapi";
    $p = new PDO("mysql:$yer;dbname=" . ayar('vt_ad') . ';charset=utf8mb4', (string) ayar('vt_kullanici'), (string) ayar('vt_sifre'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_STRINGIFY_FETCHES => false, PDO::ATTR_TIMEOUT => 10,
    ]);
    $p->exec("SET NAMES utf8mb4 COLLATE utf8mb4_bin");
    $p->exec("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION', time_zone = '+03:00'");
    $p->exec('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
    return $p;
}
/** {tablo} yerine ön ekli ad konur; değerler her zaman ayrı gider. */
function q(string $sql, mixed ...$v): PDOStatement {
    $s = vt()->prepare(preg_replace('/\{(\w+)\}/', ONEK . '$1', $sql));
    foreach (array_values($v) as $i => $x) $s->bindValue($i + 1, is_bool($x) ? (int) $x : $x, $x === null ? PDO::PARAM_NULL : (is_int($x) || is_bool($x) ? PDO::PARAM_INT : PDO::PARAM_STR));
    $s->execute();
    return $s;
}
function satir(string $sql, mixed ...$v): ?array { $s = q($sql, ...$v); $r = $s->fetch(); $s->closeCursor(); return $r ?: null; }
function satirlar(string $sql, mixed ...$v): array { return q($sql, ...$v)->fetchAll(); }
function deger(string $sql, mixed ...$v): mixed { $r = satir($sql, ...$v); return $r === null ? null : reset($r); }
function sayi(string $sql, mixed ...$v): int { return (int) deger($sql, ...$v); }
function sutun(string $sql, mixed ...$v): array { return q($sql, ...$v)->fetchAll(PDO::FETCH_COLUMN); }
function varMi(string $sql, mixed ...$v): bool { return deger("select exists ($sql)", ...$v) == 1; }
function yerler(array $l): string { return implode(',', array_fill(0, max(1, count($l)), '?')); }

/** İşi tek parça yapar: hata olursa hiçbir şey yazılmaz; iki istek çakışırsa yeniden dener. */
function islem(callable $f): mixed {
    for ($n = 0; ; $n++) {
        vt()->beginTransaction();
        try { $r = $f(); vt()->commit(); return $r; }
        catch (Throwable $x) {
            if (vt()->inTransaction()) vt()->rollBack();
            $k = $x instanceof PDOException ? (int) ($x->errorInfo[1] ?? 0) : 0;
            if (($k === 1213 || $k === 1205 || $k === 1020) && $n < 4) { usleep(random_int(5000, 40000) * ($n + 1)); continue; }
            throw $x;
        }
    }
}
/** Aynı adla gelen istekler sıraya girer. */
function kilitle(string $ad, callable $f): mixed {
    $k = 'bilgin:' . substr(hash('sha256', ayar('vt_ad') . '|' . $ad), 0, 40);
    if (deger('select get_lock(?, 8)', $k) != 1) throw new Hata('Şu an çok fazla istek var. Biraz sonra yeniden dene.');
    try { return $f(); } finally { q('select release_lock(?)', $k)->closeCursor(); }
}

// ---- Gelen değerler: PostgreSQL'deki v->>'ad' gibi yazı döner
function metinYap(mixed $x): ?string {
    return match (true) { $x === null => null, is_bool($x) => $x ? 'true' : 'false', is_string($x) => $x, is_int($x) => (string) $x, default => json($x) };
}
function m(array $v, string $k): ?string { return metinYap($v[$k] ?? null); }
function ms(array $v, string $k): string { return m($v, $k) ?? ''; }
function tam(array $v, string $k): ?int {
    $x = m($v, $k); if ($x === null) return null;
    if (!preg_match('/^\s*[+-]?\d{1,18}\s*$/D', $x)) throw new Hata('invalid input syntax for type integer', '22P02');
    return (int) trim($x);
}
/** Boşsa null; sayı ya da üye numarası olarak bozuksa hata. */
function tamBos(array $v, string $k): ?int { return ms($v, $k) === '' ? null : tam($v, $k); }
function no(array $v, string $k = 'id'): ?string {
    $x = strtolower(trim(ms($v, $k))); if ($x === '') return null;
    if (!uuidMi($x)) throw new Hata('invalid input syntax for type uuid', '22P02');
    return $x;
}
function uuidMi(string $x): bool { return (bool) preg_match('/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/D', $x); }
function uuid(): string { $b = random_bytes(16); $b[6] = chr(ord($b[6]) & 15 | 64); $b[8] = chr(ord($b[8]) & 63 | 128); return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4)); }
function kirp(string $s): string { return trim($s, ' '); }
function sol(string $s, int $n): string { return mb_substr($s, 0, $n); }
function ilkSoz(string $ad): string { return explode(' ', kirp($ad), 2)[0]; }
function sade(?string $s): string {
    $s = mb_strtolower(strtr($s ?? '', ['İ' => 'i', 'I' => 'ı', 'Ç' => 'ç', 'Ğ' => 'ğ', 'Ö' => 'ö', 'Ş' => 'ş', 'Ü' => 'ü', 'Â' => 'â', 'Î' => 'î', 'Û' => 'û']));
    return strtr($s, ['ç' => 'c', 'ğ' => 'g', 'ı' => 'i', 'ö' => 'o', 'ş' => 's', 'ü' => 'u', 'â' => 'a', 'î' => 'i', 'û' => 'u']);
}
function json(mixed $x): string { return json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR); }
function coz(?string $s): array { $x = json_decode((string) $s, true); return is_array($x) ? $x : []; }
/** Boşken [] değil {} yazılması gereken değerler. */
function nesne(array $a = []): object { return (object) $a; }
function gunYaz(int $once = 0): string { return (new DateTimeImmutable('today'))->modify("-$once day")->format('Y-m-d'); }
function gunBasi(): int { return (new DateTimeImmutable('today'))->getTimestamp(); }
/** Satırdaki 0/1 değerlerini doğru/yanlışa, sayıları sayıya çevirir. */
function tur(array $r, string $bool = '', string $int = ''): array {
    foreach ($bool === '' ? [] : explode(' ', $bool) as $k) if (isset($r[$k])) $r[$k] = (bool) $r[$k];
    foreach ($int === '' ? [] : explode(' ', $int) as $k) if (isset($r[$k])) $r[$k] = (int) $r[$k];
    return $r;
}
function turler(array $l, string $bool = '', string $int = ''): array { return array_map(fn($r) => tur($r, $bool, $int), $l); }

// ---- İstek
function ip(): string {
    $b = (string) ayar('ip_basligi'); $x = '';
    if (preg_match('/^HTTP_[A-Z_]+$/D', $b)) $x = trim(explode(',', (string) ($_SERVER[$b] ?? ''))[0]);
    if (!filter_var($x, FILTER_VALIDATE_IP)) $x = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    return filter_var($x, FILTER_VALIDATE_IP) ? substr($x, 0, 45) : '';
}
/** Deneme sınırı için: IPv6'da bir evin bütün adresleri tek sayılır. */
function ipSinir(): string { $x = ip(); return str_contains($x, ':') ? inet_ntop(substr((string) inet_pton($x), 0, 8) . str_repeat("\0", 8)) . '/64' : $x; }
function tarayici(): string { return sol(mb_scrub((string) ($_SERVER['HTTP_USER_AGENT'] ?? '')), 400); }

// ---- Oturum: istemci jetonu kendi başlığıyla yollar; burada yalnız özeti aranır
function jetonOz(string $j): string { return hash('sha256', $j); }
function rastgele(int $n = 32): string { return b64($n > 0 ? random_bytes($n) : ''); }
function b64(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64c(string $s): string { return (string) base64_decode(strtr($s, '-_', '+/')); }
function oturum(): ?array {
    static $o = false;
    if ($o !== false) return $o;
    $j = (string) ($_SERVER['HTTP_X_BILGIN_JETON'] ?? '');
    if (!preg_match('/^[A-Za-z0-9_-]{43}$/D', $j)) return $o = null;
    $o = satir('select ozet, uye, tur, acilis, son from {oturum} where ozet = ? and son > ?', jetonOz($j), time() - 180 * 86400);
    if ($o && $o['son'] < time() - 3600) q('update {oturum} set son = ? where ozet = ?', time(), $o['ozet']);
    return $o;
}
const UYE_ALAN = 'id, eposta, ad, rol, durum, sahip, kod, son, gizli, dogrulandi, kayit';
function uyeGetir(?string $id): ?array { return $id === null ? null : satir('select ' . UYE_ALAN . ' from {uye} where id = ?', $id); }
function ben(): ?array { $o = oturum(); return $o ? uyeGetir($o['uye']) : null; }
function etkin(): array { $u = ben(); if (!$u || $u['durum'] !== 'etkin') etkinDegil(); return $u; }
function yonetici(): array { $u = etkin(); if ($u['rol'] !== 'yonetici') yetkisiz(); return $u; }

/** Son $sn saniyede bu adla kaç deneme olduğuna bakar. */
function deneme(string $ad, int $sn = 600): int { return sayi('select count(*) from {nick_deneme} where anahtar = ? and zaman >= ?', sol($ad, 255), time() - $sn); }
function denemeYaz(string $ad): void { q('insert into {nick_deneme} (anahtar, zaman) values (?, ?)', sol($ad, 255), time()); }

function gunlukYaz(string $s): void {
    $f = VERI . '/hata.php';
    if (@filesize($f) > 300000) @unlink($f);
    if (!is_file($f)) @file_put_contents($f, "<?php exit; ?>\n");
    @file_put_contents($f, date('Y-m-d H:i:s ') . str_replace(["\n", '<?'], [' ', '< ?'], $s) . "\n", FILE_APPEND | LOCK_EX);
}
function hataYaz(Throwable $x): void { gunlukYaz(get_class($x) . ': ' . $x->getMessage() . ' @ ' . basename($x->getFile()) . ':' . $x->getLine()); }
