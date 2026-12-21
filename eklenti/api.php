<?php
if (!defined('ABSPATH')) exit;
const TBD_ROL = ['ogrenci', 'ebeveyn', 'ogretmen', 'yonetici'];
const TBD_DURUM = ['dogrulama', 'bekliyor', 'etkin', 'askida'];

function tbd_ver($v) { header('Content-Type: application/json; charset=utf-8'); echo wp_json_encode(['ok' => 1] + $v); exit; }
function tbd_hata($m, $k = 400) { status_header($k); header('Content-Type: application/json; charset=utf-8'); echo wp_json_encode(['ok' => 0, 'hata' => $m]); exit; }
function tbd_eposta($v) { $e = strtolower(trim(tbd_metin($v, 'eposta', 101))); return strlen($e) <= 100 && is_email($e) ? $e : ''; }
function tbd_ad($a, $en = 40) { return is_string($a) ? mb_substr(trim(preg_replace('/\s+/u', ' ', wp_strip_all_tags($a))), 0, $en) : ''; }
function tbd_kod() {
    global $wpdb; $h = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
    do { $k = ''; for ($i = 0; $i < 6; $i++) $k .= $h[random_int(0, strlen($h) - 1)]; } while ($wpdb->get_var($wpdb->prepare('SELECT id FROM ' . tbd_t('uye') . ' WHERE kod=%s', $k))); return $k;
}
/** Deneme sınırı. $art: say; dönüş: sınır aşıldı mı */
function tbd_sinir($ad, $en, $sn, $art = true) { $k = 'tbd_' . md5($ad); $n = (int) get_transient($k); if ($n >= $en) return true; if ($art) set_transient($k, $n + 1, $sn); return false; }
function tbd_metin($v, $k, $en = 200) { return isset($v[$k]) && is_scalar($v[$k]) ? mb_substr((string) $v[$k], 0, $en) : ''; }
function tbd_sifre_ok($s) { if (strlen($s) < 8) tbd_hata('Şifre en az 8 karakter olmalı.'); if (strlen($s) > 100) tbd_hata('Şifre çok uzun.'); return $s; }

