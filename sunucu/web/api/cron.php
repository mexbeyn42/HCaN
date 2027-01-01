<?php
// Hostingin Cron'u bu dosyayı her dakika çalıştırır (iftar, kandil, bayram haberi ve temizlik). Tarayıcıdan çağrılırsa hiçbir şey yapmaz.
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && !(str_starts_with(PHP_SAPI, 'cgi') && !isset($_SERVER['REQUEST_METHOD']) && !isset($_SERVER['REMOTE_ADDR']))) { http_response_code(404); exit; }
const BILGIN = 1;
if (is_file($olcer = dirname(__DIR__, 3) . '/bilgin-kalkan/olcer.php')) { require_once $olcer; TB_Olcer::basla('bilgin'); }
foreach (['temel', 'izin', 'emir', 'posta', 'hesap', 'dosya', 'bildir', 'is', 'yorum', 'ozellik', 'mufredat'] as $d) require __DIR__ . "/ic/$d.php";
$GLOBALS['sonra'] = [];
try { q("insert into {is} (ad, son) values ('cron', ?) on duplicate key update son = ?", time(), time()); dakika(); if (class_exists('TB_Olcer', false) && (int) date('i') % 10 === 7) TB_Olcer::boy('bilgin', ['vt' => (int) deger('select sum(data_length + index_length) from information_schema.tables where table_schema = database()')]); } catch (Throwable $x) { hataYaz($x); echo "Hata: api/veri/hata.php dosyasina bak.\n"; exit(1); }
try { gunDosya(); mufredatIs(); } catch (Throwable $x) { hataYaz($x); }
