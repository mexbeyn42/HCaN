<?php

namespace TekBilgin\Tarih;

/** Günün kapağı: hazır zemine tarih ve günün olayı yazılır. Yazı tipi Tek Konu Botu ile ortaktır (Outfit, OFL). */
class Kapak
{
	protected static function f(): string
	{
		return dirname(__DIR__) . '/Bot/varlik/Outfit_700Bold.ttf';
	}

	protected static function en(string $t, float $p): int
	{
		$k = imagettfbbox($p, 0, self::f(), $t);
		return $k[2] - $k[0];
	}

	protected static function kontur(\GdImage $i, float $p, int $x, int $y, string $t, int $renk, int $r): void
	{
		for ($n = 0; $n < 40; $n++)
		{
			imagettftext($i, $p, 0, (int) round($x + $r * cos($n * M_PI / 20)), (int) round($y + $r * sin($n * M_PI / 20)), $renk, self::f(), $t);
		}
	}

	/** @return string geçici webp dosyası (1200x675) */
	public static function ciz(string $gun, string $yil, string $olay): string
	{
		$i = imagecreatefromwebp(__DIR__ . '/varlik/kapak.webp');
		$lacivert = imagecolorallocate($i, 12, 35, 72);
		$ak = imagecolorallocate($i, 255, 255, 255);
		$turuncu = imagecolorallocate($i, 243, 138, 16);
		$sari = imagecolorallocate($i, 255, 210, 74);

		// Tarih: ortası panelin yazı alanına göre
		$p = 190;
		while (self::en($gun, $p) > 1340 && $p > 90)
		{
			$p -= 6;
		}
		$x = (int) (1585 - self::en($gun, $p) / 2);
		$y = (int) (745 + $p * 0.5);
		self::kontur($i, $p, $x + 4, $y + 10, $gun, $lacivert, 20);
		self::kontur($i, $p, $x, $y, $gun, $lacivert, 18);
		self::kontur($i, $p, $x, $y, $gun, $ak, 10);
		imagettftext($i, $p, 0, $x, $y, $turuncu, self::f(), $gun);

		// Alt bant: yıl ve olay, en çok iki satır
		$yp = 66;
		imagettftext($i, $yp, 0, 520, 1161, $sari, self::f(), $yil);
		$bas = 520 + self::en($yil, $yp) + 48;
		imagefilledrectangle($i, $bas - 26, 1062, $bas - 21, 1194, $sari);
		$bas += 10;
		for ($p = 58; $p > 30; $p -= 3)
		{
			$l = [''];
			foreach (preg_split('~\s+~u', trim($olay)) AS $s)
			{
				$d = ltrim(end($l) . ' ' . $s);
				if (end($l) !== '' && self::en($d, $p) > 2270 - $bas)
				{
					$l[] = $s;
				}
				else
				{
					$l[count($l) - 1] = $d;
				}
			}
			if (count($l) === 1 || (count($l) === 2 && $p <= 46))
			{
				break;
			}
		}
		$l = array_slice($l, 0, 2);
		foreach ($l AS $n => $s)
		{
			imagettftext($i, $p, 0, $bas, (int) (1128 + $p * 0.5 + ($n - (count($l) - 1) / 2) * $p * 1.5), $ak, self::f(), $s);
		}
		$k = imagecreatetruecolor(1200, 675);
		imagecopyresampled($k, $i, 0, 0, 0, 0, 1200, 675, imagesx($i), imagesy($i));
		$f = \XF\Util\File::getTempFile();
		imagewebp($k, $f, 88);
		return $f;
	}
}
