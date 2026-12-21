<?php
/**
 * Plugin Name: EMİR (4. Sınıf Ders)
 * Description: 4. sınıf ders uygulaması. /ders/ adresinde çalışır; üyelik, çevrim içi takip ve Android/iPhone kurulumu içerir.
 * Version: 1.2.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Tek Bilgin
 */
if (!defined('ABSPATH')) exit;
define('TBD_SURUM', '1.2.0');
define('TBD_DB', '2');
require __DIR__ . '/posta.php';
require __DIR__ . '/api.php';

function tbd_t($ad) { global $wpdb; return $wpdb->prefix . 'tbd_' . $ad; }

function tbd_kur() {
    global $wpdb; require_once ABSPATH . 'wp-admin/includes/upgrade.php'; $k = $wpdb->get_charset_collate();
    dbDelta('CREATE TABLE ' . tbd_t('uye') . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  kad varchar(100) NOT NULL,
  ad varchar(100) NOT NULL,
  sifre varchar(255) NOT NULL,
  rol varchar(10) NOT NULL,
  durum varchar(10) NOT NULL,
  sahip tinyint(1) NOT NULL DEFAULT 0,
  kod char(6) NOT NULL,
  kayit int(10) unsigned NOT NULL,
  son int(10) unsigned NOT NULL DEFAULT 0,
  ilerleme longtext,
  jeton char(64) DEFAULT NULL,
  jeton_sure int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY  (id),
  UNIQUE KEY kad (kad),
  UNIQUE KEY kod (kod)
) $k;");
    dbDelta('CREATE TABLE ' . tbd_t('oturum') . " (
  anahtar char(64) NOT NULL,
  uye bigint(20) unsigned NOT NULL,
  bitis int(10) unsigned NOT NULL,
  PRIMARY KEY  (anahtar),
  KEY uye (uye)
) $k;");
    dbDelta('CREATE TABLE ' . tbd_t('gun') . " (
  uye bigint(20) unsigned NOT NULL,
  gun date NOT NULL,
  sn int(10) unsigned NOT NULL DEFAULT 0,
  dinle int(10) unsigned NOT NULL DEFAULT 0,
  soru int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY  (uye,gun)
) $k;");
    dbDelta('CREATE TABLE ' . tbd_t('test') . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  uye bigint(20) unsigned NOT NULL,
  kimlik char(24) NOT NULL,
  ad varchar(100) NOT NULL,
  dogru smallint(5) unsigned NOT NULL,
  soru smallint(5) unsigned NOT NULL,
  zaman int(10) unsigned NOT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY tek (uye,kimlik)
) $k;");
    dbDelta('CREATE TABLE ' . tbd_t('bag') . " (
  takipci bigint(20) unsigned NOT NULL,
  ogrenci bigint(20) unsigned NOT NULL,
  PRIMARY KEY  (takipci,ogrenci),
  KEY ogrenci (ogrenci)
) $k;");
    update_option('tbd_db', TBD_DB);
}
register_activation_hook(__FILE__, 'tbd_kur');

/** Uygulamanın yolu, ör. /ders/ */
function tbd_yol() { return rtrim((string) parse_url(home_url('/'), PHP_URL_PATH), '/') . '/ders/'; }

add_action('init', function () {
    if (get_option('tbd_db') !== TBD_DB) tbd_kur();
    $p = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH); $y = tbd_yol();
    if ($p === rtrim($y, '/')) { wp_safe_redirect($y, 301); exit; }
    if ($p !== $y) return;
    if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);
    nocache_headers(); header('X-LiteSpeed-Cache-Control: no-cache'); header('X-Content-Type-Options: nosniff'); status_header(200);
    $d = isset($_GET['d']) ? $_GET['d'] : '';
    if ($d === 'api') tbd_api();
    elseif ($d === 'sw') tbd_sw();
    elseif ($d === 'manifest') tbd_manifest();
    elseif ($d === 'dogrula') tbd_dogrula_sayfasi();
    elseif ($d === 'sifre') tbd_sifre_sayfasi();
    else tbd_sayfa();
    exit;
}, 1);

