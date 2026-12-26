<?php
// Dakikalık işler: zamanlanmış haber ve eski kayıtların silinmesi. Hem cron.php hem de gelen istekler çağırır; dakikada bir kez çalışır.
declare(strict_types=1);
defined('BILGIN') || exit;

function dakika(): bool {
    $s = time();
    if (sayi("select son from {is} where ad = 'dakika'") > $s - 55) return false;
    q("insert ignore into {is} (ad, son) values ('dakika', 0)");
    if (!q("update {is} set son = ? where ad = 'dakika' and son <= ?", $s, $s - 55)->rowCount()) return false;
    q('delete from {olay} where zaman < ?', ($s - 90) * 1000); q('delete from {oda_kisi} where son < ?', $s - 120);
    zamanli();
    if (q("insert into {is} (ad, son) values ('gunluk', ?) on duplicate key update son = if(son < ?, ?, son)", $s, $s - 86400, $s)->rowCount()) {
        q('delete from {oturum} where son < ?', $s - 180 * 86400); q('delete from {baglanti} where bitis < ?', $s); q('delete from {nick_deneme} where zaman < ?', $s - 3600);
        q('delete from {tekil} where gun < ?', gunYaz(90)); q("update {tekil} set ip = '' where gun < ? and ip <> ''", gunYaz(2)); q('delete from {bulmaca} where zaman < ?', $s - 1800);
    }
    return true;
}
