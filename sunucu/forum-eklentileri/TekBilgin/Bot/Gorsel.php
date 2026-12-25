<?php

namespace TekBilgin\Bot;

/** Kapak ve özet kartlarını sunucuda çizer; dışarıdan resim alınmaz. */
class Gorsel
{
	protected const RENK = [['0b3a6e', '16a0b8'], ['3b1d72', 'b0439c'], ['0d4b3f', '35b27a'], ['7a1f2b', 'e4793a'], ['1c2540', '4c74d9'], ['4a2a0c', 'd99a2b'], ['12343b', '5a8f7b']];

	protected static function tuval(int $r, int $w, int $h): \GdImage
	{
		[$a, $b] = array_map(fn($x) => array_map('hexdec', str_split($x, 2)), self::RENK[$r % count(self::RENK)]);
		// Küçük geçiş resmi büyütülür: nokta nokta boyamaktan çok daha hızlı
		$k = imagecreatetruecolor(48, 27);
		for ($x = 0; $x < 48; $x++)
		{
			for ($y = 0; $y < 27; $y++)
			{
				$t = ($x / 47 * 0.65 + $y / 26 * 0.35);
				imagesetpixel($k, $x, $y, imagecolorallocate($k, (int) ($a[0] + ($b[0] - $a[0]) * $t), (int) ($a[1] + ($b[1] - $a[1]) * $t), (int) ($a[2] + ($b[2] - $a[2]) * $t)));
			}
		}
		$i = imagecreatetruecolor($w, $h);
		imagecopyresampled($i, $k, 0, 0, 0, 0, $w, $h, 48, 27);
		imagealphablending($i, true);
		return $i;
	}

	protected static function f(bool $kalin): string
	{
		return __DIR__ . '/varlik/Outfit_' . ($kalin ? '700Bold' : '500Medium') . '.ttf';
	}

	protected static function sar(string $t, string $f, float $p, int $en): array
	{
		$l = [''];
		foreach (preg_split('~\s+~u', trim($t)) AS $s)
		{
			$d = ltrim(end($l) . ' ' . $s);
			$k = imagettfbbox($p, 0, $f, $d);
			if ($k[2] - $k[0] > $en && end($l) !== '')
			{
				$l[] = $s;
			}
			else
			{
				$l[count($l) - 1] = $d;
			}
		}
		return $l;
	}

	protected static function yuvarlak(\GdImage $i, int $x, int $y, int $x2, int $y2, int $r, int $c): void
	{
		// Satır satır: saydam renkte üst üste binen yer kalmaz
		imagefilledrectangle($i, $x, $y + $r, $x2, $y2 - $r, $c);
		for ($n = 0; $n < $r; $n++)
		{
			$g = (int) round($r - sqrt($r * $r - ($r - $n) * ($r - $n)));
			imagefilledrectangle($i, $x + $g, $y + $n, $x2 - $g, $y + $n, $c);
			imagefilledrectangle($i, $x + $g, $y2 - $n, $x2 - $g, $y2 - $n, $c);
		}
	}

	protected static function simge(\GdImage $i, string $ad, int $x, int $y, int $b): void
	{
		$f = __DIR__ . '/varlik/simge/' . preg_replace('~[^a-z0-9-]~', '', $ad) . '.png';
		$s = imagecreatefrompng(is_file($f) ? $f : __DIR__ . '/varlik/simge/smartphone.png');
		imagecopyresampled($i, $s, $x, $y, 0, 0, $b, $b, imagesx($s), imagesy($s));
	}

	protected static function kaydet(\GdImage $i, int $w, int $h): string
	{
		$k = imagecreatetruecolor($w, $h);
		imagecopyresampled($k, $i, 0, 0, 0, 0, $w, $h, imagesx($i), imagesy($i));
		$f = \XF\Util\File::getTempFile();
		imagewebp($k, $f, 86);
		return $f;
	}

