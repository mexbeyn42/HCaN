<?php

namespace TekBilgin\Bot;

/** Duvar kâğıdı çizer. Resimler tamamen botun kendi çizimidir; iki kat büyük çizilip küçültülür, kenarlar pürüzsüz olur. */
class Duvar extends Gorsel
{
	/** Renk takımları: üstten alta gökyüzü, vurgu */
	protected const PALET = [
		['0b1026', '2b2f77', 'f0719b', 'ffd29d'], ['04141f', '0b4f6c', '2fb5a8', 'e9f5c9'], ['1a0b2e', '6a1b9a', 'ff5e78', 'ffc371'],
		['071a12', '14532d', '63b35c', 'eaf7a0'], ['0a0f1f', '1e3a8a', '60a5fa', 'e0f2fe'], ['2a0a0a', '9b2226', 'ee9b00', 'ffe8a3'],
		['120c1f', '43326f', 'a68cf0', 'f6d8ff'], ['0c1b2a', '2f4858', 'f26419', 'ffd6a5'], ['0d1117', '37474f', '90a4ae', 'eceff1'],
		['14080e', '7a1f4b', 'e0559a', 'ffd1e3'], ['03181a', '00695c', '26c6da', 'd8fff6'], ['1b1205', '7c4a03', 'e6a23c', 'fff1cf'],
	];

	protected static int $w;
	protected static int $h;
	protected static float $u;

	protected static function sans(float $a, float $b): float
	{
		return $a + ($b - $a) * mt_rand() / mt_getrandmax();
	}

	/** Renk durakları arasında geçiş, $o 0-1 */
	protected static function ton(array $d, float $o): array
	{
		$o = max(0, min(0.9999, $o)) * (count($d) - 1);
		return self::karis($d[(int) $o], $d[(int) $o + 1], $o - (int) $o);
	}

	protected static function gecis(\GdImage $i, array $d, float $son = 1.0): void
	{
		for ($y = 0; $y < self::$h; $y++)
		{
			imageline($i, 0, $y, self::$w, $y, self::renk($i, self::ton($d, $y / self::$h / $son)));
		}
	}

	/** Yumuşak ışık: küçük çizilip büyütülür */
	protected static function isik(\GdImage $i, float $x, float $y, float $r, array $c, float $guc = 0.8): void
	{
		static $m = [];
		$n = 160;
		$a = implode(',', $c) . '|' . $guc;
		if (!isset($m[$a]))
		{
			$m = [];
			$k = imagecreatetruecolor($n, $n);
			imagealphablending($k, false);
			for ($q = 0; $q < $n; $q++)
			{
				for ($p = 0; $p < $n; $p++)
				{
					$d = min(1, hypot($p - $n / 2 + 0.5, $q - $n / 2 + 0.5) / ($n / 2 - 1));
					imagesetpixel($k, $p, $q, imagecolorallocatealpha($k, $c[0], $c[1], $c[2], 127 - (int) round(127 * $guc * (1 - $d) ** 2)));
				}
			}
			$m[$a] = $k;
		}
		imagecopyresampled($i, $m[$a], (int) ($x - $r), (int) ($y - $r), 0, 0, (int) (2 * $r), (int) (2 * $r), $n, $n);
	}

	protected static function yildizlar(\GdImage $i, int $n, float $alt): void
	{
		for ($q = 0; $q < $n; $q++)
		{
			$b = max(2, (int) (self::$u * self::sans(1.2, mt_rand(0, 9) ? 3 : 6)));
			$y = self::sans(0, $alt) * self::$h;
			imagefilledellipse($i, (int) self::sans(0, self::$w), (int) $y, $b, $b, imagecolorallocatealpha($i, 255, 255, 255, mt_rand(10, 60) + (int) (50 * $y / self::$h / $alt)));
		}
	}

