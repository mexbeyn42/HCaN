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

	/**
	 * Tek günlük yoğun program (tbKbOzel: "28.12.2026 17:00 | yazı | multimedya"). Saatler o andan gece yarısına eşit yayılır.
	 * @return array{0:int,1:int[],2:int[]}|null [bitiş, yazı saatleri, multimedya saatleri]
	 */
	public static function ozel(): ?array
	{
		if (!preg_match('~^\s*(\d\d\.\d\d\.\d{4} \d\d:\d\d)\s*\|\s*(\d{1,2})\s*\|\s*(\d{1,2})\s*$~', (string) (\XF::options()->tbKbOzel ?? ''), $m)
			|| !($g = \DateTime::createFromFormat('d.m.Y H:i', $m[1], new \DateTimeZone('Europe/Istanbul'))))
		{
			return null;
		}
		$bas = $g->getTimestamp() - $g->getTimestamp() % 60;
		$bit = (clone $g)->setTime(24, 0)->getTimestamp();
		$yay = fn(int $n, float $k) => $n ? array_map(fn($i) => (int) ($bas + ($i + $k) * ($bit - $bas) / $n), range(0, $n - 1)) : [];
		return \XF::$time >= $bas && \XF::$time < $bit + 86400 ? [$bit, $yay((int) $m[2], 0), $yay((int) $m[3], 0.4)] : null;
	}

	/** Zamanı gelmiş ve henüz karşılanmamış saat, yoksa 0. */
	public static function bekleyen(): int
	{
		$o = self::ozel();
		if ($o && \XF::$time < $o[0])
		{
			return self::bos($o[1], 86400);
		}
		// Yoğun programdan yetişmeyenler ertesi gün, günün kendi konularından sonra tamamlanır
		return self::bos(self::dilimler(), self::PENCERE) ?: ($o ? self::bos($o[1], 2 * 86400) : 0);
	}

	protected static function bos(array $l, int $pencere): int
	{
		$db = \XF::db();
		foreach ($l AS $d)
		{
			if ($d > \XF::$time || $d < \XF::$time - $pencere)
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
