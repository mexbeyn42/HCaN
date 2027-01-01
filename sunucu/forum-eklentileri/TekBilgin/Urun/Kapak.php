<?php

namespace TekBilgin\Urun;

/** 1200x700 kapak: Konu Botu'nun zemini ve yazıları, cihazın kendi rengi ve ölçüsüyle çizimi */
class Kapak extends \TekBilgin\Bot\Gorsel
{
	public static function ciz(array $u, string $renk, int $r): string
	{
		[$w, $h] = [2400, 1400];
		$rozet = empty($u['fiyat']) ? 'Teknik Özellikler' : 'Özellikler ve Fiyat';
		[$a, $b] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		$koyu = (bool) (intdiv($r, 4) % 2);
		$c = $koyu ? [255, 255, 255] : [17, 24, 48];
		$va = $koyu ? self::karis($a, [255, 255, 255], .5) : $a;
		$i = self::zemin($w, $h, $koyu, $a, $b, $r);
		$ad = preg_replace('~\s*\(.*$~', '', $u['model']);
		$y = self::baslik($i, $ad, (string) substr(strrchr(' ' . $ad, ' '), 1), 110, 110, 1300, 470, 138, $c, $va);
		self::yuvarlak($i, 110, $y + 30, 110 + self::en($rozet, 44, true) + 90, $y + 130, 28, self::renk($i, $b));
		self::yaz($i, $rozet, 44, 155, $y + 98, [255, 255, 255], true);
		$ust = max($y + 190, 720);
		foreach (array_slice($u['kisa'], 0, 4) AS $n => [$simge, $yazi, $ac])
		{
			[$x, $yy] = [110 + $n % 2 * 660, $ust + intdiv($n, 2) * 240];
			self::golge($i, $x, $yy, $x + 620, $yy + 200, 34, 25);
			self::yuvarlak($i, $x, $yy, $x + 620, $yy + 200, 34, self::renk($i, [255, 255, 255]));
			self::yuvarlak($i, $x + 28, $yy + 35, $x + 158, $yy + 165, 30, self::renk($i, $n % 3 ? $b : $a));
			self::ikon($i, $simge, $x + 59, $yy + 66, 68, [255, 255, 255]);
			self::yaz($i, $ac, 28, $x + 186, $yy + 82, [90, 100, 122]);
			$yazi = trim(preg_replace(['~["″]~u', '~^(?:Qualcomm|MediaTek|Samsung|Apple)\s+~i'], [' inç', ''], $yazi));
			for ($p = 40; $p > 28 && self::en($yazi, $p, true) > 415; $p -= 2)
			{
			}
			self::yaz($i, self::kisalt($yazi, $p, true, 415), $p, $x + 186, $yy + 142, [17, 24, 48], true);
		}
		$f = Foto::dosya($u);
		if ($f !== '' && ($g = @imagecreatefromwebp($f)))
		{
			self::golge($i, 1450, 110, 2320, 1210, 60, 45);
			self::yuvarlak($i, 1450, 110, 2320, 1210, 60, self::renk($i, [255, 255, 255]));
			[$gw, $gh] = [imagesx($g), imagesy($g)];
			$o = min(770 / $gw, 1000 / $gh, 3);
			[$ww, $hh] = [(int) ($gw * $o), (int) ($gh * $o)];
			imagealphablending($i, true);
			imagecopyresampled($i, $g, 1885 - intdiv($ww, 2), 660 - intdiv($hh, 2), 0, 0, $ww, $hh, $gw, $gh);
		}
		else
		{
			$u['tur'] === 'telefon' ? self::telefon($i, $u, Cizim::hex($renk)) : self::makine($i, $u, Cizim::hex($renk));
		}
		self::imza($i, $w - 60, $h - 100, $a);
		return self::kaydet($i, 1200, 700);
	}

	protected static function ton(string $h, int $f): array
	{
		return self::rgb(substr(Cizim::ton($h, $f), 1));
	}

	protected static function manzara(\GdImage $i, int $x, int $y, int $x2, int $y2, int $r): void
	{
		self::yuvarlak($i, $x, $y, $x2, $y2, $r, self::renk($i, [29, 79, 145]));
		[$g, $b] = [$x2 - $x, $y2 - $y];
		imagefilledpolygon($i, [$x, $y + (int) ($b * .62), $x + (int) ($g * .42), $y + (int) ($b * .4), $x + (int) ($g * .68), $y + (int) ($b * .56), $x2, $y + (int) ($b * .36), $x2, $y2 - $r, $x, $y2 - $r], self::renk($i, [63, 138, 214]));
		imagefilledpolygon($i, [$x, $y + (int) ($b * .74), $x + (int) ($g * .4), $y + (int) ($b * .58), $x2, $y + (int) ($b * .72), $x2, $y2 - $r, $x, $y2 - $r], self::renk($i, [15, 47, 92]));
		self::yuvarlak($i, $x, $y2 - 2 * $r - 4, $x2, $y2, $r, self::renk($i, [15, 47, 92]));
	}