	/** 1200x675 kapak: solda başlık, sağda cihaz ve simge */
	public static function kapak(string $yazi, string $ust, string $simge, int $r): string
	{
		$i = self::tuval($r, 2400, 1350);
		$ak = imagecolorallocate($i, 255, 255, 255);
		$sis = fn($s) => imagecolorallocatealpha($i, 255, 255, 255, $s);
		$koyu = imagecolorallocatealpha($i, 8, 14, 26, 50);
		imagefilledellipse($i, 2150, 180, 1100, 1100, $sis(119));
		imagefilledellipse($i, 150, 1300, 900, 900, $sis(120));
		if ($r % 2)
		{
			self::yuvarlak($i, 1610, 170, 2130, 1180, 80, $koyu);
			self::yuvarlak($i, 1640, 200, 2100, 1150, 56, $sis(108));
			self::yuvarlak($i, 1795, 228, 1945, 252, 12, $koyu);
			self::simge($i, $simge, 1720, 490, 300);
			self::yuvarlak($i, 1730, 900, 2010, 924, 12, $sis(60));
			self::yuvarlak($i, 1780, 960, 1960, 984, 12, $sis(85));
		}
		else
		{
			imagefilledellipse($i, 1880, 675, 820, 820, $sis(112));
			imagefilledellipse($i, 1880, 675, 620, 620, $koyu);
			self::simge($i, $simge, 1705, 500, 350);
		}
		$p = 100;
		do
		{
			$l = self::sar($yazi, self::f(true), $p, 1330);
			$p -= 6;
		}
		while ((count($l) > 4 || max(array_map(fn($s) => imagettfbbox($p + 6, 0, self::f(true), $s)[2], $l)) > 1360) && $p > 46);
		$p += 6;
		$ara = (int) ($p * 1.55);
		$y = (int) (675 - count($l) * $ara / 2 + $p);
		if ($ust !== '')
		{
			$k = imagettfbbox(38, 0, self::f(true), $ust);
			self::yuvarlak($i, 140, $y - $p - 150, 140 + $k[2] + 72, $y - $p - 62, 44, $sis(98));
			imagettftext($i, 38, 0, 176, $y - $p - 88, $ak, self::f(true), $ust);
		}
		foreach ($l AS $n => $s)
		{
			imagettftext($i, $p, 0, 140, $y + $n * $ara, $ak, self::f(true), $s);
		}
		self::yuvarlak($i, 142, $y + (count($l) - 1) * $ara + 66, 402, $y + (count($l) - 1) * $ara + 80, 7, $sis(35));
		return self::kaydet($i, 1200, 675);
	}

	/** Numaralı özet kartı; yüksekliği madde sayısına göre uzar */
	public static function kart(string $baslik, array $m, string $simge, int $r): string
	{
		$m = array_slice(array_values($m), 0, 6);
		$satir = array_map(fn($x) => self::sar($x, self::f(false), 46, 1900), $m);
		$boy = array_map(fn($s) => 88 + count($s) * 70, $satir);
		$bl = self::sar($baslik, self::f(true), 66, 1800);
		$ust = 170 + count($bl) * 96;
		$h = $ust + array_sum($boy) + count($m) * 26 + 90;
		$i = self::tuval($r, 2400, $h);
		$ak = imagecolorallocate($i, 255, 255, 255);
		$zemin = imagecolorallocatealpha($i, 8, 14, 26, 62);
		$no = imagecolorallocatealpha($i, 255, 255, 255, 96);
		self::simge($i, $simge, 130, 105, 150);
		foreach ($bl AS $n => $s)
		{
			imagettftext($i, 66, 0, 330, 210 + $n * 96, $ak, self::f(true), $s);
		}
		$y = $ust + 20;
		foreach ($satir AS $n => $s)
		{
			self::yuvarlak($i, 120, $y, 2280, $y + $boy[$n], 34, $zemin);
			$o = (int) ($y + $boy[$n] / 2);
			imagefilledellipse($i, 215, $o, 96, 96, $no);
			$k = imagettfbbox(42, 0, self::f(true), (string) ($n + 1));
			imagettftext($i, 42, 0, (int) (215 - ($k[2] + $k[0]) / 2), $o + 21, $ak, self::f(true), (string) ($n + 1));
			foreach ($s AS $q => $t)
			{
				imagettftext($i, 46, 0, 310, (int) ($o - (count($s) - 1) * 35 + $q * 70 + 21), $ak, self::f(false), $t);
			}
			$y += $boy[$n] + 26;
		}
		return self::kaydet($i, 1200, (int) ($h / 2));
	}

	/** Gemini'den gelen resmi aynı boya getirir */
	public static function uydur(string $veri): ?string
	{
		$s = @imagecreatefromstring($veri);
		if (!$s)
		{
			return null;
		}
		$w = min(1200, imagesx($s));
		return self::kaydet($s, $w, (int) round(imagesy($s) * $w / imagesx($s)));
	}
}
