<?php
// Hostingin Cron'u bu dosyayı her dakika çalıştırır (iftar, kandil, bayram haberi ve temizlik). Tarayıcıdan çağrılırsa hiçbir şey yapmaz.
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && !(str_starts_with(PHP_SAPI, 'cgi') && !isset($_SERVER['REQUEST_METHOD']) && !isset($_SERVER['REMOTE_ADDR']))) { http_response_code(404); exit; }
const BILGIN = 1;
foreach (['temel', 'izin', 'emir', 'posta', 'hesap', 'dosya', 'bildir', 'is'] as $d) require __DIR__ . "/ic/$d.php";
$GLOBALS['sonra'] = [];
try { q("insert into {is} (ad, son) values ('cron', ?) on duplicate key update son = ?", time(), time()); dakika(); } catch (Throwable $x) { hataYaz($x); echo "Hata: api/veri/hata.php dosyasina bak.\n"; exit(1); }
