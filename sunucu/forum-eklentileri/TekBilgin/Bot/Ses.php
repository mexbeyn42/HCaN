<?php

namespace TekBilgin\Bot;

/** Zil ve bildirim sesi besteler, WAV olarak yazar. Ezgiler rastgele kurulur; bilinen hiçbir şarkıdan alınmaz. */
class Ses
{
	protected const HZ = 32000;

	/** Diziler, yarım ses olarak */
	protected const DIZI = ['major' => [0, 2, 4, 7, 9], 'minor' => [0, 3, 5, 7, 10], 'hicaz' => [0, 1, 4, 5, 7, 8, 10], 'dorian' => [0, 2, 3, 5, 7, 9, 10]];

	/** Tek nota: çalgının sesi tampona eklenir */
	protected static function nota(array &$t, float $bas, float $f, float $guc, string $calgi, float $uz): void
	{
		$hz = self::HZ;
		$b = (int) ($bas * $hz);
		$sinir = min(count($t), $b + (int) ($uz * $hz));
		if ($calgi === 'tel')
		{
			// Titreşen tel (Karplus-Strong)
			$n = max(2, (int) ($hz / $f));
			$h = [];
			$o = 0;
			for ($i = 0; $i < $n; $i++)
			{
				$o = 0.55 * $o + 0.45 * (mt_rand() / mt_getrandmax() * 2 - 1);
				$h[$i] = $o * 1.9;
			}
			for ($i = $b, $p = 0; $i < $sinir; $i++)
			{
				$q = $p + 1 === $n ? 0 : $p + 1;
				$v = $h[$p];
				$h[$p] = 0.4982 * ($v + $h[$q]);
				$t[$i] += $guc * $v * min(1, ($sinir - $i) / 800);
				$p = $q;
			}
			return;
		}
		// [kat, güç, sönme]
		$k = ['marimba' => [[1, 1, 5.5], [3.93, 0.32, 13], [9.2, 0.1, 26]], 'can' => [[1, 0.8, 2.2], [2.76, 0.42, 3.4], [5.4, 0.22, 6], [8.93, 0.1, 10]], 'kutu' => [[1, 1, 3.4], [2, 0.12, 5], [6.27, 0.18, 14]], 'piyano' => [[1, 1, 2.6], [2, 0.5, 3.6], [3, 0.26, 4.8], [4, 0.12, 6], [5, 0.07, 8]], 'yumusak' => [[1, 1, 2], [2, 0.18, 3]], 'elektrik' => [[1, 1, 3], [1.004, 0.7, 3], [2, 0.35, 5], [3, 0.2, 8]]][$calgi] ?? null;
		if (!$k)
		{
			// 8 bit: kare dalga
			for ($i = $b; $i < $sinir; $i++)
			{
				$s = ($i - $b) / $hz;
				$t[$i] += $guc * 0.42 * (fmod($s * $f, 1) < 0.25 ? 1 : -0.45) * exp(-3.2 * $s) * min(1, $s * 400, ($sinir - $i) / 300);
			}
			return;
		}
		foreach ($k AS [$kat, $g, $son])
		{
			$w = 2 * M_PI * $f * $kat / $hz;
			if ($f * $kat > 14000)
			{
				continue;
			}
			// Sönen sinüs, iki önceki örnekten hesaplanır (sin çağrısından çok hızlı)
			$d = exp(-$son / $hz);
			[$a1, $a2] = [2 * $d * cos($w), -$d * $d];
			[$y1, $y2] = [0.0, -sin($w) / $d];
			for ($i = $b, $n = 0; $i < $sinir; $i++, $n++)
			{
				$y = $a1 * $y1 + $a2 * $y2;
				$t[$i] += $guc * $g * $y * ($n < 96 ? $n / 96 : 1) * ($sinir - $i < 800 ? ($sinir - $i) / 800 : 1);
				$y2 = $y1;
				$y1 = $y;
			}
		}
	}

