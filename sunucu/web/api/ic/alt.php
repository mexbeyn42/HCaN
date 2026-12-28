<?php
// Ana sayfadaki forum tarzı bölümler: arama motorları, cihazlar, sayılar, üye sıralaması, öne çıkan ve en çok okunan konular.
declare(strict_types=1);
defined('BILGIN') || exit;

/** Üyelerin çoğu çocuktur: kimin hangi cihazı kullandığı hiçbir yerde görünmez. Cihaz dağılımı da ancak en az beş kişi varsa gösterilir. */
const ALT_CIHAZ = 5;
function altBilgi(array $u, int $simdi): array {
    $yon = $u['rol'] === 'yonetici'; $yorum = !kapali($u['id'], 'yorum'); $o = altOrtak($simdi);
    if (!$yon && array_sum(array_column($o['cihaz'], 1)) < ALT_CIHAZ) $o['cihaz'] = [];
    $sira = [];
    if (izin($u['id'], 'rehber')) foreach ($o['sira'] as $k => $l) {
        if ($k !== 'kupa' && !$yorum) continue;
        $yer = array_search($u['id'], array_column($l, 0), true);
        $sira[$k] = ['l' => array_slice($l, 0, 6), 'ben' => $yer === false ? null : [$yer + 1, $l[$yer][3]]];
    }
    return ['robot' => $o['robot'], 'cihaz' => $o['cihaz'], 'uye' => $o['uye'], 'yorum' => $o['yorum'], 'sira' => $sira, 'one' => $o['one'], 'trend' => $o['trend']];
}
/** Herkes için aynı olan bölüm: beş dakika bellekte durur (bellek yoksa her seferinde hesaplanır). Gizlenen üye sıralamaya girmez. */
function altOrtak(int $simdi): array {
    $b = function_exists('apcu_enabled') && apcu_enabled(); $a = 'bilgin-alt-1'; if ($b && is_array($v = apcu_fetch($a))) return $v;
    $kim = array_column(satirlar('select t.id, ' . GORUNEN . " as ad, t.rol from {uye} t left join {profil} p on p.uye = t.id where t.durum = 'etkin' and t.gizli = 0"), null, 'id');
    $y = satirlar('select uye, count(*) as mesaj, coalesce(sum(begeni), 0) as tepki, count(distinct konu) as konu from {yorum} where durum = 0 and uye is not null group by uye');
    $diz = function (array $c) use ($kim): array {
        $c = array_filter($c, fn($n, $id) => $n > 0 && isset($kim[$id]), ARRAY_FILTER_USE_BOTH); arsort($c);
        return array_map(fn($id, $n) => [(string) $id, $kim[$id]['ad'], $kim[$id]['rol'], $n], array_keys($c), $c);
    };
    $puan = []; foreach (rozetler("t.durum = 'etkin' and t.gizli = 0") as $r) $puan[$r['id']] = rozetTop($r);
    $sira = array_filter(array_map($diz, ['mesaj' => array_map('intval', array_column($y, 'mesaj', 'uye')), 'tepki' => array_map('intval', array_column($y, 'tepki', 'uye')), 'konu' => array_map('intval', array_column($y, 'konu', 'uye')), 'kupa' => $puan]));
    $cift = fn(string $s, mixed ...$p) => array_map(fn($r) => [(string) $r['a'], (int) $r['n']], satirlar($s, ...$p));
    $v = [
        'robot' => $cift("select bot as a, count(*) as n from {tekil} where bot not in ('', 'Robot', 'SEO robotu') and son > ? group by bot order by n desc, a limit 12", $simdi - 172800),
        'cihaz' => $cift("select cihaz as a, count(*) as n from {tekil} where bot = '' and say = 1 and gun = ? group by cihaz order by n desc, a", gunYaz()),
        'uye' => sayi("select count(*) from {uye} where durum = 'etkin'"), 'yorum' => sayi('select count(*) from {yorum} where durum = 0'), 'sira' => $sira,
        'one' => $cift('select konu as a, count(*) as n from {begeni} group by konu order by n desc, a limit 60'),
        'trend' => $cift('select konu as a, count(*) as n from {goruntu_son} where zaman > ? group by konu order by n desc, max(zaman) desc limit 60', $simdi - 604800)];
    if ($b) apcu_store($a, $v, 300);
    return $v;
}
