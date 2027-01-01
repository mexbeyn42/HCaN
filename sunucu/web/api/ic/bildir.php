<?php
// Telefona bildirim (Web Push, VAPID). Mesaj içeriği gönderilmez; telefonda yalnızca "yeni bildirimin var" yazar.
declare(strict_types=1);
defined('BILGIN') || exit;

/** Bildirim imza anahtarı ilk gereken anda üretilir; gizli yarısı sunucudan çıkmaz. */
function pushAnahtar(): array {
    $r = satir('select genel, ozel from {push_ayar} where tek = 1'); if ($r) return $r;
    $k = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]); if (!$k || !openssl_pkey_export($k, $pem)) throw new RuntimeException('EC anahtari uretilemedi: ' . openssl_error_string());
    $d = openssl_pkey_get_details($k)['ec']; $genel = b64("\x04" . str_pad($d['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['y'], 32, "\0", STR_PAD_LEFT));
    q('insert ignore into {push_ayar} (tek, genel, ozel) values (1, ?, ?)', $genel, $pem);
    return satir('select genel, ozel from {push_ayar} where tek = 1');
}
/** openssl'in DER imzasını Web Push'un istediği 64 baytlık r|s biçimine çevirir. */
function hamImza(string $der): string {
    $o = ''; $i = 2; if (ord($der[1]) & 0x80) $i += ord($der[1]) & 0x7f;
    for ($n = 0; $n < 2; $n++) { $u = ord($der[$i + 1]); $o .= str_pad(ltrim(substr($der, $i + 2, $u), "\0"), 32, "\0", STR_PAD_LEFT); $i += 2 + $u; }
    return $o;
}
function vapid(string $adres, array $a): string {
    $y = parse_url($adres); $g = b64(json(['typ' => 'JWT', 'alg' => 'ES256'])) . '.' . b64(json(['aud' => $y['scheme'] . '://' . $y['host'], 'exp' => time() + 43200, 'sub' => siteAdresi()]));
    if (!openssl_sign($g, $i, $a['ozel'], OPENSSL_ALGO_SHA256)) throw new RuntimeException('imza atilamadi');
    return "vapid t=$g." . b64(hamImza($i)) . ", k={$a['genel']}";
}
/** Bağımsız Android uygulaması kendi adresini verir: <site>/api/cihaz/<rastgele kimlik>. Haber kapıya bırakılır, uygulama gelip sorar. */
function cihazMi(string $a): ?string { return preg_match('#^' . preg_quote(siteAdresi(), '#') . 'api/cihaz/([0-9a-f]{64})$#D', $a, $m) ? VERI . '/cihaz/' . hash('sha256', $m[1]) : null; }
function cihazaBirak(string $d): int { if (!is_dir(VERI . '/cihaz')) mkdir(VERI . '/cihaz', 0700); return (int) touch($d); }
/** Uygulamanın kısa sorusu; veritabanına bakılmaz. Kimliği bilmeyen soramaz, yanıtta içerik yoktur. */
function cihazSor(string $k): array {
    $d = cihazMi(siteAdresi() . 'api/cihaz/' . $k); if (!$d) throw new Hata('Cihaz bulunamadı.');
    clearstatcache(); $z = is_file($d) ? filemtime($d) : 0; if ($z) @unlink($d); return ['n' => (int) ($z > time() - 86400)];
}
/** Aynı anda en çok 50 cihaza yollar; kaçına ulaştığını döner. İptal edilmiş cihazın kaydını siler. */
function pushYolla(array $adresler, int $omur = 86400): int {
    if (!$adresler) return 0; $n = 0; $imza = [];
    foreach ($adresler as $i => $e) if ($d = cihazMi($e)) { $n += cihazaBirak($d); unset($adresler[$i]); }
    if (!$adresler) return $n; $a = pushAnahtar();
    foreach (array_chunk($adresler, 50) as $grup) {
        $m = curl_multi_init(); $l = [];
        foreach ($grup as $e) {
            $k = parse_url($e, PHP_URL_HOST); $imza[$k] ??= vapid($e, $a); $c = curl_init($e);
            curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_HTTPHEADER => ['Authorization: ' . $imza[$k], "TTL: $omur", 'Urgency: high', 'Content-Length: 0'], CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS_STR => 'https', CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 9]);
            curl_multi_add_handle($m, $c); $l[] = [$c, $e];
        }
        do { $d = curl_multi_exec($m, $calisan); if ($calisan) curl_multi_select($m, 0.5); } while ($calisan && $d === CURLM_OK);
        foreach ($l as [$c, $e]) {
            $d = curl_getinfo($c, CURLINFO_RESPONSE_CODE); if ($d >= 200 && $d < 300) $n++; elseif ($d === 404 || $d === 410) q('delete from {push_abone} where adres_oz = ?', hash('sha256', $e)); else gunlukYaz("Bildirim: $d " . curl_error($c));
            curl_multi_remove_handle($m, $c);
        }
        curl_multi_close($m);
    }
    return $n;
}
/** Kime gidebilir? Yeni kayıt olan yöneticilere, mesaj yazan son bir dakikada yazdığı kişiye, herkes kendine deneme. */
function pushHedef(array $u, ?string $kim, string $kanal): array {
    $s = time(); $h = []; $yon = fn() => sutun("select id from {uye} where rol = 'yonetici' and durum = 'etkin'");
    if ($u['durum'] === 'askida') return [];
    if ($u['durum'] === 'bekliyor') { if ($u['kayit'] > $s - 600) $h = $yon(); } // yalnızca son on dakikada açılmış hesap için
    elseif ($kanal === 'deneme') $h = [$u['id']];
    elseif ($kanal === 'iletisim') {
        if ($u['rol'] === 'yonetici') { if ($kim !== null && varMi('select 1 from {mesaj} where uye = ? and yonetimden = 1 and zaman > ?', $kim, $s - 60)) $h = [$kim]; }
        elseif (varMi('select 1 from {mesaj} where uye = ? and yonetimden = 0 and zaman > ?', $u['id'], $s - 60)) $h = $yon();
    } elseif ($kim !== null && varMi('select 1 from {ozel} where kimden = ? and kime = ? and zaman > ?', $u['id'], $kim, $s - 60)) $h = [$kim];
    if (!$h) return [];
    $l = satirlar("select p.adres_oz, p.adres from {push_abone} p join {uye} t on t.id = p.uye where t.durum = 'etkin' and p.son < ? and p.uye in (" . yerler($h) . ')', $s - 4, ...$h);
    return array_column(array_filter($l, fn($r) => q('update {push_abone} set son = ? where adres_oz = ? and son < ?', $s, $r['adres_oz'], $s - 4)->rowCount() > 0), 'adres');
}
function bildir(array $v): array {
    $u = ben(); if (!$u) throw new Hata('Giriş gerekli.', 'PT401');
    if (ms($v, 'is') === 'anahtar') return ['k' => pushAnahtar()['genel']];
    $kanal = ms($v, 'is') === 'deneme' ? 'deneme' : (ms($v, 'kanal') === 'iletisim' ? 'iletisim' : 'ozel'); $id = ms($v, 'id');
    $l = array_values(islem(fn() => pushHedef($u, uuidMi($id) ? $id : null, $kanal)));
    return ['gonderildi' => pushYolla($l), 'toplam' => count($l)];
}
/** Zamanlanmış haber (iftar, kandil, bayram): vakti gelen cihazları uyandırır; yazıyı cihaz kendisi yazar. */
function zamanli(): int {
    $s = time(); $l = [];
    foreach (satirlar("select p.adres_oz, p.adres, p.plan, t.durum from {push_abone} p join {uye} t on t.id = p.uye where p.plan_ilk <= ? limit 2000", $s + 5) as $r) {
        $z = coz($r['plan']); $kal = array_values(array_filter($z, fn($x) => $x > $s + 5));
        // Aynı haber iki kez gitmesin: satırı ilk değiştiren yollar. On dakikadan eski saatler gönderilmez.
        if (q('update {push_abone} set plan = ?, plan_ilk = ? where adres_oz = ? and plan = ?', json($kal), $kal[0] ?? null, $r['adres_oz'], $r['plan'])->rowCount() && $r['durum'] === 'etkin' && array_filter($z, fn($x) => $x <= $s + 5 && $x > $s - 600)) $l[] = $r['adres'];
    }
    return pushYolla($l, 240);
}
