<?php
// E-posta: doğrulama, onay bildirimi, yeni kayıt haberi, şifre yenileme
if (!defined('ABSPATH')) exit;

function tbd_adres($ek = '') { return home_url('/ders/') . $ek; }
function tbd_posta($kime, $konu, $metin, $baglanti = '', $dugme = '') {
    $h = '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;background:#eef7ff;padding:24px;border-radius:16px;color:#1d2f40">'
        . '<h1 style="margin:0 0 12px;color:#0a68ad">EMİR</h1><div style="background:#fff;border-radius:12px;padding:20px;line-height:1.6">' . nl2br(esc_html($metin))
        . ($baglanti ? '<p style="margin:22px 0"><a href="' . esc_url($baglanti) . '" style="background:#0a68ad;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold">' . esc_html($dugme) . '</a></p><p style="font-size:12px;color:#51677b;word-break:break-all">Düğme çalışmazsa bu adresi tarayıcıya yapıştır:<br>' . esc_html($baglanti) . '</p>' : '')
        . '</div></div>';
    return (bool) wp_mail($kime, 'EMİR: ' . $konu, $h, ['Content-Type: text/html; charset=UTF-8']);
}
/** Tek kullanımlık bağlantı anahtarı üretir; veritabanında yalnızca özeti durur. */
function tbd_jeton($id, $tur, $sn) {
    global $wpdb; $j = bin2hex(random_bytes(32));
    $wpdb->update(tbd_t('uye'), ['jeton' => hash('sha256', $tur . $j), 'jeton_sure' => time() + $sn], ['id' => $id]); return $j;
}
function tbd_jeton_uye($j, $tur) {
    global $wpdb; if (!is_string($j) || !preg_match('/^[0-9a-f]{64}$/D', $j)) return null;
    return $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . tbd_t('uye') . ' WHERE jeton=%s AND jeton_sure>%d', hash('sha256', $tur . $j), time()));
}
function tbd_posta_dogrula($u) {
    return tbd_posta($u->kad, 'Hesabını doğrula', "Merhaba {$u->ad},\n\nEMİR'e kayıt oldun. E-posta adresini doğrulamak için aşağıdaki düğmeye dokun. Bağlantı 48 saat geçerlidir.\n\nBu kaydı sen yapmadıysan bu iletiyi yok sayabilirsin.", tbd_adres('?d=dogrula&j=' . tbd_jeton($u->id, 'd', 2 * DAY_IN_SECONDS)), 'Hesabımı doğrula');
}
function tbd_posta_onay($u) {
    return tbd_posta($u->kad, 'Üyeliğin onaylandı', "Merhaba {$u->ad},\n\nÜyeliğin onaylandı. Artık e-posta adresin ve şifrenle giriş yapabilirsin.", tbd_adres(), 'Uygulamaya giriş yap');
}
function tbd_posta_yonetici($u) {
    global $wpdb; $kime = $wpdb->get_col('SELECT kad FROM ' . tbd_t('uye') . " WHERE sahip=1");
    $kime = array_filter($kime, 'is_email'); if (!$kime) $kime = [get_option('admin_email')];
    $rol = ['ogrenci' => 'Öğrenci', 'ebeveyn' => 'Veli', 'ogretmen' => 'Öğretmen'];
    return tbd_posta($kime, 'Onay bekleyen yeni üye', "{$u->ad} ({$u->kad}) e-postasını doğruladı ve onayını bekliyor.\nÜyelik türü: " . ($rol[$u->rol] ?? $u->rol) . "\n\nUygulamaya girip Üyeler sayfasından onaylayabilirsin.", tbd_adres('#uyeler'), 'Üyeler sayfasını aç');
}

/** E-postadaki bağlantıların açtığı küçük sayfalar */
function tbd_mesaj_sayfasi($baslik, $ic) {
    header('Content-Type: text/html; charset=utf-8'); header('X-Frame-Options: DENY'); header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
    echo '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>EMİR</title><style>body{margin:0;background:#e3f4ff;color:#1d2f40;font:18px/1.6 Arial,sans-serif;padding:24px 16px}main{max-width:460px;margin:auto;background:#fff;border-radius:20px;padding:24px}a,button{display:inline-block;background:#0a68ad;color:#fff;border:0;border-radius:12px;padding:12px 20px;font:bold 17px Arial;text-decoration:none;cursor:pointer}input{display:block;width:100%;box-sizing:border-box;margin:6px 0 14px;padding:12px;font-size:17px;border:2px solid #51677b;border-radius:10px}</style></head><body><main><h1>' . esc_html($baslik) . '</h1>' . $ic . '</main></body></html>';
    exit;
}
function tbd_dogrula_sayfasi() {
    global $wpdb; $u = tbd_jeton_uye($_GET['j'] ?? '', 'd'); $git = '<p><a href="' . esc_url(tbd_adres()) . '">Uygulamaya git</a></p>';
    if (!$u) tbd_mesaj_sayfasi('Bağlantı geçersiz', '<p>Bu bağlantı kullanılmış veya süresi dolmuş. Giriş yapmayı dene; gerekirse doğrulama e-postasını yeniden iste.</p>' . $git);
    if ($u->durum === 'dogrulama') {
        $wpdb->update(tbd_t('uye'), ['durum' => 'bekliyor', 'jeton' => null], ['id' => $u->id]); tbd_posta_yonetici($u);
    }
    tbd_mesaj_sayfasi('E-posta adresin doğrulandı', '<p>Şimdi yöneticinin onayı bekleniyor. Onaylandığında sana e-posta göndereceğiz; sonra giriş yapabilirsin.</p>' . $git);
}
function tbd_sifre_sayfasi() {
    global $wpdb; $j = $_GET['j'] ?? ''; $u = tbd_jeton_uye($j, 's'); $git = '<p><a href="' . esc_url(tbd_adres()) . '">Uygulamaya git</a></p>';
    if (!$u) tbd_mesaj_sayfasi('Bağlantı geçersiz', '<p>Bu bağlantı kullanılmış veya süresi dolmuş. Giriş ekranından yeniden iste.</p>' . $git);
    $hata = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $s = isset($_POST['sifre']) && is_string($_POST['sifre']) ? wp_unslash($_POST['sifre']) : '';
        if (strlen($s) < 8 || strlen($s) > 100) $hata = '<p><b>Şifre 8-100 karakter olmalı.</b></p>';
        else {
            $wpdb->update(tbd_t('uye'), ['sifre' => password_hash($s, PASSWORD_DEFAULT), 'jeton' => null], ['id' => $u->id]); $wpdb->delete(tbd_t('oturum'), ['uye' => $u->id]);
            tbd_mesaj_sayfasi('Şifren değişti', '<p>Yeni şifrenle giriş yapabilirsin.</p>' . $git);
        }
    }
    tbd_mesaj_sayfasi('Yeni şifre belirle', $hata . '<form method="post"><label>Yeni şifre<input type="password" name="sifre" minlength="8" maxlength="100" required autocomplete="new-password"></label><button>Kaydet</button></form>');
}
