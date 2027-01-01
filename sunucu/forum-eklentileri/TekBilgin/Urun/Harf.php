<?php

namespace TekBilgin\Urun;

/** Sözlük bölümlerinde harf çubuğu */
class Harf
{
	const HARF = ['A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H', 'I', 'İ', 'J', 'K', 'L', 'M', 'N', 'O', 'Ö', 'P', 'Q', 'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'W', 'X', 'Y', 'Z'];

	public static function mi(int $bolum): bool
	{
		return in_array($bolum, array_map('intval', explode(',', (string) (\XF::options()->tbUrHarf ?? ''))), true);
	}

	/** Çubuk: harf => konu sayısı. Sayılar 10 dakika bellekte durur. */
	public static function cubuk(int $bolum): array
	{
		if (!self::mi($bolum))
		{
			return [];
		}
		$a = 'tburun:h:' . $bolum;
		$s = apcu_fetch($a);
		if (!is_array($s))
		{
			$s = [];
			foreach (\XF::db()->fetchAllColumn("SELECT title FROM xf_thread WHERE node_id = ? AND discussion_state = 'visible'", $bolum) AS $t)
			{
				$h = self::ilk($t);
				$s[$h] = ($s[$h] ?? 0) + 1;
			}
			apcu_store($a, $s, 600);
		}
		$r = [];
		foreach (array_merge(['#'], self::HARF) AS $h)
		{
			$r[$h] = $s[$h] ?? 0;
		}
		return $r;
	}

	protected static function ilk(string $t): string
	{
		$h = mb_substr(ltrim($t), 0, 1);
		$h = $h === 'i' ? 'İ' : mb_strtoupper($h);
		return in_array($h, self::HARF, true) ? $h : '#';
	}

	public static function sec(string $h): string
	{
		$h = trim($h);
		return $h === '0' || $h === '#' ? '#' : ($h === 'i' ? 'İ' : (in_array($x = mb_strtoupper(mb_substr($h, 0, 1)), self::HARF, true) ? $x : ''));
	}
}