	/** Tepe çizgisi. $sert: 0 yumuşak dalga, 1 kayalık dağ */
	protected static function sirt(float $taban, float $boy, float $sert, float $sik = 1.0): array
	{
		$s = [];
		for ($k = 0; $k < 9; $k++)
		{
			$s[] = [($sik * self::$w / self::$h * 2 + 0.4) * 1.9 ** $k * self::sans(0.8, 1.2), self::sans(0, 6.283), 0.5 ** ($k * (1.75 - $sert * 0.85))];
		}
		$l = [];
		for ($x = 0; $x <= self::$w; $x += 2)
		{
			$t = 0;
			foreach ($s AS $k => [$f, $p, $a])
			{
				$v = sin($x / self::$w * $f * 3.1416 + $p);
				$t += $a * ($sert > 0.5 && $k ? 1 - 2 * abs($v) : $v);
			}
			$l[$x] = (int) (self::$h * $taban - $t * self::$h * $boy * 0.5);
		}
		return $l;
	}

	/** Tepeyi üst rengi ve alt rengiyle doldurur */
	protected static function doldur(\GdImage $i, array $s, array $ust, array $alt, float $derin): void
	{
		$p = [];
		foreach ($s AS $x => $y)
		{
			array_push($p, $x, $y);
		}
		array_push($p, self::$w, self::$h, 0, self::$h);
		$en = max(0, min($s));
		$son = (int) ($en + self::$h * $derin);
		$adim = max(2, (int) (self::$u * 2));
		imagefilledpolygon($i, $p, self::renk($i, $ust));
		// Renk geçişi: her sütunda tepe çizgisinin altından başlayan şeritler
		for ($y = $en; $y < min(self::$h, $son); $y += $adim)
		{
			$c = self::renk($i, self::karis($ust, $alt, ($y - $en) / ($son - $en)));
			$bas = null;
			foreach ($s AS $x => $t)
			{
				if ($t <= $y && $bas === null)
				{
					$bas = $x;
				}
				else if ($t > $y && $bas !== null)
				{
					imagefilledrectangle($i, $bas, $y, $x, $y + $adim, $c);
					$bas = null;
				}
			}
			$bas === null || imagefilledrectangle($i, $bas, $y, self::$w, $y + $adim, $c);
		}
		$son < self::$h && imagefilledrectangle($i, 0, $son, self::$w, self::$h, self::renk($i, $alt));
	}