function tbd_cerez($v, $bit) { setcookie('tbd_oturum', $v, ['expires' => $bit, 'path' => tbd_yol(), 'secure' => is_ssl() || strpos(home_url(), 'https:') === 0, 'httponly' => true, 'samesite' => 'Lax']); }
function tbd_oturum_ac($id) {
    global $wpdb; $a = bin2hex(random_bytes(32)); $b = time() + 90 * DAY_IN_SECONDS;
    $wpdb->insert(tbd_t('oturum'), ['anahtar' => hash('sha256', $a), 'uye' => $id, 'bitis' => $b]); $wpdb->query($wpdb->prepare('DELETE FROM ' . tbd_t('oturum') . ' WHERE bitis<%d', time())); tbd_cerez($a, $b);
}
function tbd_anahtar() { return isset($_COOKIE['tbd_oturum']) && is_string($_COOKIE['tbd_oturum']) ? hash('sha256', $_COOKIE['tbd_oturum']) : ''; }
function tbd_ben() {
    global $wpdb; $a = tbd_anahtar(); if (!$a) return null;
    $u = $wpdb->get_row($wpdb->prepare('SELECT u.id,u.kad,u.ad,u.sifre,u.rol,u.durum,u.sahip,u.kod,u.son FROM ' . tbd_t('oturum') . ' o JOIN ' . tbd_t('uye') . ' u ON u.id=o.uye WHERE o.anahtar=%s AND o.bitis>%d', $a, time()));
    return $u && $u->durum === 'etkin' ? $u : null;
}
function tbd_uye($id) { global $wpdb; return $wpdb->get_row($wpdb->prepare('SELECT id,kad,ad,sifre,rol,durum,sahip,kod,son FROM ' . tbd_t('uye') . ' WHERE id=%d', $id)); }
function tbd_baglar($id) { global $wpdb; return $wpdb->get_results($wpdb->prepare('SELECT u.id,u.ad,u.rol FROM ' . tbd_t('bag') . ' b JOIN ' . tbd_t('uye') . ' u ON u.id=b.takipci WHERE b.ogrenci=%d ORDER BY u.ad', $id)); }
function tbd_benim($u) { return ['uye' => ['id' => (int) $u->id, 'kad' => $u->kad, 'ad' => $u->ad, 'rol' => $u->rol, 'durum' => $u->durum, 'sahip' => (int) $u->sahip, 'kod' => in_array($u->rol, ['ogretmen', 'ebeveyn'], true) && $u->durum === 'etkin' ? $u->kod : '', 'baglar' => tbd_baglar($u->id)]]; }
/** Üye satırı + toplamlar. $sart önceden hazırlanmış güvenli SQL olmalı. */
function tbd_ozet($sart) {
    global $wpdb; $g = tbd_t('gun'); $t = tbd_t('test');
    $r = $wpdb->get_results($wpdb->prepare("SELECT u.id,u.kad,u.ad,u.rol,u.durum,u.sahip,u.son,COALESCE(g.sn,0) sn,COALESCE(g.dinle,0) dinle,COALESCE(g.cevap,0) cevap,COALESCE(b.sn,0) bugun,COALESCE(t.test,0) test,COALESCE(t.soru,0) soru,COALESCE(t.dogru,0) dogru FROM " . tbd_t('uye') . " u LEFT JOIN (SELECT uye,SUM(sn) sn,SUM(dinle) dinle,SUM(soru) cevap FROM $g GROUP BY uye) g ON g.uye=u.id LEFT JOIN $g b ON b.uye=u.id AND b.gun=%s LEFT JOIN (SELECT uye,COUNT(*) test,SUM(soru) soru,SUM(dogru) dogru FROM $t GROUP BY uye) t ON t.uye=u.id WHERE ", current_time('Y-m-d')) . $sart);
    foreach ($r as $x) foreach (['id', 'sahip', 'son', 'sn', 'bugun', 'dinle', 'cevap', 'test', 'soru', 'dogru'] as $k) $x->$k = (int) $x->$k; return $r;
}
function tbd_gorebilir($u, $id) {
    global $wpdb; if ($u->rol === 'yonetici' && $u->durum === 'etkin') return true;
    return in_array($u->rol, ['ogretmen', 'ebeveyn'], true) && $u->durum === 'etkin' && (bool) $wpdb->get_var($wpdb->prepare('SELECT 1 FROM ' . tbd_t('bag') . ' WHERE takipci=%d AND ogrenci=%d', $u->id, $id));
}
function tbd_sil($id) { global $wpdb; foreach (['oturum', 'gun', 'test'] as $t) $wpdb->delete(tbd_t($t), ['uye' => $id]); $wpdb->delete(tbd_t('bag'), ['takipci' => $id]); $wpdb->delete(tbd_t('bag'), ['ogrenci' => $id]); $wpdb->delete(tbd_t('uye'), ['id' => $id]); }

