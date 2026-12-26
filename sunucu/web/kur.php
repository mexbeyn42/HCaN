<?php
// Bilgin kurulum sayfası. Yalnız api/ayar.php içindeki kurulum şifresi doluyken ve doğru yazılınca çalışır. İş bitince bu dosyayı sil.
declare(strict_types=1);
if (PHP_VERSION_ID < 80200) { http_response_code(500); exit('Bu uygulama PHP 8.2 ya da daha yenisini ister. Hosting panelinden PHP surumunu 8.4 sec.'); }
const BILGIN = 1;
ini_set('display_errors', '0'); error_reporting(E_ALL); @set_time_limit(300); @ini_set('memory_limit', '512M');
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex'); header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"); header_remove('X-Powered-By');
$h = fn($x) => htmlspecialchars((string) $x, ENT_QUOTES);

function sayfa(string $ic): never {
    echo '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bilgin kurulumu</title><style>
    body{margin:0;background:#eaf0f7;color:#103452;font:17px/1.5 system-ui,Arial,sans-serif}main{max-width:680px;margin:0 auto;padding:24px 16px 60px}h1{font-size:28px;margin:8px 0 16px}h2{font-size:20px;margin:0 0 8px}
    section{background:#fff;border:1px solid #cfdbe8;border-radius:14px;padding:18px;margin:0 0 16px}label{display:block;font-weight:600;margin:12px 0 4px}input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:11px;font:inherit;border:1px solid #9fb3c8;border-radius:9px;background:#fff;color:inherit}
    button{margin-top:16px;padding:12px 20px;font:inherit;font-weight:700;color:#fff;background:#1b679f;border:0;border-radius:10px;cursor:pointer}ul{list-style:none;margin:0;padding:0}li{padding:9px 0;border-top:1px solid #e3ebf3}li:first-child{border:0}small{display:block;color:#51677c}
    .i b:first-child{color:#13693a}.u b:first-child{color:#8a5200}.k b:first-child{color:#a81e1e}.hata{border-color:#a81e1e;background:#fff3f3}.tamam{border-color:#13693a;background:#f0faf3}a{color:#1b679f}code{background:#eaf0f7;padding:1px 5px;border-radius:5px;word-break:break-all}</style></head><body><main><h1>Bilgin kurulumu</h1>' . $ic . '</main></body></html>';
    exit;
}
$kutu = fn(string $t, string $x) => "<section class=\"$t\">$x</section>";

foreach (['ayar.php', 'index.php', 'ic/temel.php', 'ic/kurulum.sql', 'ic/aktar.php'] as $f) if (!is_file(__DIR__ . "/api/$f")) sayfa($kutu('hata', "<h2>Dosya eksik</h2><p><code>api/$f</code> bulunamadı. <b>1-ftp-bilgin-klasorune</b> içindeki her şeyi eksiksiz yükle.</p>"));
set_error_handler(function (int $n, string $m, string $f, int $s): bool { if (error_reporting() & $n) throw new ErrorException($m, 0, $n, $f, $s); return true; });
foreach (['temel', 'izin', 'emir', 'panel', 'posta', 'hesap', 'dosya', 'kanal', 'bildir', 'is', 'aktar'] as $d) require __DIR__ . "/api/ic/$d.php";
$GLOBALS['sonra'] = [];
try { $sifre = (string) ayar('kurulum_sifresi'); } catch (ParseError $x) { sayfa($kutu('hata', '<h2>api/ayar.php bozulmuş</h2><p>Dosyanın ' . $x->getLine() . '. satırı civarında bir tırnak ya da virgül eksik. Zip içindeki ilk hâlinden yeniden doldur; yalnız tırnakların içini değiştir. Şifrende <code>\'</code> işareti varsa önüne <code>\\</code> koy.</p>')); }
if (mb_strlen($sifre) < 10) sayfa($kutu('', '<h2>Kurulum kapalı</h2><p>Kurulumu açmak için <code>api/ayar.php</code> dosyasında <code>kurulum_sifresi</code> karşısına kendi uydurduğun en az 10 karakterlik bir şifre yaz ve bu sayfayı yenile.</p><p>Kurulumu bitirdiysen burada işin yok: <a href="./">Bilgin\'i aç</a>.</p>'));

// ---- Giriş: doğru şifreden sonra bir saat geçerli bir anahtar verilir; şifre sayfaya yazılmaz.
$anahtar = fn(int $t) => $t . '.' . hash_hmac('sha256', "kur|$t|" . ayar('vt_ad'), $sifre);
$al = fn(string $k) => is_string($_POST[$k] ?? null) ? $_POST[$k] : '';
$a = $al('anahtar'); $t = (int) $a; $girdi = $a !== '' && $t <= time() && $t > time() - 3600 && hash_equals($anahtar($t), $a); $uyari = '';
if (!$girdi && $al('sifre') !== '') {
    // Denemeler sıraya girer ve her biri bir saniye sürer.
    $f = @fopen(is_dir(VERI) && is_writable(VERI) ? VERI . '/kur.kilit' : __FILE__, is_dir(VERI) && is_writable(VERI) ? 'c' : 'r'); if ($f) flock($f, LOCK_EX); sleep(1);
    $girdi = hash_equals(hash('sha256', $sifre), hash('sha256', $al('sifre'))); if ($f) { flock($f, LOCK_UN); fclose($f); }
    if (!$girdi) $uyari = $kutu('hata', '<b>Kurulum şifresi yanlış.</b> api/ayar.php içindeki şifreyi yaz.');
}
if (!$girdi) sayfa($uyari . $kutu('', '<form method="post"><h2>Kurulum şifresi</h2><p>api/ayar.php dosyasına yazdığın kurulum şifresi.</p><label for="s">Şifre</label><input id="s" type="password" name="sifre" required autofocus autocomplete="off"><button>Devam et</button></form>'));
$gizli = '<input type="hidden" name="anahtar" value="' . $h($anahtar(time())) . '">';

// ---- Denetimler
$L = []; $engel = false;
$ekle = function (string $ad, bool $ok, string $not = '', bool $sart = true) use (&$L, &$engel) { $L[] = '<li class="' . ($ok ? 'i' : ($sart ? 'k' : 'u')) . '"><b>' . ($ok ? '✓' : ($sart ? '✕' : '!')) . "</b> $ad" . ($not !== '' ? "<small>$not</small>" : '') . '</li>'; if (!$ok && $sart) $engel = true; };
$ekle('PHP ' . $h(PHP_VERSION), true);
$eksik = array_filter(['pdo_mysql', 'mbstring', 'openssl', 'curl', 'fileinfo', 'json'], fn($x) => !extension_loaded($x));
$ekle('PHP eklentileri', !$eksik, $eksik ? 'Eksik: ' . $h(implode(', ', $eksik)) . '. Hosting panelinde "PHP Eklentileri" (Select PHP Version → Extensions) bölümünden aç.' : '');
$bayt = function (string $x): int { $n = (int) $x; return match (strtolower(substr(trim($x), -1))) { 'g' => $n << 30, 'm' => $n << 20, 'k' => $n << 10, default => $n }; };
$pm = $bayt((string) ini_get('post_max_size')); $ekle('Yükleme sınırı', $pm === 0 || $pm >= 6 << 20, $pm && $pm < 6 << 20 ? 'post_max_size ' . $h(ini_get('post_max_size')) . '. 5 MB\'lık ekler için panelden en az 8M yap.' : '', false);
$yaz = false; try { if (!is_dir(VERI)) @mkdir(VERI, 0755, true); $yaz = @file_put_contents(VERI . '/deneme.txt', 'x') === 1 && @unlink(VERI . '/deneme.txt'); } catch (Throwable) {}
$ekle('api/veri klasörüne yazma', $yaz, $yaz ? '' : 'FTP programında api/veri klasörünün iznini 755 yap; olmazsa 775.');
$ssl = ($_SERVER['HTTPS'] ?? 'off') !== 'off' || str_starts_with((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''), 'https'); $ekle('Güvenli bağlantı (https)', $ssl, $ssl ? '' : 'Panelden bu alan adına ücretsiz SSL (Let\'s Encrypt / AutoSSL) kur. SSL olmadan telefon bildirimi ve çevrimdışı kullanım çalışmaz.', false);
$vt = false; $sahip = null; $mesaj = '';
try {
    vt(); $vt = true; $var_ = sayi("select count(*) from information_schema.tables where table_schema = database() and table_name like 'bilgin\\_%'"); $surum = (string) deger('select version()');
    tablolariKur(); $n = sayi("select count(*) from information_schema.tables where table_schema = database() and table_name like 'bilgin\\_%'");
    $ekle('Veritabanı bağlantısı', true, $h($surum)); $ekle("Tablolar ($n)", $n >= substr_count((string) file_get_contents(__DIR__ . '/api/ic/kurulum.sql'), 'CREATE TABLE'), $var_ < $n ? 'Eksik tablolar şimdi açıldı.' : '');
    if ($girdi && $yaz && !$eksik) { $x = pushAnahtar(); $ekle('Bildirim anahtarı', strlen(vapid('https://ornek.invalid/x', $x)) > 200); }
    $sahip = satir('select id, eposta, ad from {uye} where sahip = 1');
} catch (Throwable $x) {
    hataYaz($x); $k = $x instanceof PDOException ? (int) ($x->errorInfo[1] ?? $x->getCode()) : 0;
    $ekle($vt ? 'Tablolar' : 'Veritabanı bağlantısı', false, match (true) { ayar('vt_ad') === '' => 'api/ayar.php içinde veritabanı bilgileri boş.', $k === 1045 => 'Kullanıcı adı ya da şifre yanlış. Hostingde adın başında çoğu zaman hesap adı olur: hesap_bilgin.', $k === 1044 => 'Kullanıcının bu veritabanına yetkisi yok. Panelde kullanıcıyı veritabanına ekle ve bütün yetkileri ver.', $k === 1049 => 'Bu adda bir veritabanı yok.', $k === 2002 => 'Veritabanı sunucusuna ulaşılamadı. vt_sunucu çoğu zaman localhost olur.', default => 'Hata: ' . $h($x->getMessage()) });
}
if (extension_loaded('curl') && $vt) {
    $ag = function (string $u, ?string $g = null): int { $c = curl_init($u); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_CONNECTTIMEOUT => 4] + ($g === null ? [] : [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $g, CURLOPT_HTTPHEADER => ['Content-Type: application/json']])); curl_exec($c); return (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE); };
    $r = $ag(siteAdresi() . 'api/index.php?is=rpc&ad=emir', '{"i":"acik"}'); $ekle('Uygulama adresi: ' . $h(siteAdresi()), $r === 200, $r === 200 ? '' : ($r ? "Sunucu $r cevabı verdi." : 'Sunucu kendi adresini açamadı.') . ' ayar.php içindeki adresi ve SSL\'i denetle. Bu sayfayı o adresten açabiliyorsan sorun olmayabilir.', false);
    if ($r === 200) { file_put_contents(VERI . '/acik.txt', 'x'); $k = $ag(siteAdresi() . 'api/veri/acik.txt'); @unlink(VERI . '/acik.txt'); $ekle('api klasörünün içi dışarıya kapalı', $k === 403 || $k === 404, $k === 200 ? 'DİKKAT: .htaccess dosyaları çalışmıyor ya da yüklenmemiş. FTP programında gizli dosyaları göster ve .htaccess dosyalarını da yükle.' : ''); }
    $ekle('Dışarıya bağlantı (telefon bildirimi ve Google doğrulaması için)', $dis = $ag('https://www.google.com/generate_204') === 204, $dis ? '' : 'Hosting dışarıya bağlantıyı kapatmış olabilir. Uygulama yine çalışır; telefona bildirim gitmez.', false);
}
$rapor = $kutu('', '<h2>Denetim</h2><ul>' . implode('', $L) . '</ul>');
if ($engel) sayfa($rapor . $kutu('hata', "<h2>Önce kırmızı satırları düzelt</h2><form method=\"post\">$gizli<button>Yeniden denetle</button></form>"));

// ---- İşler
$is = $al('is');
try {
    if ($is === 'posta') {
        $e = epostaSade($al('kime')); if (!epostaMi($e)) throw new Hata('E-posta adresi geçersiz.');
        $mesaj = postaGonder($e, 'Bilgin: deneme e-postası', ['Bu bir deneme e-postasıdır.', 'Bunu okuyabiliyorsan Bilgin e-posta gönderebiliyor.'], 'Bilgin\'i aç', siteAdresi()) ? $kutu('tamam', '<b>E-posta sunucuya verildi.</b> Birkaç dakika içinde gelmezse Gereksiz (Spam) kutusuna bak.') : $kutu('hata', '<b>E-posta gönderilemedi.</b> Sebebi <code>api/veri/hata.php</code> dosyasının son satırında. ayar.php içindeki SMTP bilgilerini doldur ya da <code>eposta_dogrulama</code> karşısına <code>false</code> yaz.');
    } elseif ($is === 'yonetici' && !$sahip) {
        $e = epostaSade($al('eposta')); $ad = sol(bosluk($al('ad')), 90); $s = $al('yeni');
        if ($ad === '') throw new Hata('Adını yaz.'); if (!epostaMi($e)) throw new Hata('E-posta adresi geçersiz.'); if ($s !== $al('yeni2')) throw new Hata('İki şifre aynı değil.');
        if (mb_strlen($s) < 8) throw new Hata('Şifre en az 8 karakter olmalı.'); sifreUygun($s);
        kilitle('kur', fn() => islem(function () use ($e, $ad, $s, $al) {
            if (varMi('select 1 from {uye} where sahip = 1')) throw new Hata('Ana yönetici zaten var.'); $id = uuid();
            q("insert into {uye} (id, eposta, ad, rol, durum, sahip, kod, sifre, dogrulandi, kayit) values (?, ?, ?, 'yonetici', 'etkin', 1, ?, ?, ?, ?)", $id, $e, $ad, takipKodu(), sifreOz($s), time(), time());
            profilAc($id); profilYaz($id, ['nick' => $al('nick')]);
        })); $sahip = satir('select id, eposta, ad from {uye} where sahip = 1');
        $mesaj = $kutu('tamam', '<h2>Kurulum bitti</h2><p>Ana yönetici hesabın açıldı.</p>');
    } elseif ($is === 'aktar') {
        // Kurulu sistemde aktarma her şeyi sildiği için ana yöneticinin şifresi de istenir.
        if ($sahip) hesapGiris(['email' => $sahip['eposta'], 'password' => $al('sahip_sifre')]);
        if ($sahip && $al('eminim') !== '1') throw new Hata('Onay kutusunu işaretle.');
        $d = $_FILES['dosya'] ?? null; $yol = '';
        if (is_array($d) && ($d['error'] ?? 4) === UPLOAD_ERR_OK && is_uploaded_file($d['tmp_name'])) $yol = $d['tmp_name'];
        elseif (is_array($d) && in_array($d['error'], [1, 2], true)) throw new Hata('Dosya hostingin yükleme sınırından (' . ini_get('upload_max_filesize') . ') büyük. FTP ile api/veri klasörüne bilgin-uyeler.csv adıyla koy ve dosya seçmeden yeniden dene.');
        else foreach (['csv', 'json'] as $u) if (is_file(VERI . "/bilgin-uyeler.$u")) $yol = VERI . "/bilgin-uyeler.$u";
        if ($yol === '') throw new Hata('Dosya seç ya da FTP ile api/veri/bilgin-uyeler.csv olarak koy.');
        $r = kilitle('kur', fn() => aktar((string) file_get_contents($yol)));
        foreach (['csv', 'json'] as $u) @unlink(VERI . "/bilgin-uyeler.$u");
        foreach ($GLOBALS['sonra'] as $f) $f(); $sahip = satir('select id, eposta, ad from {uye} where sahip = 1');
        $mesaj = $kutu('tamam', '<h2>Aktarma bitti</h2><p>' . $h($r) . '</p><p><b>Bilgisayarındaki aktarma dosyasını şimdi sil:</b> içinde üyelerin e-postaları ve şifre özetleri var. Sunucuya koyduğun kopya silindi.</p>');
    }
} catch (Throwable $x) { if (!$x instanceof Hata) hataYaz($x); $mesaj = $kutu('hata', '<b>Olmadı:</b> ' . $h($x instanceof Hata ? ($x->kod === 'invalid_credentials' ? 'Ana yöneticinin şifresi yanlış.' : $x->getMessage()) : 'Beklenmeyen bir sorun oldu. Ayrıntısı api/veri/hata.php dosyasında. Hiçbir şey değiştirilmedi.')); }

$dg = fn(string $k) => $mesaj !== '' && !$sahip ? $h($al($k)) : '';
$ic = $mesaj;
if ($sahip) $ic .= $kutu('tamam', '<h2>Bilgin kurulu</h2><p>Ana yönetici: <b>' . $h($sahip['ad']) . '</b></p><p><b>Şimdi iki şey yap:</b><br>1. <code>api/ayar.php</code> içindeki <code>kurulum_sifresi</code> karşısını yeniden boş bırak.<br>2. Sunucudan <code>kur.php</code> dosyasını sil.</p><p><a href="./">Bilgin\'i aç ve giriş yap</a></p>');
$ic .= $rapor;
if (!$sahip) $ic .= $kutu('', "<form method=\"post\"><h2>Ana yönetici hesabı</h2><p>Bu hesap her şeyi yönetir ve silinemez.</p>$gizli<input type=\"hidden\" name=\"is\" value=\"yonetici\"><label for=\"ad\">Adın soyadın</label><input id=\"ad\" name=\"ad\" required maxlength=\"90\" value=\"{$dg('ad')}\"><label for=\"nick\">Nick (sitede görünür, boş bırakabilirsin)</label><input id=\"nick\" name=\"nick\" maxlength=\"20\" value=\"{$dg('nick')}\"><label for=\"ep\">E-posta</label><input id=\"ep\" type=\"email\" name=\"eposta\" required maxlength=\"100\" value=\"{$dg('eposta')}\"><label for=\"y1\">Şifre (en az 8 karakter)</label><input id=\"y1\" type=\"password\" name=\"yeni\" required minlength=\"8\" autocomplete=\"new-password\"><label for=\"y2\">Şifre, bir daha</label><input id=\"y2\" type=\"password\" name=\"yeni2\" required minlength=\"8\" autocomplete=\"new-password\"><button>Kurulumu bitir</button></form>");
$ic .= $kutu('', "<form method=\"post\"><h2>E-postayı dene</h2><p>Kayıt doğrulama ve şifre yenileme e-postaları gidiyor mu?</p>$gizli<input type=\"hidden\" name=\"is\" value=\"posta\"><label for=\"km\">Kendi e-posta adresin</label><input id=\"km\" type=\"email\" name=\"kime\" required><button>Deneme e-postası yolla</button></form>");
$ic .= $kutu('', "<form method=\"post\" enctype=\"multipart/form-data\"><h2>İsteğe bağlı: eski üyeleri taşı</h2><p>Supabase'deki üyeleri taşımak istiyorsan zip içindeki <b>3-istege-bagli-uye-tasima</b> klasörünü oku." . ($sahip ? ' <b>Bu işlem buradaki bütün üyeleri ve kayıtları silip dosyadakileri koyar.</b>' : ' Taşırsan yukarıdaki ana yönetici hesabını açmana gerek yok; eski hesabın ve şifren gelir.') . "</p>$gizli<input type=\"hidden\" name=\"is\" value=\"aktar\"><label for=\"ds\">Supabase'den indirdiğin dosya</label><input id=\"ds\" type=\"file\" name=\"dosya\" accept=\".csv,.json,.txt\">" . ($sahip ? '<label for="ss">Buradaki ana yöneticinin şifresi</label><input id="ss" type="password" name="sahip_sifre" required autocomplete="off"><label><input type="checkbox" name="eminim" value="1" required> Buradaki kayıtların silineceğini biliyorum</label>' : '') . '<button>Üyeleri taşı</button></form>');
sayfa($ic);