	protected static function daglar(\GdImage $i, array $c, bool $gece): void
	{
		[$a, $b, $v, $isik] = $c;
		$gok = $gece ? [self::karis($a, [0, 0, 0], 0.45), $a, $b, self::karis($b, $v, 0.45)] : [$b, self::karis($b, $v, 0.6), $v, $isik];
		self::gecis($i, $gok, 0.72);
		$x = self::$w * self::sans(0.25, 0.75);
		$y = self::$h * ($gece ? self::sans(0.16, 0.26) : self::sans(0.38, 0.48));
		$r = min(self::$w, self::$h) * self::sans(0.075, 0.12);
		$gece && self::yildizlar($i, 420, 0.55);
		self::isik($i, $x, $y, $r * 7, $gece ? [210, 220, 255] : $isik, 0.6);
		imagefilledellipse($i, (int) $x, (int) $y, (int) (2 * $r), (int) (2 * $r), self::renk($i, $gece ? [244, 243, 232] : self::karis($isik, [255, 255, 255], 0.6)));
		if ($gece)
		{
			foreach ([[-0.3, -0.2, 0.42], [0.35, 0.1, 0.3], [-0.05, 0.45, 0.36], [0.2, -0.5, 0.2]] AS [$dx, $dy, $b2])
			{
				imagefilledellipse($i, (int) ($x + $dx * $r), (int) ($y + $dy * $r), (int) ($b2 * $r), (int) ($b2 * $r), imagecolorallocatealpha($i, 190, 192, 190, 80));
			}
		}
		$n = 6;
		for ($q = 0; $q < $n; $q++)
		{
			$o = $q / ($n - 1);
			$k = self::karis($gece ? self::karis($b, $v, 0.35) : self::karis($v, $isik, 0.35), self::karis($a, [0, 0, 0], 0.35), $o ** 0.8);
			self::doldur($i, self::sirt(0.52 + 0.085 * $q, 0.13 - 0.012 * $q, 0.92, 0.8 + 0.15 * $q), $k, self::karis($k, $gece ? $b : $v, 0.35 * (1 - $o)), 0.24);
		}
		// En önde çam ormanı
		$s = self::sirt(0.95, 0.04, 0.1);
		$koyu = self::renk($i, self::karis($a, [0, 0, 0], 0.65));
		for ($q = 0; $q < 95; $q++)
		{
			$x = (int) self::sans(0, self::$w);
			$t = ($s[$x - $x % 2] ?? self::$h) + 20;
			$b2 = self::$h * self::sans(0.03, 0.075);
			for ($k = 0; $k < 5; $k++)
			{
				$g = $b2 * (0.07 + 0.045 * $k);
				imagefilledpolygon($i, [$x, (int) ($t - $b2 * (1 - $k * 0.17)), (int) ($x - $g), (int) ($t - $b2 * (0.68 - $k * 0.17)), (int) ($x + $g), (int) ($t - $b2 * (0.68 - $k * 0.17))], $koyu);
			}
		}
		self::doldur($i, $s, self::karis($a, [0, 0, 0], 0.65), self::karis($a, [0, 0, 0], 0.8), 0.1);
	}

	protected static function dalga(\GdImage $i, array $c, bool $kum): void
	{
		[$a, $b, $v, $isik] = $c;
		self::gecis($i, $kum ? [$b, $v, $isik] : [$isik, self::karis($isik, $v, 0.5), $v], 0.6);
		self::isik($i, self::$w * self::sans(0.2, 0.8), self::$h * 0.24, self::$h * 0.4, [255, 255, 255], 0.5);
		$n = $kum ? 6 : 9;
		for ($q = 0; $q < $n; $q++)
		{
			$o = $q / ($n - 1);
			$k = $kum ? self::ton([$isik, $v, self::karis($v, $a, 0.45), $a], $o) : self::ton([self::karis($isik, $v, 0.6), $v, $b, $a], $o);
			$s = self::sirt(0.3 + 0.62 * $o, $kum ? 0.11 : 0.12, 0, $kum ? 0.55 : 0.75);
			// Üst kenarda yumuşak gölge
			for ($g = 7; $g > 0; $g--)
			{
				imagesetthickness($i, (int) ($g * self::$u * 7));
				$p = [];
				foreach ($s AS $x => $y)
				{
					$x % 40 || $p[] = [$x, $y];
				}
				$gc = imagecolorallocatealpha($i, $a[0] >> 1, $a[1] >> 1, $a[2] >> 1, 124);
				for ($z = 1; $z < count($p); $z++)
				{
					imageline($i, $p[$z - 1][0], $p[$z - 1][1], $p[$z][0], $p[$z][1], $gc);
				}
			}
			imagesetthickness($i, 1);
			self::doldur($i, $s, self::karis($k, [255, 255, 255], $kum ? 0.16 : 0.1), self::karis($k, $a, 0.4), 0.3);
		}
	}

