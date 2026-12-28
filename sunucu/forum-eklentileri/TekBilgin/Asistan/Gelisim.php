<?php

namespace TekBilgin\Asistan;

use TekBilgin\Bot\Hafiza;

/** Asistanın seviyesi: her cevap 1, öğrendiği her bilgi 1, çözdüğü her sorun 5 puan. Toplu kapatılan eski konular yalnız cevap sayılır. */
class Gelisim
{
	/** @return array<int, array{0:string,1:int}> ad ve gereken puan */
	public static function seviyeler(): array
	{
		$l = [];
		foreach (preg_split('~\R~', (string) (\XF::options()->tbAsSeviye ?? '')) AS $s)
		{
			$p = array_map('trim', explode('|', $s));
			if (($p[0] ?? '') !== '' && isset($p[1]) && is_numeric($p[1]))
			{
				$l[] = [$p[0], (int) $p[1]];
			}
		}
		usort($l, fn($a, $b) => $a[1] <=> $b[1]);
		return $l ?: [['Çırak', 0]];
	}

	public static function durum(): array
	{
		static $r = null;
		if ($r !== null)
		{
			return $r;
		}
		$b = function_exists('apcu_enabled') && apcu_enabled();
		$ad = 'tb-asistan-gelisim';
		$v = $b ? apcu_fetch($ad) : false;
		if (!is_array($v))
		{
			$db = \XF::db();
			$v = [
				'cevap' => (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_asistan WHERE durum = 'yazildi' AND yanit_id > 0"),
				'cozum' => self::cozum(),
				'bilgi' => Hafiza::say(),
			];
			$b && apcu_store($ad, $v, 600);
		}
		$puan = $v['cevap'] + $v['bilgi'] + 5 * $v['cozum'];
		$l = self::seviyeler();
		$n = max(0, count(array_filter($l, fn($x) => $puan >= $x[1])) - 1);
		$son = $l[$n + 1] ?? null;
		return $r = $v + ['puan' => $puan, 'seviye' => $n + 1, 'renk' => min(6, $n + 1), 'ton' => ['#8a4b1d', '#4a6079', '#8a5a00', '#1d6fa5', '#b52b55', '#7424b4'][min(5, $n)], 'ad' => $l[$n][0], 'sonraki' => $son[0] ?? '', 'kalan' => $son ? $son[1] - $puan : 0,
			'yuzde' => $son ? (int) floor(100 * max(0, $puan - $l[$n][1]) / max(1, $son[1] - $l[$n][1])) : 100];
	}

	/** Çözüm olarak seçilen cevapları; eski konuları kapatan kendi cevabı sayılmaz */
	protected static function cozum(): int
	{
		$db = \XF::db();
		return $db->getSchemaManager()->tableExists('xf_tb_destek') ? (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_destek d INNER JOIN xf_post p ON p.post_id = d.post_id LEFT JOIN xf_tb_asistan a ON a.thread_id = d.thread_id AND a.tur = 'arsiv' AND a.yanit_id = d.post_id WHERE d.durum = 1 AND d.post_id > 0 AND a.is_id IS NULL AND p.user_id = ? AND p.username = ?", [Sira::hesap()->user_id, Sira::hesap()->user_id ? Sira::hesap()->username : Sira::ad()]) : 0;
	}
}
