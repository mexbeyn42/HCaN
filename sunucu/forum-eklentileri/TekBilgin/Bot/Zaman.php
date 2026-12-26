<?php

namespace TekBilgin\Bot;

/** Günün konu saatleri (Türkiye saati). Saatler her gün birkaç dakika oynar, hep aynı dakikaya düşmez. */
class Zaman
{
	/** Kaçırılan saat bu süre içinde telafi edilir, sonra atlanır; gece birikmiş konular üst üste açılmaz. */
	public const PENCERE = 5400;

	/** @return int[] */
	public static function dilimler(?int $simdi = null): array
	{
		$o = \XF::options();
		$gun = new \DateTime('@' . ($simdi ?? \XF::$time));
		$gun->setTimezone(new \DateTimeZone('Europe/Istanbul'));
		$gun->setTime(0, 0);
		$bas = $gun->getTimestamp();
		$l = [];
		if (preg_match_all('~\b([01]?\d|2[0-3])[:.]([0-5]\d)\b~', (string) ($o->tbKbSaatler ?? ''), $m, PREG_SET_ORDER))
		{
			foreach ($m AS $x)
			{
				$l[] = $bas + $x[1] * 3600 + $x[2] * 60;
			}
			sort($l);
			return array_values(array_unique($l));
		}
		$adet = (int) ($o->tbKbGunluk ?? 5);
		if ($adet < 1)
		{
			return [];
		}
		$ilk = min(23, (int) ($o->tbKbSaatIlk ?? 9));
		$son = min(24, (int) ($o->tbKbSaatSon ?? 21));
		if ($son <= $ilk)
		{
			[$ilk, $son] = [0, 24];
		}
		$ara = ($son - $ilk) * 3600 / $adet;
		for ($i = 0; $i < $adet; $i++)
		{
			$oran = 0.2 + (crc32($bas . '-' . $i) % 1000) / 1000 * 0.6;
			$l[] = (int) ($bas + $ilk * 3600 + ($i + $oran) * $ara);
		}
		return $l;
	}

	/** Zamanı gelmiş ve henüz karşılanmamış saat, yoksa 0. */
	public static function bekleyen(): int
	{
		$db = \XF::db();
		foreach (self::dilimler() AS $d)
		{
			if ($d > \XF::$time || $d < \XF::$time - self::PENCERE)
			{
				continue;
			}
			$s = $db->fetchAllColumn('SELECT asama FROM xf_tb_bot_is WHERE dilim = ?', $d);
			$bos = array_filter($s, fn($x) => in_array($x, ['atlandi', 'hata'], true));
			if (count($s) === count($bos) && count($s) < 4)
			{
				return $d;
			}
		}
		return 0;
	}
}