	/** Tam siyah zeminde neon halkalar ve çizgiler */
	protected static function neon(\GdImage $i, array $c, int $r): void
	{
		[, , $v, $isik] = $c;
		imagefilledrectangle($i, 0, 0, self::$w, self::$h, self::renk($i, [0, 0, 0]));
		$v2 = self::rgb(self::PALET[($r + 4) % 12][2]);
		$m = [self::$w * self::sans(0.3, 0.7), self::$h * self::sans(0.35, 0.6)];
		$b = min(self::$w, self::$h);
		$tur = $r % 4;
		$ciz = [];
		for ($q = 0; $q < ($tur === 3 ? 26 : 5); $q++)
		{
			$l = [];
			$d = self::sans(0, 6.28);
			for ($t = 0; $t <= 200; $t++)
			{
				$z = $t / 200;
				if ($tur === 0)
				{
					$y = $b * (0.16 + 0.085 * $q);
					$f = $d + $z * (3.6 + $q * 0.35);
					$l[] = [$m[0] + $y * cos($f), $m[1] + $y * sin($f)];
				}
				else if ($tur === 1)
				{
					$n = 6;
					$y = $b * (0.12 + 0.08 * $q);
					$f = $z * $n;
					$k = (int) $f;
					$p = fn($k) => [$m[0] + $y * cos(($k + 0.5) * 6.2832 / $n), $m[1] + $y * sin(($k + 0.5) * 6.2832 / $n)];
					[$p1, $p2] = [$p($k), $p($k + 1)];
					$l[] = [$p1[0] + ($p2[0] - $p1[0]) * ($f - $k), $p1[1] + ($p2[1] - $p1[1]) * ($f - $k)];
				}
				else if ($tur === 2)
				{
					$l[] = [$z * self::$w, self::$h * (0.5 + 0.05 * ($q - 2)) + $b * 0.16 * sin($z * 5 + $q * 0.45 + $r) * sin($z * 3.1416)];
				}
				else
				{
					$l[] = [$z * self::$w, self::$h * 0.5 + $b * (0.34 - $q * 0.022) * sin($z * 4.2 + $q * 0.11 + $r) + $q * $b * 0.012];
				}
			}
			$ciz[] = [$l, self::karis($v, $v2, $q / ($tur === 3 ? 25 : 4))];
		}
		foreach ($ciz AS [$l, $k])
		{
			$kat = $tur === 3 ? [[16, 122], [3.5, 20]] : [[90, 121], [64, 117], [42, 109], [25, 92], [11, 0]];
			foreach ($kat AS [$g, $s])
			{
				self::cizgi($i, $l, $g * self::$u, self::renk($i, $s ? $k : self::karis($k, [255, 255, 255], 0.55), $s));
			}
		}
	}

	protected static function cizgi(\GdImage $i, array $l, float $g, int $c): void
	{
		$p = $q = [];
		$n = count($l);
		foreach ($l AS $k => [$x, $y])
		{
			[$x1, $y1] = $l[max(0, $k - 1)];
			[$x2, $y2] = $l[min($n - 1, $k + 1)];
			$u = hypot($x2 - $x1, $y2 - $y1) ?: 1;
			[$dx, $dy] = [-($y2 - $y1) / $u * $g / 2, ($x2 - $x1) / $u * $g / 2];
			array_push($p, (int) round($x + $dx), (int) round($y + $dy));
			array_unshift($q, (int) round($x - $dx), (int) round($y - $dy));
		}
		imagefilledpolygon($i, array_merge($p, $q), $c);
	}

	protected static function bokeh(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		self::gecis($i, [$a, self::karis($a, $b, 0.7), self::karis($b, $v, 0.25), $a]);
		self::isik($i, self::$w * 0.3, self::$h * 0.35, self::$h * 0.45, $v, 0.55);
		self::isik($i, self::$w * 0.8, self::$h * 0.75, self::$h * 0.4, $b, 0.7);
		$m = min(self::$w, self::$h);
		for ($q = 0; $q < 60; $q++)
		{
			$r = (int) ($m * self::sans(0.03, 0.26));
			[$x, $y] = [(int) self::sans(0, self::$w), (int) (self::$h * (0.5 + 0.5 * self::sans(-1, 1) * self::sans(0.3, 1)))];
			$k = self::karis($v, $isik, self::sans(0, 1));
			imagefilledellipse($i, $x, $y, $r, $r, self::renk($i, $k, mt_rand(94, 118)));
			imagefilledellipse($i, $x, $y, (int) ($r * 0.94), (int) ($r * 0.94), self::renk($i, $k, 120));
		}
	}