function tbd_kaynak($f) { return wp_make_link_relative(plugins_url('uygulama/' . $f, __FILE__)); }
function tbd_html() { return file_get_contents(__DIR__ . '/uygulama/index.html'); }
/** index.html içindeki göreli dosyalar */
function tbd_dosyalar() { preg_match_all('/(?:src|href)="([\w\/.-]+\.(?:js|css|png))"/', tbd_html(), $m); return array_unique($m[1]); }

function tbd_sayfa() {
    header('Content-Type: text/html; charset=utf-8'); header('X-Frame-Options: DENY'); header('Referrer-Policy: same-origin');
    header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    $h = preg_replace(['/<meta name="claude:search"[^>]*>\s*/', '/<!--STATIK-->.*?<!--\/STATIK-->\s*/s'], '', tbd_html());
    foreach (tbd_dosyalar() as $f) $h = str_replace('"' . $f . '"', '"' . esc_url(tbd_kaynak($f) . '?v=' . TBD_SURUM) . '"', $h);
    $y = esc_attr(tbd_yol());
    $ek = '<meta name="description" content="İlkokul 4. sınıf ders uygulaması: konu anlatımı, sesli okuma, çalışmalar, testler.">'
        . '<link rel="manifest" href="' . $y . '?d=manifest"><meta name="theme-color" content="#e3f4ff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#1b3042" media="(prefers-color-scheme: dark)">'
        . '<link rel="icon" type="image/png" href="' . esc_url(tbd_kaynak('ikon/192.png') . '?v=' . TBD_SURUM) . '"><link rel="apple-touch-icon" href="' . esc_url(tbd_kaynak('ikon/apple-180.png') . '?v=' . TBD_SURUM) . '">'
        . '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="EMİR">';
    echo str_replace(['<!--EK-->', '<body>'], [$ek, '<body data-api="' . $y . '?d=api&amp;i=">'], $h);
}

function tbd_manifest() {
    header('Content-Type: application/manifest+json; charset=utf-8'); $y = tbd_yol();
    $i = function ($f, $b, $a) { return ['src' => tbd_kaynak('ikon/' . $f) . '?v=' . TBD_SURUM, 'sizes' => $b, 'type' => 'image/png', 'purpose' => $a]; };
    echo wp_json_encode(['id' => $y, 'name' => 'EMİR', 'short_name' => 'EMİR', 'lang' => 'tr', 'start_url' => $y, 'scope' => $y, 'display' => 'standalone', 'background_color' => '#e3f4ff', 'theme_color' => '#e3f4ff', 'categories' => ['education', 'kids'],
        'icons' => [$i('192.png', '192x192', 'any'), $i('512.png', '512x512', 'any'), $i('maske-512.png', '512x512', 'maskable')]]);
}

function tbd_sw() {
    header('Content-Type: text/javascript; charset=utf-8'); $l = [];
    foreach (tbd_dosyalar() as $f) $l[] = tbd_kaynak($f) . '?v=' . TBD_SURUM;
    $l[] = tbd_kaynak('kapak.svg');
    foreach (glob(__DIR__ . '/uygulama/yazi/*.woff2') as $f) $l[] = tbd_kaynak('yazi/' . basename($f));
    echo 'const AD="tbd-' . TBD_SURUM . '",SAYFA=' . wp_json_encode(tbd_yol()) . ',KOK=' . wp_json_encode(tbd_kaynak('')) . ',L=' . wp_json_encode($l) . ";\n";
    echo <<<'JS'
self.addEventListener("install",e=>e.waitUntil(caches.open(AD).then(c=>c.addAll([SAYFA,...L])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("tbd-")&&x!==AD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
if(u.pathname===SAYFA&&!u.searchParams.has("d")){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(SAYFA,k)))}return r}).catch(()=>caches.match(SAYFA)));return}
if(u.pathname.startsWith(KOK))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
JS;
}