	/**
	 * @param array{calgi:string,dizi:string,hiz:int,tur:string,kok?:int} $a tur: ezgi, arpej, bildirim, telefon, alarm
	 * @return array{0:string,1:float} geçici dosya, süre
	 */
	public static function beste(array $a, int $tohum): array
	{
		mt_srand($tohum * 104729 + crc32($a['calgi'] . $a['tur'] . $a['dizi']));
		$sec = fn(array $x) => $x[mt_rand(0, count($x) - 1)];
		$d = self::DIZI[$a['dizi']];
		$kok = ($a['kok'] ?? 60) + mt_rand(-4, 5);
		$f = fn(int $n): float => 440 * 2 ** (($kok + $d[(($n % count($d)) + count($d)) % count($d)] + 12 * (int) floor($n / count($d)) - 69) / 12);
		$vur = 60 / ($a['hiz'] + mt_rand(-8, 8));
		$l = [];
		$c = $a['calgi'];
		$tur = $a['tur'];
		if ($tur === 'bildirim')
		{
			$n = mt_rand(2, 4);
			$y = $sec([1, 1, -1]);
			$p = mt_rand(4, 7);
			$s = 0;
			for ($i = 0; $i < $n; $i++)
			{
				$l[] = [$s, $p, 0.8, 1.3];
				$p += $y * mt_rand(1, 3);
				$s += $sec([0.09, 0.12, 0.16]);
			}
			$sure = $s + 1.2;
		}
		else if ($tur === 'telefon')
		{
			// Eski telefon: iki çan arasında hızlı vuruş, sonra susma
			$sure = 9.0;
			$p = mt_rand(4, 8);
			$q = $p + mt_rand(1, 3);
			$v = 1 / mt_rand(17, 24);
			foreach ([0, 3, 6] AS $b)
			{
				for ($s = 0; $s < 1.9; $s += $v)
				{
					$l[] = [$b + $s, (int) round($s / $v) % 2 ? $q : $p, 0.42, 0.55];
				}
			}
		}
		else if ($tur === 'alarm')
		{
			$sure = 12.0;
			$m = [];
			for ($i = 0; $i < mt_rand(3, 5); $i++)
			{
				$m[] = mt_rand(3, 9);
			}
			for ($s = 0, $k = 0; $s < $sure - 1; $s += count($m) * 0.13 + 0.42, $k++)
			{
				foreach ($m AS $i => $p)
				{
					// Ses yavaş yavaş yükselir
					$l[] = [$s + $i * 0.13, $p, min(0.9, 0.25 + $k * 0.07), 0.9];
				}
			}
		}
		else
		{
			$akor = $sec([[0, 3, 4, 2], [0, 4, 3, 0], [0, 2, 3, 4], [4, 3, 2, 0], [0, 3, 1, 4]]);
			$adim = $tur === 'arpej' ? 0.25 : 0.5;
			$olcu = 4 * $vur;
			$sure = min(16, count($akor) * $olcu * ($olcu < 1.6 ? 2 : 1)) + 1.6;
			// Ölçünün ritmi ve ezginin yönü bir kez seçilir, akılda kalsın diye yinelenir
			$rit = [];
			for ($i = 0; $i < 4 / $adim; $i++)
			{
				$rit[] = $tur === 'arpej' ? mt_rand(0, 7) > 0 : ($i === 0 || mt_rand(0, 9) < 6);
			}
			$yol = $sec([[0, 2, 4, 5, 4, 2], [4, 2, 0, 2], [0, 4, 2, 5, 3], [0, 1, 2, 4, 5, 7, 5, 4], [5, 4, 2, 4]]);
			$n = 0;
			for ($o = 0; $o * $olcu < $sure - 1.7; $o++)
			{
				$k = $akor[$o % 4];
				$l[] = [$o * $olcu, $k - count($d), 0.5, 2.2];
				$l[] = [$o * $olcu + 2 * $vur, $k - count($d) + 2, 0.34, 1.8];
				foreach ($rit AS $i => $var)
				{
					if ($var)
					{
						$p = $k + $yol[$n++ % count($yol)] + ($o % 4 === 3 && $i > 4 ? 1 : 0) + ($tur === 'arpej' ? 0 : 2);
						$l[] = [$o * $olcu + $i * $adim * $vur, $p, $i % (1 / $adim) ? 0.55 : 0.75, $tur === 'arpej' ? 0.9 : 1.5];
					}
				}
			}
			$l[] = [ceil(($sure - 1.7) / $olcu) * $olcu, $akor[0] + count($d), 0.7, 1.5];
			$sure = ceil(($sure - 1.7) / $olcu) * $olcu + 1.5;
		}
		$t = array_fill(0, (int) ($sure * self::HZ), 0.0);
		foreach ($l AS [$s, $p, $g, $uz])
		{
			self::nota($t, $s, $f($p), $g, $c, $uz);
		}
		// Hafif yankı
		$y = (int) (0.19 * self::HZ);
		for ($i = $y, $n = count($t); $i < $n; $i++)
		{
			$t[$i] += 0.22 * $t[$i - $y];
		}
		$en = 0.0001;
		foreach ($t AS $v)
		{
			$en = max($en, abs($v));
		}
		$k = 29000 / $en;
		$ham = '';
		foreach (array_chunk($t, 8000) AS $p)
		{
			$ham .= pack('v*', ...array_map(fn($v) => (int) ($v * $k) & 0xffff, $p));
		}
		mt_srand();
		$dosya = \XF\Util\File::getTempFile();
		file_put_contents($dosya, 'RIFF' . pack('V', 36 + strlen($ham)) . 'WAVEfmt ' . pack('VvvVVvv', 16, 1, 1, self::HZ, self::HZ * 2, 2, 16) . 'data' . pack('V', strlen($ham)) . $ham);
		return [$dosya, $sure];
	}
}