function tbd_api() {
    global $wpdb; $wpdb->hide_errors(); $i = isset($_GET['i']) && is_string($_GET['i']) ? $_GET['i'] : '';
    // Özel başlık + JSON: başka siteler bu isteği kullanıcının adına gönderemez.
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($_SERVER['HTTP_X_DERS'])) tbd_hata('Geçersiz istek.', 405);
    $ham = file_get_contents('php://input', false, null, 0, 700001); if (strlen($ham) > 700000) tbd_hata('Veri çok büyük.', 413);
    $v = json_decode($ham, true); if (!is_array($v)) tbd_hata('Geçersiz istek.');
    $acik = get_option('tbd_kayit', '1') === '1'; $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : ''; $u = tbd_ben();

    if ($i === 'ben') tbd_ver(($u ? tbd_benim($u) : ['uye' => null]) + ['acik' => $acik]);

    if ($i === 'giris') {
        $k = tbd_eposta($v); $s = tbd_metin($v, 'sifre');
        if (tbd_sinir('g' . $k . $ip, 10, 900, false) || tbd_sinir('gk' . $k, 40, 900, false) || tbd_sinir('gi' . $ip, 200, 900, false)) tbd_hata('Çok fazla yanlış deneme yapıldı. 15 dakika sonra yeniden dene.', 429);
        $x = $k ? $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . tbd_t('uye') . ' WHERE kad=%s', $k)) : null;
        if (!password_verify($s, $x ? $x->sifre : '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG') || !$x) { tbd_sinir('g' . $k . $ip, 10, 900); tbd_sinir('gk' . $k, 40, 900); tbd_sinir('gi' . $ip, 200, 900); tbd_hata('E-posta adresi veya şifre yanlış.', 403); }
        if ($x->durum === 'dogrulama') { status_header(403); header('Content-Type: application/json; charset=utf-8'); echo wp_json_encode(['ok' => 0, 'dogrula' => 1, 'hata' => 'Önce e-posta adresini doğrula. Gelen kutuna bak.']); exit; }
        if ($x->durum === 'bekliyor') tbd_hata('Üyeliğin yönetici onayı bekliyor. Onaylanınca sana e-posta göndereceğiz.', 403);
        if ($x->durum !== 'etkin') tbd_hata('Bu hesap askıya alınmış. Yöneticiyle görüş.', 403);
        tbd_oturum_ac($x->id); tbd_ver(tbd_benim($x));
    }
    if ($i === 'kayit') {
        if (!$acik) tbd_hata('Yeni üye kaydı şu an kapalı.', 403);
        $a = tbd_ad(isset($v['ad']) ? $v['ad'] : ''); $sa = tbd_ad(isset($v['soyad']) ? $v['soyad'] : ''); $k = tbd_eposta($v); $r = tbd_metin($v, 'rol');
        if (mb_strlen($a) < 2) tbd_hata('Adını yaz.');
        if (mb_strlen($sa) < 2) tbd_hata('Soyadını yaz.');
        if (!$k) tbd_hata('Geçerli bir e-posta adresi yaz.');
        $s = tbd_sifre_ok(tbd_metin($v, 'sifre', 500)); if (!in_array($r, ['ogrenci', 'ebeveyn', 'ogretmen'], true)) tbd_hata('Üyelik türünü seç.'); if (empty($v['izin'])) tbd_hata('Devam etmek için onay kutusunu işaretle.');
        if ($wpdb->get_var($wpdb->prepare('SELECT id FROM ' . tbd_t('uye') . ' WHERE kad=%s', $k))) tbd_hata('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı veya "Şifremi unuttum"u dene.', 409);
        if (tbd_sinir('k' . $ip, 30, HOUR_IN_SECONDS)) tbd_hata('Bu bağlantıdan çok fazla kayıt yapıldı. Bir saat sonra yeniden dene.', 429);
        if (!$wpdb->insert(tbd_t('uye'), ['kad' => $k, 'ad' => $a . ' ' . $sa, 'sifre' => password_hash($s, PASSWORD_DEFAULT), 'rol' => $r, 'durum' => 'dogrulama', 'kod' => tbd_kod(), 'kayit' => time()])) tbd_hata('Kayıt yapılamadı. Yeniden dene.', 500);
        $gitti = tbd_posta_dogrula(tbd_uye($wpdb->insert_id));
        tbd_ver(['m' => $gitti ? $k . ' adresine doğrulama bağlantısı gönderdik.' : 'Kaydın alındı ama doğrulama e-postası şu an gönderilemedi. Yöneticiye haber ver.']);
    }
    if ($i === 'tekrar' || $i === 'unuttum') {
        $k = tbd_eposta($v); if (!$k) tbd_hata('Geçerli bir e-posta adresi yaz.');
        if (tbd_sinir('p' . $k, 3, HOUR_IN_SECONDS) || tbd_sinir('pi' . $ip, 20, HOUR_IN_SECONDS)) tbd_hata('Çok fazla istek yapıldı. Bir saat sonra yeniden dene.', 429);
        $x = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . tbd_t('uye') . ' WHERE kad=%s', $k));
        // Yanıt hep aynı: hangi adreslerin kayıtlı olduğu buradan öğrenilemez.
        if ($x && $i === 'tekrar' && $x->durum === 'dogrulama') tbd_posta_dogrula($x);
        if ($x && $i === 'unuttum' && $x->durum !== 'askida' && $x->durum !== 'dogrulama') tbd_posta($x->kad, 'Şifre yenileme', "Merhaba {$x->ad},\n\nYeni şifre belirlemek için aşağıdaki düğmeye dokun. Bağlantı 1 saat geçerlidir. Bunu sen istemediysen iletiyi yok say.", tbd_adres('?d=sifre&j=' . tbd_jeton($x->id, 's', HOUR_IN_SECONDS)), 'Yeni şifre belirle');
        tbd_ver(['m' => 'Bu adres kayıtlıysa birkaç dakika içinde e-posta gelecek. İstenmeyen klasörüne de bak.']);
    }

    if (!$u) tbd_hata('Oturumun kapanmış. Yeniden giriş yap.', 401);
    $id = isset($v['id']) ? (int) $v['id'] : 0; $yon = $u->rol === 'yonetici' && $u->durum === 'etkin';
    switch ($i) {
        case 'cikis': $wpdb->delete(tbd_t('oturum'), ['anahtar' => tbd_anahtar()]); tbd_cerez('', 1); tbd_ver([]);
        case 'nabiz':
            // Son nabızdan bu yana geçen süreyi atomik olarak ekle; iki cihaz aynı anda açıksa süre iki kez sayılmaz.
            $n = time(); $f = $n - (int) $u->son; $gun = current_time('Y-m-d');
            $sure = $f > 0 && $wpdb->query($wpdb->prepare('UPDATE ' . tbd_t('uye') . ' SET son=%d WHERE id=%d AND son=%d', $n, $u->id, $u->son)) && !empty($v['c']) && $f <= 90 ? $f : 0;
            $dinle = max(0, min(90, (int) ($v['d'] ?? 0))); $cevap = max(0, min(200, (int) ($v['s'] ?? 0)));
            if ($sure || $dinle || $cevap) $wpdb->query($wpdb->prepare('INSERT INTO ' . tbd_t('gun') . ' (uye,gun,sn,dinle,soru) VALUES (%d,%s,%d,%d,%d) ON DUPLICATE KEY UPDATE sn=sn+%d,dinle=dinle+%d,soru=soru+%d', $u->id, $gun, $sure, $dinle, $cevap, $sure, $dinle, $cevap));
            tbd_ver(['rol' => $u->rol, 'durum' => $u->durum]);
        case 'test':
            $k = tbd_metin($v, 'k'); $d = isset($v['d']) ? (int) $v['d'] : -1; $n = isset($v['n']) ? (int) $v['n'] : 0;
            if (!preg_match('/^[0-9a-f]{24}$/D', $k) || $n < 1 || $n > 200 || $d < 0 || $d > $n) tbd_hata('Geçersiz sonuç.');
            if (false === $wpdb->query($wpdb->prepare('INSERT IGNORE INTO ' . tbd_t('test') . ' (uye,kimlik,ad,dogru,soru,zaman) VALUES (%d,%s,%s,%d,%d,%d)', $u->id, $k, tbd_ad(isset($v['ad']) ? $v['ad'] : ''), $d, $n, time()))) tbd_hata('Kaydedilemedi.', 500);
            tbd_ver([]);
        case 'ilerleme-al': tbd_ver(['v' => $wpdb->get_var($wpdb->prepare('SELECT ilerleme FROM ' . tbd_t('uye') . ' WHERE id=%d', $u->id))]);
        case 'ilerleme-yaz':
            $x = isset($v['v']) && is_string($v['v']) ? $v['v'] : ''; if (strlen($x) > 400000 || !is_object(json_decode($x))) tbd_hata('Geçersiz ilerleme.');
            if (false === $wpdb->update(tbd_t('uye'), ['ilerleme' => $x], ['id' => $u->id])) tbd_hata('Kaydedilemedi.', 500); tbd_ver([]);
        case 'ozet': tbd_ver(['o' => tbd_ozet($wpdb->prepare('u.id=%d', $u->id))[0]]);
        case 'bagla':
            $o = $u; if ($id && $yon) { $o = tbd_uye($id); } if (!$o || $o->rol !== 'ogrenci') tbd_hata('Takip kodu yalnızca öğrenci hesabına eklenir.');
            if (tbd_sinir('b' . $u->id, 20, 3600)) tbd_hata('Çok fazla deneme yapıldı. Bir saat sonra yeniden dene.', 429);
            $t = $wpdb->get_row($wpdb->prepare('SELECT id FROM ' . tbd_t('uye') . " WHERE kod=%s AND rol IN ('ogretmen','ebeveyn') AND durum='etkin'", strtoupper(trim(tbd_metin($v, 'kod', 10)))));
            if (!$t) tbd_hata('Bu kod bulunamadı. Harfleri kontrol et.', 404);
            $wpdb->query($wpdb->prepare('INSERT IGNORE INTO ' . tbd_t('bag') . ' (takipci,ogrenci) VALUES (%d,%d)', $t->id, $o->id)); tbd_ver(tbd_benim($u));
        case 'bag-kaldir': $wpdb->delete(tbd_t('bag'), ['takipci' => $id, 'ogrenci' => $u->id]); tbd_ver(tbd_benim($u));
        case 'sifre':
            if (tbd_sinir('s' . $u->id, 10, 900)) tbd_hata('Çok fazla deneme yapıldı. 15 dakika sonra yeniden dene.', 429);
            if (!password_verify(tbd_metin($v, 'eski'), $u->sifre)) tbd_hata('Şimdiki şifren yanlış.', 403);
            $wpdb->update(tbd_t('uye'), ['sifre' => password_hash(tbd_sifre_ok(tbd_metin($v, 'yeni', 500)), PASSWORD_DEFAULT)], ['id' => $u->id]);
            $wpdb->query($wpdb->prepare('DELETE FROM ' . tbd_t('oturum') . ' WHERE uye=%d AND anahtar<>%s', $u->id, tbd_anahtar())); tbd_ver([]);
        case 'hesap-sil':
            if ($u->sahip) tbd_hata('Bu hesap silinemez.', 403); if (tbd_sinir('s' . $u->id, 10, 900)) tbd_hata('Çok fazla deneme yapıldı. 15 dakika sonra yeniden dene.', 429);
            if (!password_verify(tbd_metin($v, 'onay'), $u->sifre)) tbd_hata('Şifre yanlış.', 403); tbd_sil($u->id); tbd_cerez('', 1); tbd_ver([]);
        case 'uyeler':
            if ($yon) $l = tbd_ozet('1=1');
            elseif (in_array($u->rol, ['ogretmen', 'ebeveyn'], true) && $u->durum === 'etkin') { $l = tbd_ozet($wpdb->prepare('u.id IN (SELECT ogrenci FROM ' . tbd_t('bag') . ' WHERE takipci=%d)', $u->id)); foreach ($l as $x) $x->kad = ''; }
            else $l = [];
            tbd_ver(['l' => $l, 'simdi' => time(), 'acik' => $acik]);
        case 'uye':
            if (!tbd_gorebilir($u, $id)) tbd_hata('Bu üyeyi görme yetkin yok.', 403); $o = tbd_ozet($wpdb->prepare('u.id=%d', $id)); if (!$o) tbd_hata('Üye bulunamadı.', 404); if (!$yon) $o[0]->kad = '';
            $g = $wpdb->get_results($wpdb->prepare('SELECT gun,sn,dinle,soru FROM ' . tbd_t('gun') . ' WHERE uye=%d ORDER BY gun DESC LIMIT 7', $id), OBJECT_K); $gun = []; $b = strtotime(current_time('Y-m-d') . ' 12:00');
            for ($k = 0; $k < 7; $k++) { $t = date('Y-m-d', $b - $k * DAY_IN_SECONDS); $gun[] = ['gun' => $t, 'sn' => isset($g[$t]) ? (int) $g[$t]->sn : 0, 'dinle' => isset($g[$t]) ? (int) $g[$t]->dinle : 0, 'soru' => isset($g[$t]) ? (int) $g[$t]->soru : 0]; }
            tbd_ver(['uye' => $o[0], 'gunler' => $gun, 'simdi' => time(), 'ilerleme' => $wpdb->get_var($wpdb->prepare('SELECT ilerleme FROM ' . tbd_t('uye') . ' WHERE id=%d', $id)), 'testler' => $wpdb->get_results($wpdb->prepare('SELECT ad,dogru,soru,zaman FROM ' . tbd_t('test') . ' WHERE uye=%d ORDER BY id DESC LIMIT 20', $id)), 'baglar' => $yon ? tbd_baglar($id) : []]);
        case 'kayit-ayar': if (!$yon) tbd_hata('Yetkin yok.', 403); update_option('tbd_kayit', empty($v['acik']) ? '0' : '1'); tbd_ver(['acik' => !empty($v['acik'])]);
        case 'onay': case 'uye-duzenle': case 'uye-sifre': case 'uye-sil':
            if (!$yon) tbd_hata('Yetkin yok.', 403); $h = tbd_uye($id); if (!$h) tbd_hata('Üye bulunamadı.', 404);
            // Sahip hesabına kimse, yönetici hesaplarına yalnızca sahip dokunabilir.
            if ($h->sahip || $h->id === $u->id || ($h->rol === 'yonetici' && !$u->sahip)) tbd_hata('Bu hesabı değiştirme yetkin yok.', 403);
            if ($i === 'uye-sil') { tbd_sil($id); tbd_ver([]); }
            if ($i === 'onay') {
                if ($h->durum !== 'bekliyor') tbd_hata('Bu üye onay beklemiyor.', 409);
                $wpdb->update(tbd_t('uye'), ['durum' => 'etkin'], ['id' => $id]); tbd_ver(['posta' => tbd_posta_onay($h)]);
            }
            if ($i === 'uye-sifre') { $wpdb->update(tbd_t('uye'), ['sifre' => password_hash(tbd_sifre_ok(tbd_metin($v, 'yeni', 500)), PASSWORD_DEFAULT)], ['id' => $id]); $wpdb->delete(tbd_t('oturum'), ['uye' => $id]); tbd_ver([]); }
            $r = tbd_metin($v, 'rol'); $d = tbd_metin($v, 'durum'); $a = tbd_ad(isset($v['ad']) ? $v['ad'] : '', 90); if (!in_array($r, TBD_ROL, true) || !in_array($d, TBD_DURUM, true) || $a === '') tbd_hata('Geçersiz bilgi.');
            if ($r === 'yonetici' && !$u->sahip) tbd_hata('Yönetici atama yetkisi yalnızca ana yöneticide.', 403);
            $wpdb->update(tbd_t('uye'), ['rol' => $r, 'durum' => $d, 'ad' => $a], ['id' => $id]); if ($d === 'askida') $wpdb->delete(tbd_t('oturum'), ['uye' => $id]);
            if ($r !== $h->rol) { $wpdb->delete(tbd_t('bag'), ['takipci' => $id]); $wpdb->delete(tbd_t('bag'), ['ogrenci' => $id]); }
            tbd_ver($d === 'etkin' && in_array($h->durum, ['bekliyor', 'dogrulama'], true) ? ['posta' => tbd_posta_onay($h)] : []);
    }
    tbd_hata('Bilinmeyen işlem.', 404);
}