	protected static function gezegen(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		$siyah = [3, 4, 10];
		self::gecis($i, [$siyah, self::karis($siyah, $a, 0.8), self::karis($siyah, $b, 0.35), $siyah]);
		self::isik($i, self::$w * self::sans(0.1, 0.9), self::$h * 0.3, self::$h * 0.5, $b, 0.5);
		self::isik($i, self::$w * self::sans(0.1, 0.9), self::$h * 0.75, self::$h * 0.45, $v, 0.22);
		self::yildizlar($i, 900, 1);
		$r = (int) (min(self::$w, self::$h) * self::sans(0.27, 0.36));
		[$x, $y] = [(int) (self::$w * self::sans(0.4, 0.62)), (int) (self::$h * self::sans(0.44, 0.58))];
		self::isik($i, $x, $y, $r * 1.7, $v, 0.5);
		// Yüzey: bantlar ve gölge tek tek noktayla küçük çizilir
		$n = 520;
		$k = self::katman($n, $n);
		imagealphablending($k, false);
		$f = [self::sans(5, 11), self::sans(0, 6), self::sans(14, 26), self::sans(0, 6)];
		$bant = [self::karis($v, $a, 0.35), $v, self::karis($v, $isik, 0.6), $isik, $v, $b];
		for ($q = 0; $q < $n; $q++)
		{
			for ($p = 0; $p < $n; $p++)
			{
				[$dx, $dy] = [($p + 0.5) / $n * 2 - 1, ($q + 0.5) / $n * 2 - 1];
				$d = $dx * $dx + $dy * $dy;
				if ($d > 1)
				{
					continue;
				}
				$z = sqrt(1 - $d);
				$e = $dy * 0.95 + $dx * 0.3;
				$t = 0.5 + 0.28 * sin($e * $f[0] + $f[1] + 0.35 * sin($dx * 5 + $e * 9)) + 0.13 * sin($e * $f[2] + $f[3] + 0.5 * sin($dx * 7));
				$g = max(0.03, -0.62 * $dx - 0.42 * $dy + 0.66 * $z) ** 0.85;
				$w = self::karis([0, 0, 0], self::ton($bant, $t), min(1, $g));
				imagesetpixel($k, $p, $q, imagecolorallocatealpha($k, $w[0], $w[1], $w[2], (int) (127 * max(0, min(1, (sqrt($d) - 0.992) / 0.008)))));
			}
		}
		$halka = mt_rand(0, 2) > 0;
		$hk = self::katman($r * 5, $r * 5);
		if ($halka)
		{
			for ($s = 0; $s < 34; $s++)
			{
				imagesetthickness($hk, max(2, (int) (self::$u * 3)));
				$g = (int) ($r * (2.75 + $s * 0.045));
				$g > $r * 4.8 || in_array($s, [14, 15, 26]) || imagearc($hk, (int) ($r * 2.5), (int) ($r * 2.5), $g, (int) ($g * 0.24), 0, 360, self::renk($hk, self::karis($isik, $v, abs(sin($s * 1.3))), 45 + ($s * 17) % 45));
			}
			$hk = imagerotate($hk, 17, imagecolorallocatealpha($hk, 0, 0, 0, 127));
			imagecopy($i, $hk, $x - intdiv(imagesx($hk), 2), $y - intdiv(imagesy($hk), 2), 0, 0, imagesx($hk), imagesy($hk));
		}
		imagecopyresampled($i, $k, $x - $r, $y - $r, 0, 0, 2 * $r, 2 * $r, $n, $n);
		if ($halka)
		{
			// Halkanın ön yarısı gezegenin önünden geçer
			$t = tan(deg2rad(17));
			for ($q = -$r * 2; $q < $r * 2; $q += 2)
			{
				$bas = (int) ($y - $q * $t);
				imagecopy($i, $hk, $x + $q, $bas, intdiv(imagesx($hk), 2) + $q, intdiv(imagesy($hk), 2) + $bas - $y, 2, $r);
			}
		}
	}

