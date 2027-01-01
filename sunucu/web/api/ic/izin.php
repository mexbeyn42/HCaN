<?php
// İzinler (Evet / Hayır / Asla), günlük sınırlar, nick kuralları ve üye özeti.
declare(strict_types=1);
defined('BILGIN') || exit;

const YETKI = ['ziyaret_gor', 'haber_yaz', 'istek_cevap'], SINIR = ['mesaj_gun', 'istek_gun', 'oyun_dk'], YASAK_NICK = ['admin', 'yonetici', 'moderator'];
const NICK_HARF = 'A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû';

/** Üyenin izin listeleri: [sira, liste]. 0: üyelik türü, 1: ek gruplar, 2: üyeye özel */
function izinKaynak(string $p): array {
    static $b = [];
    if (isset($b[$p])) return $b[$p];
    $l = [];
    foreach (satirlar("select 0 as sira, i.l from {uye} u left join {izin} i on i.kim = u.rol where u.id = ?
        union all select 1, i.l from {ek_grup_uye} g left join {izin} i on i.kim = concat('ek:', g.grup) where g.uye = ?
        union all select 2, i.l from {izin} i where i.kim = concat('uye:', ?)", $p, $p, $p) as $r) $l[] = [(int) $r['sira'], coz($r['l'])];
    return $b[$p] = $l;
}
/** Asla her şeyi yener; sonra Evet; hiçbiri yoksa Hayır. Yöneticiye her şey açıktır. */
function izin(string $p, string $b): bool {
    $rol = deger('select rol from {uye} where id = ?', $p); if ($rol === null) return false; if ($rol === 'yonetici') return true;
    $evet = false;
    foreach (izinKaynak($p) as [$s, $l]) { $d = metinYap($l[$b] ?? null) ?? ($s > 0 || in_array($b, YETKI, true) ? 'hayir' : 'evet'); if ($d === 'asla') return false; if ($d === 'evet') $evet = true; }
    return $evet;
}
function kapali(?string $p, string $b): bool { return $p !== null && varMi('select 1 from {uye} where id = ?', $p) && !izin($p, $b); }
/** Günlük sınır: üyeye özel sayı varsa o, yoksa grupların en yükseği. null: sınırsız. */
function sinir(?string $p, string $b): ?int {
    $rol = $p === null ? null : deger('select rol from {uye} where id = ?', $p); if ($rol === null || $rol === 'yonetici') return null;
    $n = null;
    foreach (izinKaynak($p) as [$s, $l]) {
        if ($s === 2 && isset($l[$b])) { $n = (int) $l[$b]; return $n === -1 ? null : $n; }
    }
    foreach (izinKaynak($p) as [$s, $l]) if ($s === 0 || $s === 1 && isset($l[$b])) { $d = (int) ($l[$b] ?? -1); if ($d === -1) return null; $n = max($n ?? $d, $d); }
    return $n;
}
function izinSec(mixed $j): object {
    $o = []; $bilinen = ['masa', 'oyun', 'oda', 'kitaplar', 'harita', 'sozluk', 'sor', 'deneme', 'sohbet', 'rehber', 'istek', 'tarih', 'canli', 'yorum', ...YETKI];
    foreach (is_array($j) ? $j : [] as $k => $d) {
        $k = (string) $k;
        if ((in_array($k, $bilinen, true) || preg_match('/^oyun-[a-z0-9]{2,20}$/D', $k)) && in_array($d, ['evet', 'hayir', 'asla'], true)) $o[$k] = $d;
        elseif (in_array($k, SINIR, true) && is_int($d) && $d >= -1 && $d <= 9999) $o[$k] = $d;
    }
    return nesne($o);
}
function izinlerim(string $p): array {
    $k = []; foreach (izinKaynak($p) as [, $l]) foreach (array_keys($l) as $a) $k[(string) $a] = 1;
    $kapali = array_values(array_filter(array_map('strval', array_keys($k)), fn($a) => !in_array($a, [...YETKI, ...SINIR], true) && !izin($p, $a))); sort($kapali);
    $s = []; foreach (SINIR as $b) if (($n = sinir($p, $b)) !== null) $s[$b] = $n;
    return ['kapali' => $kapali, 'yetki' => array_values(array_filter(YETKI, fn($a) => izin($p, $a))), 'sinir' => nesne($s)];
}
/** Kapalı bölüm ve günlük sınır sunucuda da uygulanır (mesaj, istek). */
function kapaliYazma(string $p, string $tablo, string $bolum, string $gunluk): void {
    if (kapali($p, $bolum)) throw new Hata('Bu bölüm sana kapalı. Yöneticiye sorabilirsin.');
    $s = sinir($p, $gunluk); if ($s === null) return;
    $n = $tablo === 'ozel' ? sayi('select count(*) from {ozel} where kimden = ? and zaman >= ?', $p, gunBasi()) : sayi('select count(*) from {istek} where uye = ? and zaman >= ?', $p, gunBasi());
    if ($n >= $s) throw new Hata("Bugünkü sınırına ulaştın ($s). Yarın yeniden yazabilirsin.");
}

// ---- Nick
function bosluk(string $s): string { return kirp((string) preg_replace('/\s+/u', ' ', $s)); }
function nickUygun(string $n): bool { return (bool) preg_match('/^[' . NICK_HARF . '][' . NICK_HARF . ' ._-]{1,19}$/uD', $n); }
function nickSahibi(string $n, ?string $haric): ?string { return deger('select uye from {profil} where nick_sade = ? and uye <> ?', sade($n), $haric ?? ''); }
/** Uygun ve boş bir nick bulur: istenen doluysa sonuna sayı ekler (Ali, Ali2, Ali3). */
function nickUret(string $n, string $p): string {
    $k = 'Üye';
    foreach ([$n, ilkSoz((string) deger('select ad from {uye} where id = ?', $p)), 'Üye'] as $r) {
        $k = kirp(sol(trim((string) preg_replace(['/[^' . NICK_HARF . ' ._-]/u', '/\s+/u'], ['', ' '], $r), ' ._-'), 20));
        if (nickUygun($k) && !in_array(sade($k), YASAK_NICK, true)) break;
    }
    $r = $k; $s = 1;
    while (nickSahibi($r, $p) !== null) $r = kirp(sol($k, 16)) . ++$s;
    return $r;
}
/** Nick kaydedilirken denetlenir; boş bırakılırsa ilk ad yazılır. */
function nickDenetle(string $uye, string $n): string {
    $n = bosluk($n); $t = uyeGetir($uye);
    if ($n === '') return nickUret(ilkSoz($t['ad']), $uye);
    if (!nickUygun($n)) throw new Hata('Nick 2-20 karakter olmalı; harf, rakam, boşluk, nokta ve tire yazılabilir.');
    if ($t['rol'] !== 'yonetici' && in_array(sade($n), YASAK_NICK, true)) throw new Hata('Bu nick kullanılamaz. Başka bir nick seç.');
    if (nickSahibi($n, $uye) !== null) throw new Hata('Bu nick alınmış. Başka bir nick seç.');
    return $n;
}
function profilYaz(string $uye, array $v): void {
    $f = ms($v, 'foto'); if ($f !== (string) deger('select foto from {profil} where uye = ?', $uye)) fotoSil($uye);
    if ($f !== '' && (strlen($f) > 90000 || !preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#D', $f))) throw new Hata('Resim uygun değil. Başka bir resim seç.');
    $al = fn(string $k, int $n) => sol(kirp(ms($v, $k)), $n); $n = nickDenetle($uye, $al('nick', 20));
    $d = [$n, sade($n), array_key_exists('sube', $v) ? $al('sube', 10) : (string) deger('select sube from {profil} where uye = ?', $uye), $al('ders', 40), $al('hedef', 120), $al('hakkinda', 300), $f];
    try {
        q('insert into {profil} (nick, nick_sade, sube, ders, hedef, hakkinda, foto, uye) values (?, ?, ?, ?, ?, ?, ?, ?)
            on duplicate key update uye = uye', ...[...$d, $uye]);
        // Başka bir üyenin nick'ine takıldıysa yukarıdaki satır hiçbir şey yazmaz; alttaki satır hata verir ya da kendi satırını yeniler.
        q('update {profil} set nick = ?, nick_sade = ?, sube = ?, ders = ?, hedef = ?, hakkinda = ?, foto = ? where uye = ?', ...[...$d, $uye]);
        if (!varMi('select 1 from {profil} where uye = ?', $uye)) throw new Hata('Bu nick alınmış. Başka bir nick seç.');
    } catch (PDOException $x) { if (($x->errorInfo[1] ?? 0) === 1062) throw new Hata('Bu nick alınmış. Başka bir nick seç.'); throw $x; }
}
/** Yeni üyeye ya da profili temizlenen üyeye boş profil açar. */
function profilAc(string $uye, string $nick = ''): void {
    $ad = (string) deger('select ad from {uye} where id = ?', $uye); $n = nickUret($nick !== '' ? $nick : ilkSoz($ad), $uye);
    q("insert ignore into {profil} (uye, nick, nick_sade, hakkinda, foto) values (?, ?, ?, '', '')", $uye, $n, sade($n));
}
/** Üyenin görünen adı: nick, yoksa ilk adı. Sorguda kullanılır (p: profil, t: üye). */
const GORUNEN = "coalesce(nullif(p.nick, ''), substring_index(trim(t.ad), ' ', 1))";
const ADSIRA = 'collate utf8mb4_turkish_ci';

// ---- Üye satırı ve toplamları
function ozet(array $idler): array {
    if (!$idler) return []; $y = yerler($idler); $l = [];
    foreach (satirlar("select u.id, u.eposta as kad, u.ad, u.rol, if(u.dogrulandi is null, 'dogrulama', u.durum) as durum, u.sahip, u.son,
        coalesce(g.sn, 0) as sn, coalesce(g.dinle, 0) as dinle, coalesce(g.soru, 0) as cevap, coalesce(b.sn, 0) as bugun, coalesce(t.test, 0) as test, coalesce(t.soru, 0) as soru, coalesce(t.dogru, 0) as dogru
        from {uye} u left join (select uye, sum(sn) as sn, sum(dinle) as dinle, sum(soru) as soru from {gun} group by uye) g on g.uye = u.id
        left join {gun} b on b.uye = u.id and b.gun = ?
        left join (select uye, count(*) as test, sum(soru) as soru, sum(dogru) as dogru from {sonuc} group by uye) t on t.uye = u.id
        where u.id in ($y)", gunYaz(), ...array_values($idler)) as $r) $l[] = tur($r, 'sahip', 'son sn dinle cevap bugun test soru dogru');
    return $l;
}
function benim(string $p): array {
    $u = uyeGetir($p); if (!$u) return [];
    return ['uye' => ['id' => $u['id'], 'kad' => $u['eposta'], 'nick' => deger('select ' . GORUNEN . ' from {uye} t left join {profil} p on p.uye = t.id where t.id = ?', $p), 'ad' => $u['ad'], 'rol' => $u['rol'], 'durum' => $u['durum'], 'sahip' => (bool) $u['sahip'],
        'kod' => in_array($u['rol'], ['ogretmen', 'ebeveyn'], true) && $u['durum'] === 'etkin' ? $u['kod'] : '',
        'baglar' => satirlar('select t.id, t.ad, t.rol, b.iliski from {bag} b join {uye} t on t.id = b.takipci where b.ogrenci = ? order by t.ad ' . ADSIRA . ', t.id', $p)]];
}
function bagliMi(string $takipci, ?string $ogrenci): bool { return $ogrenci !== null && varMi('select 1 from {bag} where takipci = ? and ogrenci = ?', $takipci, $ogrenci); }
/** Üyeyi ve yüklediği dosyaları siler (kalan kayıtlar üyeyle birlikte silinir). */
function uyeSil(string $id): void {
    $d = sutun('select ad from {dosya} where uye = ?', $id);
    q('delete from {uye} where id = ?', $id); q("delete from {izin} where kim = concat('uye:', ?)", $id);
    dosyaSil($d); fotoSil($id);
}
function panelKayit(string $uye, string $ne): void { q('insert into {panel_kayit} (uye, zaman, ne) values (?, ?, ?)', $uye, time(), $ne); }
