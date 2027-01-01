<?php

namespace TekBilgin\Bot;

/** Günün yayın saatleri (Türkiye saati). Konular önceden hazırlanır, saati gelince yayınlanır. */
class Zaman
{
	/** Gece ve gün sonu saatleri en çok bu kadar gecikmeyle doldurulur */
	public const PENCERE = 6000;
	/** Geciken konular yayınlanırken iki konu arasında en az bu kadar saniye olur */
	public const ARA = 600;

	/** @return array<int,string> saat => 'y' (yazı) ya da 'm' (multimedya) */
	public static function plan(?int $simdi = null): array
	{
		$o = \XF::options();
		$gun = new \DateTime('@' . ($simdi ?? \XF::$time));
		$gun->setTimezone(new \DateTimeZone('Europe/Istanbul'));
		$bas = $gun->setTime(0, 0)->getTimestamp();
		$oku = function (string $s) use ($bas): array
		{
			preg_match_all('~\b([01]?\d|2[0-3])[:.]([0-5]\d)\b~', $s, $m, PREG_SET_ORDER);
			return array_map(fn($x) => $bas + $x[1] * 3600 + $x[2] * 60, $m);
		};
		$medya = empty($o->tbKbMedya) ? 0 : (int) ($o->tbKbMedyaAdet ?? 1);
		$gece = $oku((string) ($o->tbKbGece ?? ''));
		[$ilk, $son] = self::sinir();
		$l = array_fill_keys($gece, 'y');
		if ($kesin = $oku((string) ($o->tbKbSaatler ?? '')))
		{
			$l += array_fill_keys($kesin, 'y');
			for ($i = 0; $i < $medya; $i++)
			{
				$t = (int) ($bas + ($ilk + ($i + 0.5) * ($son - $ilk) / $medya) * 3600);
				$l[isset($l[$t]) ? $t + 60 : $t] = 'm';
			}
			ksort($l);
			return $l;
		}
		// Gece saatleri günlük yazı sayısının içindedir. İlk konu tam ilk saatte, son konu tam son saatte çıkar
		$n = max(0, (int) ($o->tbKbGunluk ?? 5) - count($gece)) + $medya;
		$yer = [];
		for ($i = 0; $i < $medya; $i++)
		{
			$yer[(int) floor(($i + 0.5) * $n / $medya)] = 1;
		}
		for ($i = 0; $i < $n; $i++)
		{
			$t = (int) (60 * round(($bas + $ilk * 3600 + ($n > 1 ? $i * ($son - $ilk) * 3600 / ($n - 1) : 0)) / 60));
			$l[$t] = isset($yer[$i]) ? 'm' : 'y';
		}
		ksort($l);
		return $l;
	}

	/** @return int[] günün bütün saatleri */
	public static function dilimler(?int $simdi = null): array
	{
		return array_keys(self::plan($simdi));
	}

	/** @return array{0:int,1:int} ilk ve son saat */
	protected static function sinir(): array
	{
		$o = \XF::options();
		$ilk = min(23, (int) ($o->tbKbSaatIlk ?? 9));
		$son = min(24, (int) ($o->tbKbSaatSon ?? 21));
		return $son > $ilk ? [$ilk, $son] : [0, 24];
	}

	/** Bir türün dolmamış saatleri: geride kalıp hâlâ doldurulabilenler ve $ileri saniye içinde gelecek olanlar. @return int[] */
	public static function bos(string $tur, int $ileri = 0): array
	{
		$t = \XF::$time;
		$g = new \DateTime('@' . $t);
		$g->setTimezone(new \DateTimeZone('Europe/Istanbul'));
		[$ilk, $son] = self::sinir();
		$saat = (int) $g->format('G');
		// Gündüz geride kalan bütün saatler telafi edilir; gece yalnız az önce geçen saate bakılır, konular üst üste açılmaz
		$alt = $saat >= $ilk && $saat < $son ? (clone $g)->setTime($ilk, 0)->getTimestamp() : null;
		$plan = self::plan($t - 86400) + self::plan($t) + self::plan($t + 86400);
		ksort($plan);
		$gecen = array_filter(array_keys($plan), fn($d) => $d <= $t);
		$sonGecen = $gecen ? max($gecen) : 0;
		$l = [];
		foreach ($plan AS $d => $x)
		{
			if ($x === $tur && $d <= $t + $ileri && ($d > $t || ($alt !== null ? $d >= $alt : $d === $sonGecen && $d > $t - self::PENCERE)))
			{
				$l[] = $d;
			}
		}
		if (!$l)
		{
			return [];
		}
		return array_values(array_diff($l, array_map('intval', \XF::db()->fetchAllColumn('SELECT dilim FROM xf_tb_bot_is WHERE asama = ? AND dilim IN (' . \XF::db()->quote($l) . ')', 'yayinda'))));
	}

	/** Hazır konunun yayın saati. @return array{0:int,1:int} [dolduracağı saat, en erken yayın anı] */
	public static function yayin(string $tur): array
	{
		$d = self::bos($tur, 86400)[0] ?? 0;
		if (!$d)
		{
			return [0, \XF::$time + 3600];
		}
		$son = (int) \XF::db()->fetchOne('SELECT MAX(t.post_date) FROM xf_tb_bot_is i INNER JOIN xf_thread t ON t.thread_id = i.thread_id WHERE i.thread_id > 0');
		// Sırası daha önce gelmiş bir multimedya konusu varsa ona yer bırakılır
		$once = $tur === 'y' && (self::bos('m')[0] ?? PHP_INT_MAX) < $d;
		return [$d, max($d, $son + self::ARA + ($once ? 420 : 0))];
	}
}