	protected static function sehir(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		self::gecis($i, [$a, $b, self::karis($b, $v, 0.7), $v, $isik], 0.86);
		self::yildizlar($i, 200, 0.35);
		self::isik($i, self::$w * 0.5, self::$h * 0.72, self::$h * 0.42, $isik, 0.7);
		$m = min(self::$w, self::$h);
		for ($q = 0; $q < 4; $q++)
		{
			$k = self::karis(self::karis($b, $v, 0.55), self::karis($a, [0, 0, 0], 0.5), $q / 3);
			$ck = self::renk($i, $k);
			$pen = self::renk($i, self::karis($k, $isik, 0.8), 15);
			$x = -(int) self::sans(0, $m * 0.06);
			while ($x < self::$w)
			{
				$g = (int) ($m * self::sans(0.05, 0.12) * (0.75 + $q * 0.17));
				$y = (int) (self::$h * (0.63 + 0.085 * $q) - $m * self::sans(0, 0.27) * ($q === 3 ? 0.55 : 1));
				imagefilledrectangle($i, $x, $y, $x + $g, self::$h, $ck);
				if (!mt_rand(0, 3))
				{
					imagefilledrectangle($i, $x + intdiv($g, 2) - (int) (2 * self::$u), $y - (int) ($m * 0.05), $x + intdiv($g, 2) + (int) (2 * self::$u), $y, $ck);
				}
				if ($q > 0)
				{
					$p = max(5, (int) ($m * 0.0075 * (0.7 + $q * 0.2)));
					for ($yy = $y + 2 * $p; $yy < self::$h; $yy += (int) (2.7 * $p))
					{
						for ($xx = $x + $p; $xx < $x + $g - $p; $xx += (int) (2.2 * $p))
						{
							mt_rand(0, 9) < 3 && imagefilledrectangle($i, $xx, $yy, $xx + $p, $yy + (int) (1.4 * $p), $pen);
						}
					}
				}
				$x += $g + (int) ($m * self::sans(-0.005, 0.012));
			}
		}
	}

	/** Sekiz köşeli Selçuklu yıldızlarından örgü */
	protected static function motif(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		self::gecis($i, [self::karis($a, $b, 0.35), $a]);
		$g = min(self::$w, self::$h) / mt_rand(4, 6);
		$yildiz = function (float $x, float $y, float $r, float $o, float $d) : array
		{
			$p = [];
			for ($k = 0; $k < 16; $k++)
			{
				$f = $d + $k * M_PI / 8;
				$q = $k % 2 ? $r * $o : $r;
				array_push($p, (int) ($x + $q * cos($f)), (int) ($y + $q * sin($f)));
			}
			return $p;
		};
		for ($q = -1; $q * $g < self::$h + $g; $q++)
		{
			for ($p = -1; $p * $g < self::$w + $g; $p++)
			{
				[$x, $y] = [$p * $g + $g / 2, $q * $g + $g / 2];
				$o = 0.5 + 0.5 * sin($x / self::$w * 3 + $y / self::$h * 4);
				$r = $g * 0.541;
				foreach ([[1, self::karis($isik, $v, 0.45)], [0.9, self::karis($b, $a, 0.35 * $o)], [0.72, self::karis($v, $b, 0.55 * $o)], [0.62, self::karis($a, $b, 0.5)], [0.36, self::karis($isik, $v, $o)], [0.24, $a]] AS [$k, $ck])
				{
					imagefilledpolygon($i, $yildiz($x, $y, $r * $k, 0.765, 0), self::renk($i, $ck));
				}
				foreach ([[0.2, self::karis($isik, $v, 0.45)], [0.14, self::karis($b, $v, 0.5)]] AS [$k, $ck])
				{
					$z = $g * $k;
					imagefilledpolygon($i, [(int) ($x + $g / 2), (int) ($y + $g / 2 - $z), (int) ($x + $g / 2 + $z), (int) ($y + $g / 2), (int) ($x + $g / 2), (int) ($y + $g / 2 + $z), (int) ($x + $g / 2 - $z), (int) ($y + $g / 2)], self::renk($i, $ck));
				}
			}
		}
	}