	protected static function telefon(\GdImage $i, array $u, string $hex): void
	{
		$s = $u['s'];
		$oran = $s['en'] > 55 && $s['boy'] > 120 && $s['en'] < $s['boy'] * .7 ? $s['en'] / $s['boy'] : .466;
		$boy = 1080;
		$en = (int) ($boy * $oran);
		[$x, $y] = [1500, 120];
		[$k, $a] = [self::ton($hex, -38), self::ton($hex, 14)];
		self::golge($i, $x, $y, $x + $en, $y + $boy, 80, 50);
		self::yuvarlak($i, $x, $y, $x + $en, $y + $boy, 80, self::renk($i, $k));
		self::yuvarlak($i, $x + 9, $y + 9, $x + $en - 9, $y + $boy - 9, 72, self::renk($i, $a));
		$elma = $u['marka'] === 'Apple';
		$n = max(1, min(4, (int) $s['kamera']));
		$elma && self::yuvarlak($i, $x + 34, $y + 34, $x + ($n > 2 ? $en - 34 : 270), $y + 270, 64, self::renk($i, self::ton($hex, -14)));
		foreach (array_slice($elma ? [[98, 98], [98, 206], [204, 152]] : [[106, 116], [106, 240], [106, 364], [218, 178]], 0, $n) AS [$px, $py])
		{
			foreach ([[104, $k], [92, [20, 23, 27]], [44, [53, 80, 122]], [18, [140, 170, 215]]] AS [$c, $rk])
			{
				imagefilledellipse($i, $x + $px, $y + $py, $c, $c, self::renk($i, $rk));
			}
		}
		$x += 300;
		$y += 60;
		self::golge($i, $x, $y, $x + $en, $y + $boy, 80, 50);
		self::yuvarlak($i, $x, $y, $x + $en, $y + $boy, 80, self::renk($i, $k));
		self::yuvarlak($i, $x + 7, $y + 7, $x + $en - 7, $y + $boy - 7, 74, self::renk($i, [14, 16, 19]));
		self::manzara($i, $x + 22, $y + 22, $x + $en - 22, $y + $boy - 22, 60);
		$orta = $x + intdiv($en, 2);
		$elma ? self::yuvarlak($i, $orta - 70, $y + 48, $orta + 70, $y + 88, 20, self::renk($i, [10, 12, 15])) : imagefilledellipse($i, $orta, $y + 66, 30, 30, self::renk($i, [10, 12, 15]));
		self::yaz($i, date('H') . ':' . '08', 88, $orta, $y + 300, [255, 255, 255], true, 'orta');
	}

	protected static function makine(\GdImage $i, array $u, string $hex): void
	{
		[$k, $a] = [self::ton($hex, -38), self::ton($hex, 14)];
		if ($u['tur'] === 'masaustu' && empty($u['s']['aio']))
		{
			self::golge($i, 1640, 130, 2160, 1180, 40, 50);
			self::yuvarlak($i, 1640, 130, 2160, 1180, 40, self::renk($i, [27, 31, 37]));
			self::yuvarlak($i, 1680, 170, 2120, 1140, 24, self::renk($i, [42, 49, 58]));
			foreach ([[330, [54, 197, 240]], [650, [166, 107, 255]], [970, [255, 93, 143]]] AS [$y, $c])
			{
				imagefilledellipse($i, 1900, $y, 280, 280, self::renk($i, $c));
				imagefilledellipse($i, 1900, $y, 236, 236, self::renk($i, [30, 35, 42]));
				for ($q = 0; $q < 7; $q++)
				{
					$t = deg2rad($q * 360 / 7);
					imagefilledpolygon($i, [1900 + (int) (24 * cos($t)), $y + (int) (24 * sin($t)), 1900 + (int) (108 * cos($t + .25)), $y + (int) (108 * sin($t + .25)), 1900 + (int) (104 * cos($t + .7)), $y + (int) (104 * sin($t + .7))], self::renk($i, [62, 71, 83]));
				}
				imagefilledellipse($i, 1900, $y, 66, 66, self::renk($i, $c));
			}
			return;
		}
		$aio = $u['tur'] === 'masaustu';
		self::golge($i, 1490, 290, 2310, $aio ? 830 : 800, 34, 50);
		if ($aio)
		{
			imagefilledpolygon($i, [1830, 810, 1970, 810, 2000, 1000, 1800, 1000], self::renk($i, $k));
			self::yuvarlak($i, 1700, 985, 2100, 1020, 16, self::renk($i, $a));
		}
		self::yuvarlak($i, 1490, 290, 2310, 830, 30, self::renk($i, [14, 16, 19]));
		self::manzara($i, 1514, 314, 2286, 806, 12);
		if (!$aio)
		{
			imagefilledpolygon($i, [1480, 826, 2320, 826, 2390, 960, 1410, 960], self::renk($i, $a));
			imagefilledpolygon($i, [1560, 846, 2240, 846, 2272, 910, 1528, 910], self::renk($i, [27, 31, 37]));
			self::yuvarlak($i, 1408, 950, 2392, 984, 16, self::renk($i, $k));
		}
	}
}