// ---- WordPress yönetim sayfası: sahip hesabı yalnızca buradan açılır
add_action('admin_menu', function () { add_menu_page('EMİR', 'EMİR', 'manage_options', 'tbd', 'tbd_yonetim', 'dashicons-welcome-learn-more', 58); });
function tbd_yonetim() {
    if (!current_user_can('manage_options')) return; global $wpdb; $m = ''; $s = $wpdb->get_row('SELECT * FROM ' . tbd_t('uye') . ' WHERE sahip=1');
    if (isset($_POST['tbd_kad'], $_POST['tbd_sifre'], $_POST['tbd_ad'])) {
        check_admin_referer('tbd_sahip'); $kad = strtolower(trim(wp_unslash($_POST['tbd_kad']))); $sif = (string) wp_unslash($_POST['tbd_sifre']); $ad = tbd_ad(wp_unslash($_POST['tbd_ad']), 90);
        $var = $wpdb->get_var($wpdb->prepare('SELECT id FROM ' . tbd_t('uye') . ' WHERE kad=%s', $kad));
        if (!is_email($kad) || strlen($kad) > 100) $m = 'Geçerli bir e-posta adresi yaz.';
        elseif (strlen($sif) < 10) $m = 'Yönetici şifresi en az 10 karakter olmalı.';
        elseif ($ad === '') $m = 'Görünen adı yaz.';
        elseif ($var && (!$s || $var != $s->id)) $m = 'Bu e-posta adresi başka bir üyede kayıtlı.';
        else {
            $v = ['kad' => $kad, 'ad' => $ad, 'sifre' => password_hash($sif, PASSWORD_DEFAULT), 'rol' => 'yonetici', 'durum' => 'etkin', 'sahip' => 1];
            if ($s) { $wpdb->update(tbd_t('uye'), $v, ['id' => $s->id]); $wpdb->delete(tbd_t('oturum'), ['uye' => $s->id]); } else $wpdb->insert(tbd_t('uye'), $v + ['kod' => tbd_kod(), 'kayit' => time()]);
            $m = $wpdb->last_error ? 'Kaydedilemedi: ' . $wpdb->last_error : 'Yönetici hesabı kaydedildi. Şimdi uygulamada giriş yapabilirsin.'; $s = $wpdb->get_row('SELECT * FROM ' . tbd_t('uye') . ' WHERE sahip=1');
        }
    }
    if (isset($_POST['tbd_deneme'])) {
        check_admin_referer('tbd_deneme'); $kime = $s && is_email($s->kad) ? $s->kad : wp_get_current_user()->user_email;
        $m = tbd_posta($kime, 'Deneme e-postası', 'Bu iletiyi aldıysan EMİR e-posta gönderebiliyor.') ? $kime . ' adresine deneme e-postası gönderildi. Gelen kutunu ve istenmeyen klasörünü kontrol et.' : 'E-posta gönderilemedi. Sunucunun e-posta ayarını yap (ör. bir SMTP eklentisi).';
    }
    $u = home_url('/ders/');
    echo '<div class="wrap"><h1>EMİR</h1>' . ($m ? '<div class="notice notice-info"><p>' . esc_html($m) . '</p></div>' : '') . '<p>Uygulama adresi: <a href="' . esc_url($u) . '" target="_blank" rel="noopener">' . esc_html($u) . '</a></p><h2>' . ($s ? 'Yönetici hesabını değiştir' : 'Önce yönetici hesabını oluştur') . '</h2><p>Bu hesap bütün yetkilere sahiptir. Başka yönetici atamayı yalnızca bu hesap yapabilir; kimse bu hesabı silemez.</p><form method="post"><table class="form-table"><tr><th><label for="tbd_ad">Görünen ad</label></th><td><input class="regular-text" id="tbd_ad" name="tbd_ad" required value="' . esc_attr($s ? $s->ad : '') . '"></td></tr><tr><th><label for="tbd_kad">E-posta adresi</label></th><td><input type="email" class="regular-text" id="tbd_kad" name="tbd_kad" required value="' . esc_attr($s ? $s->kad : '') . '"></td></tr><tr><th><label for="tbd_sifre">Şifre</label></th><td><input class="regular-text" type="password" id="tbd_sifre" name="tbd_sifre" minlength="10" required autocomplete="new-password"><p class="description">WordPress şifrenden farklı bir şifre seç.</p></td></tr></table>';
    wp_nonce_field('tbd_sahip'); submit_button('Kaydet'); echo '</form><h2>E-posta denemesi</h2><p>Üyelik doğrulama ve onay iletileri gidebiliyor mu, buradan kontrol et.</p><form method="post"><input type="hidden" name="tbd_deneme" value="1">';
    wp_nonce_field('tbd_deneme'); submit_button('Deneme e-postası gönder', 'secondary'); echo '</form></div>';
}
