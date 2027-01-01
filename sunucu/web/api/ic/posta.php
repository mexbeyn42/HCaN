<?php
// E-posta: hostingin mail() işlevi ya da ayar.php'deki SMTP sunucusu.
declare(strict_types=1);
defined('BILGIN') || exit;

function epostaSade(string $e): string { return mb_strtolower(trim($e)); }
function epostaMi(string $e): bool { return strlen($e) <= 100 && (bool) preg_match('/^[^@\s,;<>()"\\\\:]+@[a-z0-9.-]+\.[a-z0-9-]{2,}$/Di', $e) && !preg_match('/[\x00-\x20\x7f]/', $e); }

function postaBaslik(string $s): string { return preg_match('/[^\x20-\x7e]/', $s) ? '=?UTF-8?B?' . base64_encode($s) . '?=' : $s; }
/** Düz yazı ve düğmeli HTML birlikte gider. */
function postaGonder(string $kime, string $konu, array $satirlar, string $dugme = '', string $bag = ''): bool {
    if (!epostaMi($kime)) return false;
    $kimden = trim((string) ayar('eposta_gonderen')); if (!epostaMi($kimden)) { gunlukYaz('Posta: eposta_gonderen gecersiz'); return false; }
    $h = fn($x) => htmlspecialchars($x, ENT_QUOTES); $sinir = 'b' . bin2hex(random_bytes(12)); $ad = (string) ayar('eposta_ad') ?: 'Bilgin'; $alan = substr(strrchr($kimden, '@'), 1);
    $duz = implode("\n\n", $satirlar) . ($bag !== '' ? "\n\n$dugme:\n$bag" : '') . "\n\nBilgin · " . siteAdresi() . "\n";
    $html = '<!DOCTYPE html><html lang="tr"><body style="margin:0;padding:24px;background:#eaf0f7;font-family:Arial,sans-serif;color:#103452"><div style="max-width:520px;margin:auto;background:#fff;border-radius:14px;padding:26px"><h1 style="margin:0 0 14px;font-size:24px">Bilgin</h1>'
        . implode('', array_map(fn($x) => '<p style="font-size:16px;line-height:1.5">' . $h($x) . '</p>', $satirlar))
        . ($bag !== '' ? '<p style="margin:24px 0"><a href="' . $h($bag) . '" style="background:#1f73b7;color:#fff;text-decoration:none;padding:13px 22px;border-radius:10px;font-weight:bold;font-size:16px;display:inline-block">' . $h($dugme) . '</a></p><p style="font-size:13px;color:#51677c">Düğme çalışmazsa bu adresi tarayıcına yapıştır:<br><span style="word-break:break-all">' . $h($bag) . '</span></p>' : '') . '</div></body></html>';
    $b = ['From' => postaBaslik($ad) . " <$kimden>", 'Reply-To' => $kimden, 'Date' => date('r'), 'Message-ID' => '<' . bin2hex(random_bytes(16)) . "@$alan>", 'MIME-Version' => '1.0', 'Content-Type' => "multipart/alternative; boundary=\"$sinir\"", 'Auto-Submitted' => 'auto-generated'];
    $g = ''; foreach (['plain' => $duz, 'html' => $html] as $t => $y) $g .= "--$sinir\r\nContent-Type: text/$t; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($y)) . "\r\n";
    $g .= "--$sinir--\r\n"; $konu = postaBaslik($konu);
    try {
        if ((string) ayar('smtp_sunucu') !== '') { smtp($kimden, $kime, $b + ['To' => "<$kime>", 'Subject' => $konu], $g); return true; }
        if (!function_exists('mail')) throw new RuntimeException('mail() kapalı');
        // -f: hostinglerin çoğu gönderen adresini buradan alır; izin vermeyenlerde onsuz denenir.
        if (@mail($kime, $konu, $g, $b, '-f' . $kimden) || @mail($kime, $konu, $g, $b)) return true;
        throw new RuntimeException('mail() reddetti');
    } catch (Throwable $x) { gunlukYaz('Posta: ' . $x->getMessage()); return false; }
}
function smtp(string $kimden, string $kime, array $baslik, string $govde): void {
    $s = (string) ayar('smtp_sunucu'); $kapi = (int) (ayar('smtp_kapi') ?: 465);
    $f = @stream_socket_client(($kapi === 465 ? 'ssl://' : 'tcp://') . "$s:$kapi", $no, $hata, 10, STREAM_CLIENT_CONNECT, stream_context_create(['ssl' => ['peer_name' => $s]]));
    if (!$f) throw new RuntimeException("SMTP bağlantısı yok: $hata"); stream_set_timeout($f, 15);
    $al = function (int ...$kod) use ($f): string { $t = ''; do { $l = fgets($f, 2000); if ($l === false) throw new RuntimeException('SMTP cevap vermedi'); $t .= $l; } while (($l[3] ?? ' ') === '-'); if (!in_array((int) $l, $kod, true)) throw new RuntimeException('SMTP: ' . trim($l)); return $t; };
    $yaz = function (string $x) use ($f): void { if (fwrite($f, $x) === false) throw new RuntimeException('SMTP kesildi'); };
    try {
        $ad = parse_url(siteAdresi(), PHP_URL_HOST) ?: 'localhost'; $al(220); $yaz("EHLO $ad\r\n"); $al(250);
        if ($kapi !== 465) { $yaz("STARTTLS\r\n"); $al(220); if (!stream_socket_enable_crypto($f, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) throw new RuntimeException('SMTP güvenli bağlantı kurulamadı'); $yaz("EHLO $ad\r\n"); $al(250); }
        if ((string) ayar('smtp_kullanici') !== '') { $yaz("AUTH LOGIN\r\n"); $al(334); $yaz(base64_encode((string) ayar('smtp_kullanici')) . "\r\n"); $al(334); $yaz(base64_encode((string) ayar('smtp_sifre')) . "\r\n"); $al(235); }
        $yaz("MAIL FROM:<$kimden>\r\n"); $al(250); $yaz("RCPT TO:<$kime>\r\n"); $al(250, 251); $yaz("DATA\r\n"); $al(354);
        $t = ''; foreach ($baslik as $k => $x) $t .= "$k: $x\r\n"; $yaz(preg_replace('/^\./m', '..', "$t\r\n$govde") . "\r\n.\r\n"); $al(250); $yaz("QUIT\r\n");
    } finally { fclose($f); }
}
