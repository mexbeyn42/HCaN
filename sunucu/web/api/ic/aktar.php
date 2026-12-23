<?php
// Kurulum yardımcıları (yalnız kur.php kullanır): tabloları açma ve Supabase'den indirilen kayıtları içeri alma.
declare(strict_types=1);
defined('BILGIN') || exit;

function tablolariKur(): void {
    $s = preg_replace('/^\s*--.*$/m', '', (string) file_get_contents(__DIR__ . '/kurulum.sql'));
    foreach (preg_split('/;\s*(?:\n|$)/', $s) as $k) if (trim($k) !== '') vt()->exec($k);
}
/** Üye tablosunda her üyenin takip kodu vardır. */
function takipKodu(): string { do { $k = ''; for ($n = 0; $n < 6; $n++) $k .= 'ABCDEFGHJKLMNPRSTUVYZ23456789'[random_int(0, 28)]; } while (varMi('select 1 from {uye} where kod = ?', $k)); return $k; }

/** Supabase'in verdiği CSV, "JSON olarak kopyala" metni ya da düz JSON okunur. */
function aktarOku(string $s): array {
    if (str_starts_with($s, "\xEF\xBB\xBF")) $s = substr($s, 3); $s = trim($s); $bozuk = new Hata('Dosya okunamadı. Supabase\'deki sonucu "Download CSV" ile yeniden indir; dosyayı Excel\'de açıp kaydetme.');
    if ($s === '') throw $bozuk;
    if ($s[0] !== '{' && $s[0] !== '[') {
        $f = fopen('php://temp', 'r+b'); fwrite($f, $s); rewind($f); fgetcsv($f, null, ',', '"', ''); $r = fgetcsv($f, null, ',', '"', ''); fclose($f);
        if (!is_array($r) || !is_string($r[0] ?? null)) throw $bozuk; $s = $r[0];
    }
    $j = json_decode($s, true, 64); if (is_array($j) && array_is_list($j)) $j = is_array($j[0] ?? null) ? reset($j[0]) : null; if (is_string($j)) $j = json_decode($j, true, 64);
    if (!is_array($j) || ($j['bilgin'] ?? 0) !== 1 || !is_array($j['tablolar'] ?? null) || !is_array($j['tablolar']['uye'] ?? null)) throw $bozuk;
    return $j;
}
/** Buradaki her şeyi siler, dosyadakileri koyar. Bir satır bile bozuksa hiçbir şey değişmez. */
function aktar(string $s): string {
    $T = aktarOku($s)['tablolar'];
    // Sıra önemli: başka tabloya bağlı olanlar sonra gelir. Telefon bildirimi kayıtları eski adrese bağlı olduğu için alınmaz.
    $sira = ['ek_grup', 'goruntu', 'izin', 'uye', 'bag', 'begeni', 'ek_bilgi', 'ek_grup_uye', 'engel', 'giris', 'goruntu_son', 'gun', 'haber', 'haber_okur', 'istek', 'mesaj', 'ozel', 'panel_kayit', 'profil', 'sonuc', 'sure', 'tekil'];
    $S = []; foreach (satirlar("select table_name as t, column_name as k, data_type as d, character_maximum_length as u, is_nullable as b from information_schema.columns where table_schema = database() and table_name like 'bilgin\\_%'") as $r) $S[substr($r['t'], strlen(ONEK))][$r['k']] = [strtolower($r['d']), (int) $r['u'], $r['b'] === 'YES'];
    return islem(function () use ($T, $sira, $S) {
        dosyaSil(sutun('select ad from {dosya}'));
        foreach (['oturum', 'baglanti', 'dosya', 'push_abone', 'olay', 'oda_kisi', 'nick_deneme', 'bulmaca', 'nerede', 'ziyaret', ...array_reverse($sira)] as $t) q("delete from {{$t}}");
        $say = []; $nick = [];
        foreach ($sira as $t) {
            $say[$t] = 0;
            foreach (is_array($T[$t] ?? null) ? $T[$t] : [] as $r) {
                if ($t === 'uye') { $r['eposta'] = epostaSade((string) $r['eposta']); [$r['oz_konu'], $r['oz_oyun'], $r['oz_galip'], $r['oz_cesit']] = rozetSay($r['ilerleme'] ?? null); $r['sifre'] = (string) ($r['sifre'] ?? ''); $r['kayit'] ??= time(); }
                if ($t === 'profil') { $n = sade((string) ($r['nick'] ?? '')); $r['nick_sade'] = $n === '' || isset($nick[$n]) ? null : $n; $nick[$n] = 1; }
                if ($t === 'tekil') $r['ip'] = '';
                $k = array_values(array_intersect(array_keys($S[$t]), array_keys($r))); $d = [];
                foreach ($k as $a) {
                    $x = $r[$a]; [$tur, $uz, $bos] = $S[$t][$a];
                    if ($x === null && !$bos) $x = str_contains($tur, 'int') ? 0 : ''; if (is_array($x)) $x = json($x === [] ? nesne() : $x); if (is_bool($x)) $x = (int) $x;
                    if (is_string($x) && $uz && in_array($tur, ['varchar', 'char'], true)) $x = sol($x, $uz); $d[] = $x;
                }
                q("insert into {{$t}} (" . implode(', ', $k) . ') values (' . yerler($k) . ')', ...$d); $say[$t]++;
            }
        }
        $a = $T['ayar'][0] ?? null;
        if (is_array($a)) { $site = is_array($a['site'] ?? null) ? $a['site'] : []; unset($site['g']); q('update {ayar} set kayit = ?, duyuru = ?, ozel = ?, koruma = ?, dosya = ?, site = ?, gizli = ? where tek = 1', (int) $a['kayit'], (string) $a['duyuru'], (int) $a['ozel'], (int) $a['koruma'], (int) $a['dosya'], json(nesne($site)), '{}'); }
        if (sayi("select count(*) from {uye} where sahip = 1 and rol = 'yonetici' and durum = 'etkin' and sifre like '$2%'") !== 1) throw new Hata('Dosyada ana yönetici hesabı bulunamadı. Hiçbir şey değiştirilmedi.');
        return "{$say['uye']} üye, {$say['sonuc']} test sonucu ve {$say['ozel']} mesaj taşındı. Herkes eski e-postası (ya da nick'i) ve şifresiyle girer. Mesajlara eklenmiş resim ve PDF'ler taşınmaz; Google doğrulaması kullanıyorsan anahtarı panelden yeniden gir.";
    });
}