	/** Büyük, üst üste binen yumuşak renk lekeleri */
	protected static function renkler(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		self::gecis($i, [$b, self::karis($b, $v, 0.6), $v]);
		foreach ([$isik, $v, self::karis($v, $b, 0.5), $b, self::karis($isik, $v, 0.5), $v] AS $n => $k)
		{
			self::isik($i, self::$w * self::sans(0, 1), self::$h * (0.08 + 0.17 * $n), max(self::$w, self::$h) * self::sans(0.3, 0.45), $k, 0.85);
		}
	}

	protected static function katmanlar(\GdImage $i, array $c): void
	{
		[$a, $b, $v, $isik] = $c;
		[$x, $y] = [self::$w * (mt_rand(0, 1) ? 1.02 : -0.02), self::$h * self::sans(0.05, 0.95)];
		$n = 9;
		imagefilledrectangle($i, 0, 0, self::$w, self::$h, self::renk($i, $a));
		$r = hypot(self::$w, self::$h) * 1.02;
		for ($q = 0; $q < $n; $q++)
		{
			$g = $r * (1 - $q / $n);
			for ($s = 3; $s > 0; $s--)
			{
				$z = (int) (2 * $g + $s * 26 * self::$u);
				imagefilledellipse($i, (int) $x, (int) ($y + 10 * self::$u), $z, $z, imagecolorallocatealpha($i, 0, 0, 0, 116));
			}
			imagefilledellipse($i, (int) $x, (int) $y, (int) (2 * $g), (int) (2 * $g), self::renk($i, self::ton([$a, $b, $v, $isik], $q / ($n - 1))));
		}
	}

	public const STIL = ['dag', 'gece', 'dalga', 'kum', 'neon', 'bokeh', 'gezegen', 'sehir', 'motif', 'renk', 'katman'];

	/** @return string geçici JPEG dosyası */
	public static function ciz(string $stil, int $w, int $h, int $tohum): string
	{
		$k = $w * $h > 4000000 ? 1.5 : 2;
		[self::$w, self::$h, self::$u] = [(int) ($w * $k), (int) ($h * $k), min($w, $h) * $k / 1440];
		mt_srand($tohum * 7919 + crc32($stil));
		$i = imagecreatetruecolor(self::$w, self::$h);
		$c = array_map([self::class, 'rgb'], self::PALET[$tohum % 12]);
		match ($stil)
		{
			'dag' => self::daglar($i, $c, false),
			'gece' => self::daglar($i, $c, true),
			'dalga' => self::dalga($i, $c, false),
			'kum' => self::dalga($i, $c, true),
			'neon' => self::neon($i, $c, $tohum),
			'bokeh' => self::bokeh($i, $c),
			'gezegen' => self::gezegen($i, $c),
			'sehir' => self::sehir($i, $c),
			'motif' => self::motif($i, $c),
			'renk' => self::renkler($i, $c),
			default => self::katmanlar($i, $c),
		};
		mt_srand();
		$s = imagecreatetruecolor($w, $h);
		imagecopyresampled($s, $i, 0, 0, 0, 0, $w, $h, self::$w, self::$h);
		$f = \XF\Util\File::getTempFile();
		imagejpeg($s, $f, 90);
		return $f;
	}
}
