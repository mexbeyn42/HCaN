<?php
// 1-12. sınıf konuları. Başlıklar mufredat.json içindedir; konu yazısını ve soruları ücretsiz yapay zekâ servisleri hazırlar, her soru ikinci kez cevap anahtarı görülmeden çözülür.
// İki çözüm uyuşmazsa soru atılır. Hazır konular sinif/<n>.json (başlık, soru) ve sinif/<n>-<ders>.txt (yazı) dosyalarına yazılır; üye açarken veritabanına gidilmez.
declare(strict_types=1);
defined('BILGIN') || exit;

const DERSLER = ['turkce' => ['Türkçe', '#b3261e'], 'edebiyat' => ['Edebiyat', '#b3261e'], 'matematik' => ['Matematik', '#1f6fb8'], 'hayat' => ['Hayat bilgisi', '#0c7a5b'], 'fen' => ['Fen bilimleri', '#0c7a5b'], 'fizik' => ['Fizik', '#1b3558'], 'kimya' => ['Kimya', '#8a5a00'], 'biyoloji' => ['Biyoloji', '#0c7a5b'],
    'sosyal' => ['Sosyal bilgiler', '#b4541a'], 'inkilap' => ['İnkılap tarihi', '#8a1c1c'], 'tarihd' => ['Tarih', '#b4541a'], 'cografya' => ['Coğrafya', '#0f7f8c'], 'felsefe' => ['Felsefe', '#6b3fa0'], 'ingilizce' => ['İngilizce', '#6b3fa0'], 'din' => ['Din kültürü', '#0f7f8c'], 'bilisim' => ['Bilişim', '#3c4fa8']];
function sinifYer(): string { return dirname(__DIR__, 2) . '/sinif'; }
function konuNo(int $s, string $d, string $u, string $a): string { return "s$s-" . substr($d, 0, 5) . '-' . base_convert(sprintf('%u', crc32("$u|$a")), 10, 36); }

/** mufredat.json: {sinif: {ders: {ünite: [konu]}}}. Yeni başlık eklenir, sırası değişen yenilenir, listeden çıkan silinmez (yalnız gösterilmez: sira -1). */
function mufredatKur(): int {
    $j = coz((string) @file_get_contents(__DIR__ . '/mufredat.json')); if (!$j) return 0; $var_ = array_column(satirlar('select id, sira from {konu}'), 'sira', 'id'); $n = 0;
    islem(function () use ($j, &$var_, &$n) {
        foreach ($j as $s => $dl) foreach ($dl as $d => $ul) { $i = 0; foreach ($ul as $u => $kl) foreach ($kl as $a) {
            $id = konuNo((int) $s, $d, $u, $a); $i++;
            if (!isset($var_[$id])) { q("insert ignore into {konu} (id, sinif, ders, sira, unite, ad, metin, yazi) values (?, ?, ?, ?, ?, ?, '', '')", $id, $s, $d, $i, $u, $a); $n++; }
            elseif ((int) $var_[$id] !== $i) q('update {konu} set sira = ? where id = ?', $i, $id);
            unset($var_[$id]);
        } }
        foreach ($var_ as $id => $x) if ($x > 0) q('update {konu} set sira = -1 where id = ?', $id);
    });
    return $n;
}
/** Dosyaları yeniden yazar; içerik aynıysa dokunmaz (tarayıcı yeniden indirmesin). */
function sinifYaz(int $s): void {
    $y = sinifYer(); if (!is_dir($y)) mkdir($y, 0755, true); $o = ['d' => [], 'b' => []]; $z = [];
    foreach (satirlar('select id, ders, unite, ad, metin, yazi, durum from {konu} where sinif = ? and sira > 0 order by ders, sira', $s) as $k) {
        if ((int) $k['durum'] !== 1) { $o['b'][$k['ders']][] = [$k['id'], $k['ad']]; continue; }
        $p = &$o['d'][$k['ders']]; $p ??= ''; if (($son[$k['ders']] ?? null) !== $k['unite']) { $p .= "# {$k['unite']}\n"; $son[$k['ders']] = $k['unite']; }
        $p .= "## {$k['id']} | {$k['ad']}\n{$k['metin']}\n"; unset($p); $z[$k['ders']] = ($z[$k['ders']] ?? '') . "## {$k['id']}\n{$k['yazi']}\n";
    }
    $d = []; foreach (DERSLER as $id => [$ad, $renk]) if (isset($o['d'][$id])) $d[] = [$id, $ad, $renk, $o['d'][$id]];
    $f = function (string $ad, string $ic) use ($y): void { if ((string) @file_get_contents("$y/$ad") === $ic) return; file_put_contents("$y/$ad.yeni", $ic); chmod("$y/$ad.yeni", 0644); rename("$y/$ad.yeni", "$y/$ad"); };
    foreach ($z as $id => $t) $f("$s-$id.txt", $t); $f("$s.json", (string) json_encode(['d' => $d, 'b' => nesne($o['b'])], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}

/** Ücretsiz servisler sırayla denenir. Gemini ve OpenRouter kullanılmaz: o kotalar Tek Asistan'ın ve forum botunundur. */
function ucretsiz(string $tal, string $ist, array $sema, string $haric = ''): array {
    $Y = 'TekBilgin\Bot\Yedek'; $l = array_filter($Y::modeller(), fn($m) => !str_starts_with($m, 'openrouter:')); $on = fn(string $m) => [strpos($m, 'zai:') === 0 ? 0 : (strpos($m, 'cloudflare:') === 0 ? 1 : (strpos($m, 'groq:') === 0 ? 2 : 3)), $m];
    usort($l, fn($a, $b) => ($a === $haric) <=> ($b === $haric) ?: $on($a) <=> $on($b)); $h = [];
    foreach ($l as $m) {
        $an = 'mz-' . dechex(crc32($m)); if ((int) deger('select son from {is} where ad = ?', $an) > time()) { $h[] = "$m dinleniyor"; continue; }
        $t0 = microtime(true); [$v, $x] = $Y::yazi($m, $tal, $ist, $sema, 100); if ($v !== null) { q('delete from {is} where ad = ?', "mk$an"); return [$v, $m]; }
        $h[] = "$m " . sol((string) $x, 80); gunlukYaz("Müfredat servis: $m " . round(microtime(true) - $t0) . " sn " . sol((string) preg_replace('/in organization `[^`]*`/', '', (string) $x), 170)); // art arda her başarısızlıkta bekleme ikiye katlanır (75 sn … 1 saat)
        q('insert into {is} (ad, son) values (?, 1) on duplicate key update son = son + 1', "mk$an"); $b = time() + min(3600, 75 * 2 ** min(6, (int) deger('select son from {is} where ad = ?', "mk$an") - 1)); q('insert into {is} (ad, son) values (?, ?) on duplicate key update son = ?', $an, $b, $b);
    }
    return [null, implode(' · ', $h)];
}
/** Servislerin sınıfları forumdadır; kendi veritabanı bağlantımız etkilenmez. */
function forumAc(callable $f): mixed {
    $yer = asistanYer(); if ($yer === '') return null; restore_error_handler(); $e = error_reporting(); $sd = date_default_timezone_get();
    try { require_once "$yer/src/XF.php"; static $ac = false; if (!$ac) { XF::start($yer); XF::setupApp('XF\Pub\App'); $ac = true; } return $f(); } finally { error_reporting($e); date_default_timezone_set($sd); }
}
const DUZEY = [1 => 'ilkokul 1. sınıf (6-7 yaş; okumayı yeni öğreniyor, cümleler en çok 6-8 sözcük)', 2 => 'ilkokul 2. sınıf (7-8 yaş; çok kısa ve basit cümleler)', 3 => 'ilkokul 3. sınıf (8-9 yaş; kısa cümleler)', 4 => 'ilkokul 4. sınıf (9-10 yaş)', 5 => 'ortaokul 5. sınıf', 6 => 'ortaokul 6. sınıf', 7 => 'ortaokul 7. sınıf', 8 => 'ortaokul 8. sınıf (LGS yılı)', 9 => 'lise 9. sınıf', 10 => 'lise 10. sınıf', 11 => 'lise 11. sınıf (TYT-AYT düzeyi)', 12 => 'lise 12. sınıf (TYT-AYT düzeyi)'];
/** Konu biçimini bozacak imleri temizler. */
function konuSade(mixed $s, int $n = 400): string { return sol(kirp((string) preg_replace(['~https?://\S+~i', '/\s*\R\s*/u', '/\[\[|\]\]/', '/\$+|\\\\[()\[\]]/', '/\*\*/', '/(?<=\p{Ll})İ/u', '/\s+/u'], ['', ' ', '', '', '', 'i', ' '], str_replace('|', '/', is_string($s) ? $s : ''))), $n); }

function konuHazirla(array $k, bool $tara): bool {
    $s = (int) $k['sinif']; $da = DERSLER[$k['ders']][0]; $kel = $s < 3 ? '90-160' : ($s < 5 ? '180-300' : ($s < 9 ? '300-500' : '450-750')); $adet = $s < 3 ? 8 : 12; $dil = $k['ders'] === 'ingilizce';
    $tal = "Türkiye'de MEB müfredatını çok iyi bilen, titiz bir ders kitabı yazarı ve öğretmensin. Okur: " . DUZEY[$s] . " öğrencisi. Yalnız istenen JSON'u ver.\n"
        . "- yazi: konu anlatımı, $kel sözcük, düz Türkçe. Paragraflar ve \"- \" ile başlayan liste satırları kullan, satırları \\n ile ayır. Önemli kavramları **kalın** yap. Başlık, tablo, bağlantı, LaTeX kullanma; formülleri düz yaz (x², √5, 3/4, H₂O). En az bir çözümlü ya da günlük hayattan örnek ver.\n"
        . "- notlar: akılda kalacak 3-5 kısa cümle. ipucu: 1 kısa ipucu. etkinlik: defterde ya da evde yapılacak 1 güvenli çalışma.\n"
        . "- sorular: $adet çoktan seçmeli soru, kolaydan zora. s soru, d TEK doğru seçenek, y tam 3 yanlış ama akla yakın seçenek, a kısa açıklama. Resim ya da şekil gerektiren soru sorma; soru kendi başına anlaşılmalı. Her soru tek başına okunur, başka soruya gönderme yapma. Önce hesabı yap, sonra seçenekleri yaz; doğru sonuç seçeneklerde tam olarak bulunsun. \"Hepsi\" ve \"hiçbiri\" seçenekleri olmasın.\n"
        . "- esler: 4-6 kısa eşleştirme (a kavram, b karşılığı). bosluk: 2-3 cümle, eksik yer ___ ile; c tek sözcük ya da sayı. dy: 3-4 ifade, d doğruysa true.\n"
        . ($dil ? "- Ders İngilizce: açıklamalar Türkçe, örnek cümleler ve soruların çoğu sınıf düzeyinde İngilizce olsun.\n" : '')
        . "- Bu sınıfın kazanımlarını aşma. Emin olmadığın bilgiyi, sayıyı, tarihi yazma. Siyasi yorum, reklam, marka, korkutucu ve yaşa uygun olmayan içerik yazma. Kaynak adı verme.";
    $ist = "Sınıf: $s\nDers: $da\nÜnite: {$k['unite']}\nKonu: {$k['ad']}" . ($tara ? "\n\nBu konunun yayındaki yazısı aşağıda. Yanlışlarını düzelt, güncel müfredata göre eksiğini tamamla, soruların hepsini yeni yaz:\n" . sol($k['yazi'], 5000) : '');
    $S = ['type' => 'STRING']; $N = fn(array $p) => ['type' => 'OBJECT', 'properties' => $p, 'required' => array_keys($p)]; $L = fn(array $i) => ['type' => 'ARRAY', 'items' => $i];
    [$v, $m] = ucretsiz($tal, $ist, $N(['yazi' => $S, 'notlar' => $L($S), 'ipucu' => $S, 'etkinlik' => $S, 'sorular' => $L($N(['s' => $S, 'd' => $S, 'y' => $L($S), 'a' => $S])), 'esler' => $L($N(['a' => $S, 'b' => $S])), 'bosluk' => $L($N(['s' => $S, 'c' => $S])), 'dy' => $L($N(['s' => $S, 'd' => ['type' => 'BOOLEAN']]))]));
    if (!$v) { gunlukYaz('Müfredat: ' . sol((string) $m, 300)); return false; }
    $so = [];
    foreach ($v['sorular'] ?? [] as $x) {
        $o = array_map(fn($y) => str_replace(' = ', '=', konuSade($y, 160)), [$x['d'] ?? '', ...array_slice(array_values((array) ($x['y'] ?? [])), 0, 3)]); $q = konuSade($x['s'] ?? '', 500);
        if (count($o) === 4 && !in_array('', $o, true) && count(array_unique(array_map('mb_strtolower', $o))) === 4 && mb_strlen($q) > 7 && !preg_match('/(şekil|resim|görsel|grafik|tablo)(de|deki|da|daki|te|teki|ye göre)|yukarıda|önceki soru|biri yanlıştır\?$|^[^?]*\bhepsi\b/iu', $q) && !preg_match('/düzelt|yanlış;|gözden geçir|en yakın (seçenek|değer|cevap)|verilen seçenek|seçeneklerde|tekrar hesap|hatalı soru|aslında/iu', (string) ($x['a'] ?? ''))) $so[] = [$q, $o, konuSade($x['a'] ?? '')];
    }
    $yazi = trim((string) preg_replace(['~https?://\S+~i', '/^#+ */m', '/\$+|\\\\[()\[\]]/', '/\[\[|\]\]/', '/^\s*[*•]\s+/m', "/\n{2,}/", '/(?<=\p{Ll})İ/u'], ['', '', '', '', '- ', "\n", 'i'], str_replace("\r", '', (string) ($v['yazi'] ?? ''))));
    if (count($so) < 5 || mb_strlen($yazi) < 350) { gunlukYaz("Müfredat: {$k['id']} kısa geldi ($m)"); return false; }
    // İkinci çözüm: doğru seçenek söylenmez, seçenekler karıştırılır; elden geldiğince başka bir model çözer.
    $c = []; $met = "Bilgi ifadeleri (c alanına doğruysa D, yanlışsa Y yaz):\n"; $dy = array_values(array_filter(array_map(fn($x) => [konuSade($x['s'] ?? '', 250), !empty($x['d'])], array_slice((array) ($v['dy'] ?? []), 0, 4)), fn($x) => mb_strlen($x[0]) > 7));
    foreach ($dy as $i => $x) $met .= "Y$i. $x[0]\n"; $met .= "\nSorular:\n";
    foreach ($so as $i => [$q, $o]) { $r = [0, 1, 2, 3]; shuffle($r); $c[$i] = 'ABCD'[array_search(0, $r, true)]; $met .= "S$i. $q\n"; foreach ($r as $n => $x) $met .= '   ' . 'ABCD'[$n] . ") $o[$x]\n"; }
    [$w, $m2] = ucretsiz("Titiz bir öğretmensin. $da, " . DUZEY[$s] . " düzeyindeki soruları tek tek dikkatle çöz. Doğru cevap yoksa, birden çoksa ya da soru bilgi yanlışı içeriyorsa cevap olarak X yaz. Konu yazısını da oku; yanlış bilgi içeren cümleleri yanlislar listesine aynen kopyala (yoksa boş bırak). cevaplar içinde no alanına satır başındaki kodu aynen yaz (S0, S1, Y0 gibi); hem Y hem S satırlarının hepsi cevaplar listesinde olsun, sonuc alanına önce kendi çözümünü ve bulduğun değeri kısaca yaz, sonra c alanına yalnız tek harf yaz. Bulduğun değer seçeneklerde tam olarak yoksa X yaz, yakın olanı seçme.", "Konu yazısı:\n$yazi\n\n$met",
        $N(['cevaplar' => $L($N(['no' => $S, 'sonuc' => $S, 'c' => $S])), 'yanlislar' => $L($S)]), (string) $m);
    if (!$w) { gunlukYaz('Müfredat denetim: ' . sol((string) $m2, 300)); return false; }
    $cv = []; foreach ($w['cevaplar'] ?? [] as $x) if (preg_match('/([SY])\W*(\d+)/i', (string) ($x['no'] ?? ''), $e1) && preg_match('/\b([ABCDXY])\b/', strtoupper((string) ($x['c'] ?? '')), $e2)) $cv[strtoupper($e1[1]) . $e1[2]] = $e2[1];
    $so = array_values(array_filter($so, fn($i) => ($cv["S$i"] ?? '') === $c[$i], ARRAY_FILTER_USE_KEY)); $dy = array_values(array_filter($dy, fn($x, $i) => ($cv["Y$i"] ?? '') === ($x[1] ? 'D' : 'Y'), ARRAY_FILTER_USE_BOTH));
    // Yazıda çok yanlış bulunduysa baştan yazılır; az sayıdaki yanlış cümle çıkarılır.
    $yan = array_filter((array) ($w['yanlislar'] ?? []), fn($x) => is_string($x) && mb_strlen($x) > 12); if (count($yan) > 3 || count($so) < min(5, $adet - 3)) { gunlukYaz("Müfredat: {$k['id']} denetimden geçmedi (" . count($so) . ' soru, ' . count($yan) . " yanlış; $m, $m2) " . sol((string) json_encode($w['cevaplar'] ?? $w, JSON_UNESCAPED_UNICODE), 260)); return false; }
    foreach ($yan as $x) $yazi = str_replace(trim($x), '', $yazi); $yazi = trim((string) preg_replace(["/^- *$/m", "/\n{2,}/", '/^[^\n]*: *(?:\n(?!- |\d)|\z)/m'], ['', "\n", ''], $yazi)); if (mb_strlen($yazi) < 300) return false;
    $t = ''; foreach (array_slice((array) ($v['notlar'] ?? []), 0, 5) as $x) if (($x = konuSade($x, 250)) !== '') $t .= "- $x\n";
    if (($x = konuSade($v['ipucu'] ?? '', 250)) !== '') $t .= "! $x\n"; if (($x = konuSade($v['etkinlik'] ?? '', 300)) !== '') $t .= "* $x\n";
    $e = []; foreach (array_slice((array) ($v['esler'] ?? []), 0, 6) as $x) { $a = konuSade($x['a'] ?? '', 60); $b = konuSade($x['b'] ?? '', 90); if ($a !== '' && $b !== '' && !preg_match('/[=;]/', $a . $b) && !isset($e[$a]) && !in_array("$a=$b", $e, true)) $e[$a] = "$a=$b"; } if (count($e) > 2 && count(array_unique(array_map(fn($x) => explode('=', $x)[1], $e))) === count($e)) $t .= 'e ' . implode('; ', $e) . "\n";
    foreach (array_slice((array) ($v['bosluk'] ?? []), 0, 3) as $x) { $a = konuSade((string) preg_replace('/_{2,}|\.{4,}|…/u', '___', (string) ($x['s'] ?? '')), 250); $b = konuSade($x['c'] ?? '', 40); if (substr_count($a, '___') === 1 && $b !== '' && !str_contains($b, '/')) $t .= "b $a | $b\n"; }
    foreach ($dy as [$a, $b]) $t .= "d $a | " . ($b ? 'D' : 'Y') . "\n";
    foreach ($so as [$q, $o, $a]) $t .= "? $q | " . implode(' | ', $o) . ($a !== '' ? " = $a" : '') . "\n";
    q('update {konu} set metin = ?, yazi = ?, durum = 1, deneme = 0, istek = 0, zaman = ? where id = ?', rtrim($t), $yazi, time(), $k['id']); return true;
}
/** Tarihte Bugün sayfasının ve ana sayfa barının günlük dosyası: forumun hazırladığı seçim, çocuklara uygun olmayan olaylar çıkarılarak. */
function gunDosya(): void {
    $g = date('m-d'); $y = sinifYer() . '/tarih.json'; if ((coz((string) @file_get_contents($y))['gun'] ?? '') === $g) return;
    if ((int) deger("select son from {is} where ad = 'gun-dosya'") > time() - 600) return; q("insert into {is} (ad, son) values ('gun-dosya', ?) on duplicate key update son = ?", time(), time());
    [$r, $b] = forumAc(fn() => [XF::db()->fetchRow("SELECT veri, durum FROM xf_tb_tarih WHERE gun = ?", $g), XF::registry()['tbTarih'] ?? []]) ?? [null, []]; if (!$r || $r['durum'] !== 'yayinda') return; $v = coz($r['veri']);
    $kotu = '/öldü|ölüm|öldür|katl|katil|idam|infaz|intihar|cinayet|suikast|saldır|bomba|patla|terör|tecavüz|soykırım|sürgün|darbe|muhtıra|uyarı mektubu|çatışma|işkence|kaza[ls ]|kazası|facia|deprem|yangın|cinsel|uyuşturucu|kumar|porno|rehin|hapis|tutukla|vuruldu|vuruş|şehit|esir|kurşun/iu';
    $al = fn(string $k, int $n) => array_slice(array_values(array_map(fn($s) => [(string) $s['yil'], sol(kirp((string) $s['metin']), 260)], array_filter(array_map(fn($i) => $v['satir'][$i] ?? null, $v['secim'][$k] ?? []), fn($s) => $s && !preg_match($kotu, $s['metin'])))), 0, $n);
    $o = array_values(array_map(fn($x) => [(string) $x['yil'], (string) $x['metin']], array_filter(($b['gun'] ?? 0) == date('j') ? $b['olay'] ?? [] : [], fn($x) => !preg_match($kotu, $x['metin']))));
    if (!is_dir(sinifYer())) mkdir(sinifYer(), 0755, true); file_put_contents("$y.yeni", json_encode(['gun' => $g, 'o' => array_slice($o, 0, 4), 't' => $al('turkiye', 10), 'd' => $al('dunya', 10), 'g' => $al('dogum', 8)], JSON_UNESCAPED_UNICODE)); chmod("$y.yeni", 0644); rename("$y.yeni", $y);
}
/** Yalnız Cron'dan çağrılır; aynı anda bir tane çalışır. Bekleyen konu bitince en eski konular yeniden taranır. */
function mufredatIs(int $sure = 50): int {
    $s = time(); $h = (int) date('G'); if (($h >= 22 || $h < 2) && $sure === 50) return 0; // gece forumun "Tarihte Bugün" hazırlığı sürer
    q("insert ignore into {is} (ad, son) values ('mufredat', 0)"); if (!q("update {is} set son = ? where ad = 'mufredat' and son < ?", $s + 420, $s)->rowCount()) return 0;
    $oz = crc32((string) @file_get_contents(__DIR__ . '/mufredat.json')); if ((int) deger("select son from {is} where ad = 'mufredat-oz'") !== $oz) { mufredatKur(); q("insert into {is} (ad, son) values ('mufredat-oz', ?) on duplicate key update son = ?", $oz, $oz); for ($i = 1; $i < 13; $i++) sinifYaz($i); }
    set_time_limit(900); $n = 0;
    try { do {
        // Üyelerin istediği konu önce, sonra her dersten sırayla: böylece bütün sınıflar birlikte dolar.
        $k = satir('select * from {konu} where durum = 0 and sira > 0 and deneme < 6 and zaman < ? order by istek desc, sira, deneme, crc32(id) limit 1', time() - 3600); $tara = !$k;
        $k ??= satir('select * from {konu} where durum = 1 and sira > 0 and zaman < ? order by zaman limit 1', time() - 7 * 86400); if (!$k) break;
        $r = forumAc(fn() => konuHazirla($k, $tara)); if ($r) { $n++; sinifYaz((int) $k['sinif']); } else q('update {konu} set deneme = deneme + 1, zaman = ? where id = ?', $tara ? time() - 6 * 86400 : time(), $k['id']);
        if (!$r) break;
    } while (time() - $s < $sure); } finally { q("update {is} set son = ? where ad = 'mufredat'", time() + ($n ? 5 : 50)); }
    return $n;
}
function emir_mufredat(string $i, array $v): mixed {
    etkin();
    if ($i === 'istek') { q('update {konu} set istek = least(istek + 1, 50), deneme = 0 where id = ? and durum = 0', ms($v, 'k')); return nesne(); }
    return ['l' => turler(satirlar('select sinif, sum(durum = 1) as hazir, count(*) as hepsi from {konu} where sira > 0 group by sinif order by sinif'), '', 'sinif hazir hepsi')];
}
