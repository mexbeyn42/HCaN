<?php

namespace TekBilgin\Bot;

/** Kapak ve özet kartlarını sunucuda çizer; dışarıdan resim alınmaz. */
class Gorsel
{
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

	protected static function kaydet(\GdImage $i, int $w, int $h): string
	{
		$k = imagecreatetruecolor($w, $h);
		imagecopyresampled($k, $i, 0, 0, 0, 0, $w, $h, imagesx($i), imagesy($i));
		$f = \XF\Util\File::getTempFile();
		imagewebp($k, $f, 86);
		return $f;
	}

	// ---- yeni çizim: ölçüler 1200 genişliğe göredir, iki katı çizilip küçültülür ----

	/** Vurgu renkleri: ana, ikinci */
	protected const VURGU = [['2563eb', '16a34a'], ['7c3aed', 'ea580c'], ['047857', 'd97706'], ['be123c', '1d4ed8'], ['0e7490', '7c3aed'], ['c2410c', '0f766e'], ['4338ca', 'db2777'], ['15803d', '0369a1']];

	protected static function rgb(string $h): array
	{
		return array_map('hexdec', str_split($h, 2));
	}

	protected static function karis(array $a, array $b, float $t): array
	{
		return array_map(fn($x, $y) => (int) round($x + ($y - $x) * $t), $a, $b);
	}

	protected static function renk(\GdImage $i, array $c, int $saydam = 0): int
	{
		return imagecolorallocatealpha($i, $c[0], $c[1], $c[2], $saydam);
	}

	protected static function katman(int $w, int $h): \GdImage
	{
		$i = imagecreatetruecolor($w, $h);
		imagealphablending($i, false);
		imagefill($i, 0, 0, imagecolorallocatealpha($i, 0, 0, 0, 127));
		imagealphablending($i, true);
		imagesavealpha($i, true);
		return $i;
	}

	/** Beyaz simge istenen renge boyanır */
	protected static function ikon(\GdImage $i, string $ad, int $x, int $y, int $b, array $c): void
	{
		$f = __DIR__ . '/varlik/simge/' . preg_replace('~[^a-z0-9-]~', '', $ad) . '.png';
		$s = imagecreatefrompng(is_file($f) ? $f : __DIR__ . '/varlik/simge/smartphone.png');
		if (!imageistruecolor($s))
		{
			imagepalettetotruecolor($s);
		}
		imagealphablending($s, false);
		imagesavealpha($s, true);
		imagefilter($s, IMG_FILTER_COLORIZE, $c[0] - 255, $c[1] - 255, $c[2] - 255);
		imagecopyresampled($i, $s, $x, $y, 0, 0, $b, $b, imagesx($s), imagesy($s));
	}

	protected static function en(string $t, float $p, bool $kalin): int
	{
		$k = imagettfbbox($p, 0, self::f($kalin), $t);
		return $k[2] - $k[0];
	}

	protected static function yaz(\GdImage $i, string $t, float $p, int $x, int $y, array $c, bool $kalin = false, string $hiza = 'sol'): void
	{
		$x -= $hiza === 'orta' ? intdiv(self::en($t, $p, $kalin), 2) : 0;
		imagettftext($i, $p, 0, $x, $y, self::renk($i, $c), self::f($kalin), $t);
	}

	protected static function kisalt(string $t, float $p, bool $kalin, int $en): string
	{
		if (self::en($t, $p, $kalin) <= $en)
		{
			return $t;
		}
		while (mb_strlen($t) > 2 && self::en($t . '…', $p, $kalin) > $en)
		{
			$t = rtrim(mb_substr($t, 0, -1));
		}
		return $t . '…';
	}

	protected static function golge(\GdImage $i, int $x, int $y, int $x2, int $y2, int $r, int $yay = 40): void
	{
		for ($n = $yay; $n > 0; $n -= 5)
		{
			self::yuvarlak($i, $x - $n, $y - $n + 18, $x2 + $n, $y2 + $n + 18, $r + $n, imagecolorallocatealpha($i, 10, 16, 32, 123));
		}
	}

	/** Zemin: açık ya da koyu geçiş, köşelerde renkli kavisler ya da noktalar */
	protected static function zemin(int $w, int $h, bool $koyu, array $a, array $b, int $r): \GdImage
	{
		$u = $koyu ? self::karis([9, 14, 28], $a, 0.10) : self::karis([255, 255, 255], $a, 0.03);
		$v = $koyu ? self::karis([9, 14, 28], $a, 0.42) : self::karis([255, 255, 255], $a, 0.20);
		$k = imagecreatetruecolor(48, 27);
		for ($x = 0; $x < 48; $x++)
		{
			for ($y = 0; $y < 27; $y++)
			{
				imagesetpixel($k, $x, $y, self::renk($k, self::karis($u, $v, $r % 2 ? $x / 47 * 0.4 + $y / 26 * 0.6 : $x / 47 * 0.75 + (26 - $y) / 26 * 0.25)));
			}
		}
		$i = imagecreatetruecolor($w, $h);
		imagecopyresampled($i, $k, 0, 0, 0, 0, $w, $h, 48, 27);
		imagealphablending($i, true);
		switch ($r % 4)
		{
			case 0: // iki köşede renkli kavis
				imagefilledellipse($i, 0, 0, 420, 210, self::renk($i, $b, 30));
				imagefilledellipse($i, -30, -30, 380, 170, self::renk($i, $u));
				imagefilledellipse($i, $w, $h, 1300, 560, self::renk($i, $a, 25));
				imagefilledellipse($i, $w + 60, $h + 60, 1240, 500, self::renk($i, $b, 15));
				break;
			case 1: // noktalar ve ışık
				imagefilledellipse($i, (int) ($w * 0.8), (int) ($h * 0.4), 1500, 1500, self::renk($i, $a, 116));
				imagefilledellipse($i, (int) ($w * 0.8), (int) ($h * 0.4), 1000, 1000, self::renk($i, $a, 114));
				for ($x = 0; $x < 7; $x++)
				{
					for ($y = 0; $y < 5; $y++)
					{
						imagefilledellipse($i, 60 + $x * 44, 60 + $y * 44, 9, 9, self::renk($i, $b, 70));
						imagefilledellipse($i, $w - 60 - $x * 44, $h - 60 - $y * 44, 9, 9, self::renk($i, $a, 60));
					}
				}
				break;
			case 2: // çapraz şerit
				imagefilledpolygon($i, [(int) ($w * 0.62), 0, $w, 0, $w, $h, (int) ($w * 0.44), $h], self::renk($i, $a, 98));
				imagefilledpolygon($i, [(int) ($w * 0.72), 0, $w, 0, $w, $h, (int) ($w * 0.54), $h], self::renk($i, $b, 98));
				break;
			default: // halkalar
				foreach ([1700, 1340, 980] AS $n => $d)
				{
					imagefilledellipse($i, (int) ($w * 0.2), $h, $d, $d, self::renk($i, $n % 2 ? $b : $a, 116));
				}
				imagefilledellipse($i, $w, 0, 620, 620, self::renk($i, $b, 108));
		}
		return $i;
	}

	/** Telefon ya da bilgisayar ekranının içi. Yalnız adı bilinen satır yazılır, ötekiler gri çubuktur; uydurma menü çizilmez. */
	protected static function ekran(int $w, int $h, array $e, bool $koyu, array $a, array $b, int $r): \GdImage
	{
		$i = self::katman($w, $h);
		$z = $koyu ? [17, 22, 34] : [248, 250, 253];
		$kart = $koyu ? [30, 37, 53] : [255, 255, 255];
		$cizgi = $koyu ? [58, 68, 90] : [213, 220, 231];
		$y = $koyu ? [240, 244, 252] : [22, 30, 46];
		imagefilledrectangle($i, 0, 0, $w, $h, self::renk($i, $z));
		$o = min(1, $w / 460);
		$k = (int) (26 * $o);
		$p = 25 * $o;
		$hedef = (string) ($e['hedef'] ?? '');
		$tur = (string) ($e['tur'] ?? 'menu');
		$bas = !empty($e['pencere']) ? 0 : (int) (50 * $o);
		if ($bas)
		{
			self::yaz($i, sprintf('%02d:%02d', 9 + $r % 11, 10 + $r % 47), 15 * $o, $k + 6, (int) (36 * $o), $y, true);
			self::ikon($i, 'wifi', $w - $k - (int) (68 * $o), (int) (16 * $o), (int) (24 * $o), $y);
			self::yuvarlak($i, $w - $k - (int) (36 * $o), (int) (18 * $o), $w - $k, (int) (36 * $o), 5, self::renk($i, $y, 20));
		}
		if ($tur === 'komut')
		{
			imagefilledrectangle($i, 0, $bas, $w, $h, self::renk($i, [13, 17, 23]));
			$yy = $bas + (int) (60 * $o);
			foreach (array_slice(self::sar('$ ' . $hedef, self::f(false), $p, $w - 2 * $k), 0, 6) AS $s)
			{
				self::yaz($i, self::kisalt($s, $p, false, $w - 2 * $k), $p, $k, $yy, [126, 231, 135]);
				$yy += (int) (40 * $o);
			}
			for ($n = 0; $n < 6 && $yy < $h - 60; $n++)
			{
				self::yuvarlak($i, $k, $yy, $k + (int) (($w - 2 * $k) * (0.35 + (($r >> $n) % 5) * 0.13)), $yy + (int) (14 * $o), 6, self::renk($i, [72, 84, 104]));
				$yy += (int) (38 * $o);
			}
			return $i;
		}
		if ($tur === 'tus')
		{
			// Yan tuşlar anlatim() içinde telefonun kenarına çizilir; ekranda yalnız simge ve tuşun adı durur
			$c = (int) (200 * $o);
			$cy = (int) ($h * 0.36);
			imagefilledellipse($i, intdiv($w, 2), $cy, $c + 44, $c + 44, self::renk($i, $a, 95));
			imagefilledellipse($i, intdiv($w, 2), $cy, $c, $c, self::renk($i, $a));
			self::ikon($i, !empty($e['simge']) ? $e['simge'] : 'smartphone', intdiv($w, 2) - (int) (50 * $o), $cy - (int) (50 * $o), (int) (100 * $o), [255, 255, 255]);
			foreach (array_slice(self::sar($hedef, self::f(true), $p * 1.3, $w - 2 * $k), 0, 3) AS $q => $s)
			{
				self::yaz($i, $s, $p * 1.3, intdiv($w, 2), (int) ($h * 0.58 + $q * 50 * $o), $y, true, 'orta');
			}
			return $i;
		}
		// Üst çubuk: geri oku ve ekranın adı
		$yy = $bas + (int) (52 * $o);
		imagesetthickness($i, max(3, (int) (4 * $o)));
		$cy = $yy - (int) (9 * $o);
		$ok = self::renk($i, $y);
		imageline($i, $k, $cy, $k + (int) (26 * $o), $cy, $ok);
		imageline($i, $k, $cy, $k + (int) (11 * $o), $cy - (int) (11 * $o), $ok);
		imageline($i, $k, $cy, $k + (int) (11 * $o), $cy + (int) (11 * $o), $ok);
		self::yaz($i, self::kisalt((string) ($e['ekran'] ?? ''), $p * 1.15, true, $w - 2 * $k - (int) (46 * $o)), $p * 1.15, $k + (int) (44 * $o), $yy, $y, true);
		$yy += (int) (34 * $o);
		if ($tur === 'yazi')
		{
			self::yuvarlak($i, $k, $yy, $w - $k, $yy + (int) (74 * $o), (int) (36 * $o), self::renk($i, $a));
			self::yuvarlak($i, $k + 4, $yy + 4, $w - $k - 4, $yy + (int) (74 * $o) - 4, (int) (34 * $o), self::renk($i, $kart));
			self::yaz($i, self::kisalt($hedef, $p, true, $w - 2 * $k - (int) (90 * $o)), $p, $k + (int) (26 * $o), $yy + (int) (46 * $o), $y, true);
			self::ikon($i, 'globe', $w - $k - (int) (58 * $o), $yy + (int) (20 * $o), (int) (34 * $o), $a);
			$yy += (int) (110 * $o);
			$kl = (int) ($h - 4 * 62 * $o - 20);
			for (; $yy < $kl - 60 * $o; $yy += (int) (62 * $o))
			{
				imagefilledellipse($i, $k + (int) (18 * $o), $yy + (int) (14 * $o), (int) (30 * $o), (int) (30 * $o), self::renk($i, $cizgi));
				self::yuvarlak($i, $k + (int) (48 * $o), $yy + (int) (6 * $o), $k + (int) (48 * $o + ($w - 2 * $k - 60 * $o) * (0.5 + ($yy % 4) * 0.12)), $yy + (int) (22 * $o), 7, self::renk($i, $cizgi));
			}
			imagefilledrectangle($i, 0, $kl, $w, $h, self::renk($i, self::karis($z, $cizgi, 0.6)));
			foreach ([10, 9, 7] AS $n => $ad)
			{
				$g = ($w - 20) / 10;
				$sol = ($w - $ad * $g) / 2;
				for ($x = 0; $x < $ad; $x++)
				{
					self::yuvarlak($i, (int) ($sol + $x * $g + 3), (int) ($kl + 14 + $n * 60 * $o), (int) ($sol + ($x + 1) * $g - 3), (int) ($kl + 14 + $n * 60 * $o + 48 * $o), 6, self::renk($i, $kart));
				}
			}
			self::yuvarlak($i, (int) ($w * 0.25), (int) ($kl + 14 + 180 * $o), (int) ($w * 0.75), (int) ($kl + 14 + 224 * $o), 8, self::renk($i, $kart));
			return $i;
		}
		$sat = (int) (92 * $o);
		$say = max(2, (int) (($h - $yy - 16) / $sat));
		$sec = $tur === 'dugme' ? -1 : min($say - 1, 1 + $r % max(1, min(4, $say - 1)));
		$simge = ['settings', 'bell', 'lock', 'battery-charging', 'image', 'user-round', 'layers', 'shield-check', 'globe', 'palette'];
		for ($n = 0; $n < $say; $n++)
		{
			$t = $yy + $n * $sat;
			$s = $n === $sec;
			if ($s)
			{
				self::yuvarlak($i, $k - 12, $t, $w - $k + 12, $t + $sat - 10, 18, self::renk($i, $b));
				self::yuvarlak($i, $k - 7, $t + 5, $w - $k + 7, $t + $sat - 15, 14, self::renk($i, self::karis($kart, $a, $koyu ? 0.25 : 0.08)));
			}
			else
			{
				self::yuvarlak($i, $k - 12, $t, $w - $k + 12, $t + $sat - 10, 16, self::renk($i, $kart));
			}
			$c = (int) (44 * $o);
			$m = $t + (int) (($sat - 10) / 2);
			imagefilledellipse($i, $k + (int) (24 * $o), $m, $c, $c, self::renk($i, $s ? $a : self::karis($cizgi, $n % 2 ? $a : $b, 0.35)));
			self::ikon($i, $s && !empty($e['simge']) ? $e['simge'] : $simge[($n + $r) % 10], $k + (int) (12 * $o), $m - (int) (12 * $o), (int) (24 * $o), [255, 255, 255]);
			$x = $k + (int) (62 * $o);
			$sag = $tur === 'anahtar' ? (int) (76 * $o) : (int) (24 * $o);
			if ($s)
			{
				$g = $w - $k - $x - $sag;
				$pp = $p;
				while (count($l = self::sar($hedef, self::f(true), $pp, $g)) > 2 && $pp > 11)
				{
					$pp -= 1;
				}
				$l = array_slice($l, 0, 2);
				foreach ($l AS $q => $d)
				{
					self::yaz($i, self::kisalt($d, $pp, true, $g), $pp, $x, (int) ($m + $pp / 2 + ($q - (count($l) - 1) / 2) * $pp * 1.5), $y, true);
				}
			}
			else
			{
				self::yuvarlak($i, $x, $m - (int) (16 * $o), $x + (int) (($w - $x - $k - $sag) * (0.45 + (($r + $n * 3) % 5) * 0.1)), $m - (int) (3 * $o), 6, self::renk($i, $cizgi));
				self::yuvarlak($i, $x, $m + (int) (6 * $o), $x + (int) (($w - $x - $k - $sag) * (0.3 + (($r + $n * 7) % 4) * 0.1)), $m + (int) (15 * $o), 4, self::renk($i, $cizgi, 50));
			}
			if ($tur === 'anahtar')
			{
				$q = (int) (60 * $o);
				self::yuvarlak($i, $w - $k - $q, $m - (int) (16 * $o), $w - $k, $m + (int) (16 * $o), (int) (16 * $o), self::renk($i, $s ? $a : $cizgi));
				imagefilledellipse($i, $s ? $w - $k - (int) (17 * $o) : $w - $k - $q + (int) (17 * $o), $m, (int) (25 * $o), (int) (25 * $o), self::renk($i, [255, 255, 255]));
			}
			else
			{
				imageline($i, $w - $k - (int) (12 * $o), $m - (int) (9 * $o), $w - $k - (int) (3 * $o), $m, self::renk($i, $s ? $a : $cizgi));
				imageline($i, $w - $k - (int) (3 * $o), $m, $w - $k - (int) (12 * $o), $m + (int) (9 * $o), self::renk($i, $s ? $a : $cizgi));
			}
			if ($s)
			{
				self::imlec($i, $w - $k - (int) (70 * $o), $m + (int) (18 * $o), (int) (44 * $o));
			}
		}
		if ($tur === 'dugme')
		{
			imagefilledrectangle($i, 0, $bas, $w, $h, imagecolorallocatealpha($i, 0, 0, 0, 62));
			$t = (int) ($h * 0.36);
			$d = (int) (250 * $o);
			self::yuvarlak($i, $k, $t, $w - $k, $t + $d, 26, self::renk($i, $kart));
			self::ikon($i, !empty($e['simge']) ? $e['simge'] : 'circle-check-big', $k + (int) (26 * $o), $t + (int) (26 * $o), (int) (48 * $o), $a);
			self::yuvarlak($i, $k + (int) (92 * $o), $t + (int) (34 * $o), $w - $k - (int) (50 * $o), $t + (int) (50 * $o), 7, self::renk($i, $cizgi));
			self::yuvarlak($i, $k + (int) (92 * $o), $t + (int) (62 * $o), $w - $k - (int) (110 * $o), $t + (int) (74 * $o), 6, self::renk($i, $cizgi, 40));
			self::yuvarlak($i, $k + (int) (26 * $o), $t + (int) (106 * $o), $w - $k - (int) (26 * $o), $t + (int) (118 * $o), 6, self::renk($i, $cizgi, 40));
			$dy = $t + $d - (int) (92 * $o);
			self::yuvarlak($i, $k + (int) (26 * $o), $dy, $w - $k - (int) (26 * $o), $dy + (int) (66 * $o), (int) (30 * $o), self::renk($i, $a));
			$pp = $p;
			while (self::en($hedef, $pp, true) > $w - 2 * $k - 80 * $o && $pp > 11)
			{
				$pp -= 1;
			}
			self::yaz($i, self::kisalt($hedef, $pp, true, (int) ($w - 2 * $k - 80 * $o)), $pp, intdiv($w, 2), $dy + (int) (33 * $o + $pp / 2), [255, 255, 255], true, 'orta');
			self::imlec($i, (int) ($w * 0.72), $dy + (int) (46 * $o), (int) (46 * $o));
		}
		return $i;
	}

	protected static function imlec(\GdImage $i, int $x, int $y, int $b): void
	{
		$n = fn(float $u, float $v, int $k) => [$x + (int) ($u * $b) + $k, $y + (int) ($v * $b) + $k];
		$sek = [[0, 0], [0, 0.95], [0.24, 0.74], [0.4, 1.08], [0.56, 1.0], [0.41, 0.68], [0.72, 0.66]];
		imagefilledpolygon($i, array_merge(...array_map(fn($s) => $n($s[0], $s[1], 3), $sek)), self::renk($i, [10, 16, 32], 50));
		imagefilledpolygon($i, array_merge(...array_map(fn($s) => $n($s[0], $s[1], 0), $sek)), self::renk($i, [255, 255, 255]));
		imagesetthickness($i, 3);
		imagepolygon($i, array_merge(...array_map(fn($s) => $n($s[0], $s[1], 0), $sek)), self::renk($i, [20, 26, 40]));
	}

	/** Kapaktaki ana ekran: büyük simge, arama çubuğu, uygulama kutuları */
	protected static function anaEkran(int $w, int $h, string $simge, bool $koyu, array $a, array $b, int $r): \GdImage
	{
		$i = self::katman($w, $h);
		for ($y = 0; $y < $h; $y += 4)
		{
			imagefilledrectangle($i, 0, $y, $w, $y + 4, self::renk($i, self::karis(self::karis([8, 12, 26], $a, 0.55), self::karis([8, 12, 26], $b, 0.75), $y / $h)));
		}
		$ak = [255, 255, 255];
		imagefilledellipse($i, (int) ($w * 0.9), (int) ($h * 0.3), $w, $w, self::renk($i, $ak, 118));
		if ($w > $h)
		{
			// Bilgisayar: solda büyük simge, sağda pencere, altta görev çubuğu
			self::yuvarlak($i, 470, 90, $w - 70, $h - 150, 24, self::renk($i, $ak, 8));
			self::yuvarlak($i, 470, 90, $w - 70, 150, 24, self::renk($i, $a));
			foreach ([0, 1, 2] AS $n)
			{
				imagefilledellipse($i, $w - 110 - $n * 40, 120, 20, 20, self::renk($i, $ak, 30));
			}
			for ($n = 0; $n < 4; $n++)
			{
				$t = 190 + $n * 86;
				self::yuvarlak($i, 505, $t, 565, $t + 60, 16, self::renk($i, $n % 2 ? $b : $a));
				self::ikon($i, ['settings', 'folder', 'shield-check', 'download'][($n + $r) % 4], 519, $t + 14, 32, $ak);
				self::yuvarlak($i, 590, $t + 10, 590 + 180 + (($r + $n * 3) % 4) * 45, $t + 26, 7, self::renk($i, [176, 186, 204]));
				self::yuvarlak($i, 590, $t + 38, 590 + 120 + (($r + $n) % 4) * 40, $t + 50, 5, self::renk($i, [214, 221, 232]));
			}
			imagefilledellipse($i, 245, 300, 330, 330, self::renk($i, $ak, 104));
			imagefilledellipse($i, 245, 300, 280, 280, self::renk($i, $ak));
			self::ikon($i, $simge, 165, 220, 160, $a);
			imagefilledrectangle($i, 0, $h - 76, $w, $h, self::renk($i, [10, 14, 26], 40));
			foreach (['3b82f6', 'f59e0b', '22c55e', 'ec4899', '8b5cf6'] AS $n => $x)
			{
				self::yuvarlak($i, intdiv($w, 2) - 160 + $n * 66, $h - 62, intdiv($w, 2) - 112 + $n * 66, $h - 14, 12, self::renk($i, self::rgb($x)));
			}
			self::yaz($i, '10:24', 18, $w - 100, $h - 30, $ak, true);
			return $i;
		}
		$o = $w / 460;
		self::yaz($i, '10:24', 16 * $o, (int) (32 * $o), (int) (40 * $o), $ak, true);
		self::ikon($i, 'wifi', $w - (int) (92 * $o), (int) (18 * $o), (int) (26 * $o), $ak);
		self::yuvarlak($i, $w - (int) (58 * $o), (int) (22 * $o), $w - (int) (24 * $o), (int) (40 * $o), 5, self::renk($i, $ak, 20));
		$c = (int) (210 * $o);
		$cy = (int) ($h * 0.27);
		imagefilledellipse($i, intdiv($w, 2), $cy, $c + 40, $c + 40, self::renk($i, $ak, 104));
		imagefilledellipse($i, intdiv($w, 2), $cy, $c, $c, self::renk($i, $ak));
		self::ikon($i, $simge, intdiv($w, 2) - (int) ($c * 0.29), $cy - (int) ($c * 0.29), (int) ($c * 0.58), $a);
		$y = (int) ($h * 0.46);
		self::yuvarlak($i, (int) (34 * $o), $y, $w - (int) (34 * $o), $y + (int) (62 * $o), (int) (30 * $o), self::renk($i, $ak, 14));
		imagefilledellipse($i, (int) (68 * $o), $y + (int) (31 * $o), (int) (28 * $o), (int) (28 * $o), self::renk($i, $b));
		self::yuvarlak($i, (int) (96 * $o), $y + (int) (24 * $o), (int) ($w * 0.62), $y + (int) (38 * $o), 6, self::renk($i, [176, 186, 204]));
		$l = ['camera', 'message-square', 'music', 'globe', 'image', 'bell', 'settings', 'map-pin', 'video', 'gamepad-2', 'folder', 'download', 'headphones', 'user-round', 'shield-check'];
		$rk = ['ef4444', 'f59e0b', '22c55e', '3b82f6', '8b5cf6', 'ec4899', '14b8a6', '64748b'];
		$g = ($w - 68 * $o) / 4;
		for ($n = 0; $n < 12; $n++)
		{
			$x = (int) (34 * $o + ($n % 4) * $g + $g * 0.14);
			$t = (int) ($h * 0.57 + intdiv($n, 4) * $g * 1.02);
			$q = (int) ($g * 0.72);
			if ($t + $q > $h - 16)
			{
				break;
			}
			self::yuvarlak($i, $x, $t, $x + $q, $t + $q, (int) ($q * 0.28), self::renk($i, self::rgb($rk[($n * 3 + $r) % 8])));
			self::ikon($i, $l[($n * 4 + $r) % 15], $x + (int) ($q * 0.24), $t + (int) ($q * 0.24), (int) ($q * 0.52), $ak);
		}
		return $i;
	}

	/** Ekranı telefon ya da dizüstü çerçevesine koyar */
	protected static function cihaz(\GdImage $e, bool $pc): \GdImage
	{
		$w = imagesx($e);
		$h = imagesy($e);
		$k = $pc ? 18 : 16;
		$alt = $pc ? 46 : $k;
		$i = self::katman($w + 2 * $k + ($pc ? 120 : 0), $h + $k + $alt);
		$x = $pc ? 60 : 0;
		$r = $pc ? 24 : 58;
		self::yuvarlak($i, $x, 0, $x + $w + 2 * $k - 1, $h + 2 * $k - 1, $r, self::renk($i, [110, 118, 134]));
		self::yuvarlak($i, $x + 4, 4, $x + $w + 2 * $k - 5, $h + 2 * $k - 5, $r - 4, self::renk($i, [14, 17, 24]));
		// Ekranın köşeleri yuvarlatılarak konur
		$ic = $pc ? 8 : 44;
		for ($y = 0; $y < $h; $y++)
		{
			$u = min($y, $h - 1 - $y);
			$g = $u < $ic ? (int) round($ic - sqrt($ic * $ic - ($ic - $u) * ($ic - $u))) : 0;
			imagecopy($i, $e, $x + $k + $g, $k + $y, $g, $y, $w - 2 * $g, 1);
		}
		if ($pc)
		{
			self::yuvarlak($i, 0, $h + 2 * $k - 6, $w + 2 * $k + 119, $h + $k + $alt - 1, 12, self::renk($i, [176, 184, 198]));
			self::yuvarlak($i, intdiv($w, 2) - 20, $h + 2 * $k - 6, intdiv($w, 2) + 176, $h + 2 * $k + 6, 6, self::renk($i, [130, 138, 154]));
		}
		else
		{
			imagefilledellipse($i, intdiv($w, 2) + $k, $k + 28, 22, 22, self::renk($i, [8, 10, 16]));
		}
		return $i;
	}

	protected static function koy(\GdImage $i, \GdImage $s, int $x, int $y, int $w, float $aci = 0): void
	{
		$h = (int) (imagesy($s) * $w / imagesx($s));
		if ($aci)
		{
			$s = imagerotate($s, $aci, imagecolorallocatealpha($s, 0, 0, 0, 127));
			$o = $w / (imagesx($s) ?: 1) * 1.12;
			[$gw, $gh] = [(int) (imagesx($s) * $o), (int) (imagesy($s) * $o)];
			imagecopyresampled($i, $s, $x - intdiv($gw - $w, 2), $y - intdiv($gh - $h, 2), 0, 0, $gw, $gh, imagesx($s), imagesy($s));
			return;
		}
		self::golge($i, $x, $y, $x + $w, $y + $h, 50);
		imagecopyresampled($i, $s, $x, $y, 0, 0, $w, $h, imagesx($s), imagesy($s));
	}

	/** Başlık: sığana kadar küçülür, vurgulanan sözler renkli yazılır. @return int yazının bittiği yer */
	protected static function baslik(\GdImage $i, string $t, string $vurgu, int $x, int $y, int $w, int $h, float $p, array $c, array $a, bool $orta = false): int
	{
		do
		{
			$l = self::sar($t, self::f(true), $p, $w);
			$ara = $p * 1.62;
			$p -= 4;
		}
		while ($p > 40 && (count($l) * $ara > $h || max(array_map(fn($s) => self::en($s, $p + 4, true), $l)) > $w));
		$p += 4;
		$kucuk = fn(string $s) => preg_replace('~[^\p{L}\p{N}]+~u', '', mb_strtolower(strtr($s, ['I' => 'ı', 'İ' => 'i'])));
		$v = array_filter(array_map($kucuk, preg_split('~\s+~u', $vurgu)));
		$bos = self::en('n n', $p, true) - 2 * self::en('n', $p, true);
		foreach ($l AS $n => $s)
		{
			$xx = $orta ? $x + intdiv($w - self::en($s, $p, true), 2) : $x;
			foreach (explode(' ', $s) AS $k)
			{
				self::yaz($i, $k, $p, $xx, (int) ($y + $p * 1.2 + $n * $ara), in_array($kucuk($k), $v, true) ? $a : $c, true);
				$xx += self::en($k, $p, true) + $bos;
			}
		}
		return (int) ($y + count($l) * $ara);
	}

	/** Sitenin adı ve adresi */
	protected static function imza(\GdImage $i, int $x, int $y, array $a, bool $orta = false): void
	{
		$w = self::en('www.tkbilgin.com', 27, true) + 96;
		$x -= $orta ? intdiv($w, 2) : $w;
		self::yuvarlak($i, $x, $y, $x + $w, $y + 66, 32, self::renk($i, $a));
		self::ikon($i, 'globe', $x + 22, $y + 15, 36, [255, 255, 255]);
		self::yaz($i, 'www.tkbilgin.com', 27, $x + 70, $y + 44, [255, 255, 255], true);
	}

	/**
	 * 1200x675 kapak. Dört yerleşim, sekiz renk, açık/koyu: art arda gelen konuların kapağı birbirine benzemez.
	 * @param array{yazi:string,vurgu:string,alt:string,simge:string,cihaz:string,ozellik:array<int,array{simge:string,yazi:string}>} $k
	 */
	public static function kapak(array $k, int $r): string
	{
		[$w, $h] = [2400, 1350];
		[$a, $b] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		$koyu = (bool) (intdiv($r, 4) % 2);
		$c = $koyu ? [255, 255, 255] : [17, 24, 48];
		$gri = $koyu ? [203, 213, 232] : [64, 74, 98];
		[$va, $vb] = $koyu ? [self::karis($a, [255, 255, 255], 0.5), self::karis($b, [255, 255, 255], 0.45)] : [$a, $b];
		$pc = ($k['cihaz'] ?? '') === 'bilgisayar';
		$i = self::zemin($w, $h, $koyu, $a, $b, $r + intdiv($r, 8));
		$oz = array_slice(array_values(array_filter($k['ozellik'] ?? [], fn($x) => trim((string) ($x['yazi'] ?? '')) !== '')), 0, 4);
		$ekran = fn() => self::cihaz($pc ? self::anaEkran(1100, 700, $k['simge'], $koyu, $a, $b, $r) : self::anaEkran(520, 1080, $k['simge'], $koyu, $a, $b, $r), $pc);
		$serit = function (int $x, int $y, int $en, bool $orta = false) use ($i, $k, $vb): int
		{
			if (trim($k['alt'] ?? '') === '')
			{
				return $y;
			}
			$t = self::kisalt($k['alt'], 34, true, $en - 80);
			$g = self::en($t, 34, true) + 80;
			$x += $orta ? intdiv($en - $g, 2) : 0;
			self::yuvarlak($i, $x, $y, $x + $g, $y + 82, 24, self::renk($i, $vb));
			self::yaz($i, $t, 34, $x + 40, $y + 55, array_sum($vb) > 480 ? [17, 24, 48] : [255, 255, 255], true);
			return $y + 82;
		};
		$sira = function (int $x, int $y, int $en) use ($i, $oz, $a, $b, $gri)
		{
			$g = $oz ? intdiv($en, count($oz)) : 0;
			foreach ($oz AS $n => $o)
			{
				$m = $x + $n * $g + intdiv($g, 2);
				imagefilledellipse($i, $m, $y + 62, 124, 124, self::renk($i, $n % 2 ? $b : $a));
				self::ikon($i, (string) $o['simge'], $m - 32, $y + 30, 64, [255, 255, 255]);
				foreach (array_slice(self::sar($o['yazi'], self::f(true), 27, $g - 24), 0, 2) AS $q => $s)
				{
					self::yaz($i, self::kisalt($s, 27, true, $g - 12), 27, $m, $y + 172 + $q * 40, $gri, true, 'orta');
				}
			}
		};
		$kutu = function (int $x, int $y, string $s, array $c) use ($i)
		{
			self::golge($i, $x, $y, $x + 170, $y + 170, 40, 25);
			self::yuvarlak($i, $x, $y, $x + 170, $y + 170, 40, self::renk($i, [255, 255, 255]));
			self::ikon($i, $s, $x + 40, $y + 40, 90, $c);
		};
		$s = fn(int $n) => $oz[$n]['simge'] ?? ['zap', 'shield-check', 'settings', 'lightbulb'][$n];
		$d = $r % 4;
		if ($d === 0 || $d === 3)
		{
			$sol = $d === 0 ? 110 : ($pc ? 1130 : 1010);
			$en = $pc ? 1130 : ($d === 0 ? 1290 : 1280);
			$y = self::baslik($i, $k['yazi'], $k['vurgu'], $sol, 110, $en, 640, 138, $c, $va);
			$y = $serit($sol, $y + 34, $en);
			$sira($sol, max($y + 60, 960), $en);
			$cx = $d === 0 ? ($pc ? 1270 : 1660) : ($pc ? 60 : 250);
			if ($pc)
			{
				self::koy($i, $ekran(), $cx, 330, 1040);
				$kutu($cx + ($d ? 60 : 800), 180, $s(0), $b);
			}
			else
			{
				self::koy($i, $ekran(), $cx, 95, 540, $d === 0 ? -6 : 5);
				$kutu($cx + 520, 240, $s(0), $b);
				$kutu($cx - 130, 520, $s(1), $a);
				$kutu($cx + 510, 820, $s(2), $a);
			}
			self::imza($i, $w - 60, $h - 100, $a);
		}
		else if ($d === 1)
		{
			// Ortada başlık, altta cihaz ve iki yanında özellikler
			$y = self::baslik($i, $k['yazi'], $k['vurgu'], 160, 60, $w - 320, 340, 104, $c, $va, true);
			$y = $serit(160, $y + 24, $w - 320, true);
			$gw = $pc ? 960 : 440;
			self::koy($i, $ekran(), intdiv($w - $gw, 2), $y + 60, $gw);
			foreach ($oz AS $n => $o)
			{
				$x = $n % 2 ? ($pc ? 1760 : 1540) : ($pc ? 90 : 260);
				$yy = $y + 150 + intdiv($n, 2) * 260;
				$g = $pc ? 550 : 600;
				self::golge($i, $x, $yy, $x + $g, $yy + 180, 34, 25);
				self::yuvarlak($i, $x, $yy, $x + $g, $yy + 180, 34, self::renk($i, [255, 255, 255]));
				self::yuvarlak($i, $x + 26, $yy + 30, $x + 146, $yy + 150, 30, self::renk($i, $n % 3 ? $b : $a));
				self::ikon($i, (string) $o['simge'], $x + 54, $yy + 58, 64, [255, 255, 255]);
				$l = array_slice(self::sar($o['yazi'], self::f(true), 34, $g - 200), 0, 2);
				foreach ($l AS $q => $t)
				{
					self::yaz($i, self::kisalt($t, 34, true, $g - 190), 34, $x + 172, (int) ($yy + 107 + ($q - (count($l) - 1) / 2) * 52), [17, 24, 48], true);
				}
			}
			self::imza($i, $w - 60, $h - 100, $a);
		}
		else
		{
			// Renkli pano üstünde başlık, sağda iki ekran
			self::golge($i, 90, 130, 1370, 1010, 60);
			self::yuvarlak($i, 90, 130, 1370, 1010, 60, self::renk($i, $koyu ? [22, 29, 48] : [255, 255, 255]));
			self::yuvarlak($i, 90, 200, 108, 940, 8, self::renk($i, $b));
			$y = self::baslik($i, $k['yazi'], $k['vurgu'], 170, 175, 1130, 640, 126, $c, $va);
			$serit(170, min($y + 40, 890), 1130);
			$sira(90, 1070, 1280);
			if ($pc)
			{
				self::koy($i, $ekran(), 1420, 330, 930);
				$kutu(1500, 180, $s(0), $b);
			}
			else
			{
				self::koy($i, self::cihaz(self::ekran(520, 1080, ['ekran' => 'Ayarlar', 'hedef' => '', 'simge' => $s(1)], !$koyu, $a, $b, $r), false), 1880, 210, 440);
				self::koy($i, $ekran(), 1480, 110, 500);
			}
			self::imza($i, $w - 60, $h - 100, $a);
		}
		return self::kaydet($i, 1200, 675);
	}

	/**
	 * Anlatım resmi: yan yana 2-4 ekran, dokunulacak yer işaretli, altında numaralı açıklama.
	 * @param array<int,array{ekran:string,hedef:string,tur:string,aciklama:string}> $adim
	 */
	public static function anlatim(string $baslik, string $vurgu, array $adim, bool $pc, int $r): string
	{
		$adim = array_slice(array_values($adim), 0, $pc ? 3 : 4);
		$n = count($adim);
		[$a, $b] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		$koyu = (bool) ($r % 2);
		$c = $koyu ? [255, 255, 255] : [17, 24, 48];
		$w = 2400;
		$gen = $pc ? [1 => 1300, 2 => 1000, 3 => 690][$n] : [1 => 560, 2 => 540, 3 => 520, 4 => 460][$n];
		$g = intdiv($w - 100, $n);
		$ew = $pc ? 720 : 480;
		$eh = $pc ? 480 : 900;
		$ekran = [];
		foreach ($adim AS $q => $x)
		{
			$ekran[] = self::cihaz(self::ekran($ew, $eh, $x + ['pencere' => $pc], $koyu, $a, $b, $r + $q * 5), $pc);
		}
		$ch = (int) (imagesy($ekran[0]) * $gen / imagesx($ekran[0]));
		$bl = self::sar($baslik, self::f(true), 66, $w - 300);
		$ust = 70 + count($bl) * 108 + 50;
		$yazi = array_map(fn($x) => array_slice(self::sar($x['aciklama'], self::f(false), 34, $g - 190), 0, 5), $adim);
		$h = $ust + $ch + 80 + max(array_map('count', $yazi)) * 54 + 170;
		$i = self::zemin($w, $h, $koyu, $a, $b, $r % 4 === 2 ? 1 : $r);
		$va = $koyu ? self::karis($a, [255, 255, 255], 0.5) : $a;
		self::baslik($i, $baslik, $vurgu, 150, 60, $w - 300, count($bl) * 108 + 10, 66, $c, $va, true);
		foreach ($adim AS $q => $x)
		{
			$m = 50 + $q * $g + intdiv($g, 2);
			if (!$pc && $x['tur'] === 'tus')
			{
				// Sağ kenarda ses açma, ses kısma ve güç tuşu; basılacak olanlar renkli ve oklu
				$t = mb_strtolower(strtr($x['hedef'], ['I' => 'ı', 'İ' => 'i']));
				$ac = preg_match('~ses.{0,12}(aç|yük|art|\+)|volume up~u', $t);
				$kis = preg_match('~ses.{0,12}(kıs|azalt|düş|−)|volume down~u', $t);
				$bas = [$ac, $kis, preg_match('~güç|power|yan tuş|kapatma tuş~u', $t)];
				$sag = $m + intdiv($gen, 2);
				foreach ([[0.2, 0.29], [0.3, 0.39], [0.45, 0.55]] AS $s => $yer)
				{
					$y1 = $ust + (int) ($ch * $yer[0]);
					$y2 = $ust + (int) ($ch * $yer[1]);
					self::yuvarlak($i, $sag - 8, $y1, $sag + ($bas[$s] ? 20 : 12), $y2, 8, self::renk($i, $bas[$s] ? $b : [120, 128, 144]));
					if ($bas[$s])
					{
						$o = intdiv($y1 + $y2, 2);
						imagefilledpolygon($i, [$sag + 28, $o, $sag + 58, $o - 24, $sag + 58, $o + 24], self::renk($i, $b));
						imagefilledrectangle($i, $sag + 56, $o - 9, $sag + 84, $o + 9, self::renk($i, $b));
					}
				}
			}
			self::koy($i, $ekran[$q], $m - intdiv($gen, 2), $ust, $gen);
			if ($q)
			{
				$o = 50 + $q * $g;
				$y = $ust + (int) ($ch * 0.7);
				imagefilledellipse($i, $o, $y, 84, 84, self::renk($i, $b));
				imagefilledpolygon($i, [$o - 14, $y - 22, $o + 20, $y, $o - 14, $y + 22], self::renk($i, [255, 255, 255]));
			}
			$y = $ust + $ch + 92;
			$sol = 50 + $q * $g + 60;
			imagefilledellipse($i, $sol + 30, $y, 76, 76, self::renk($i, $q % 2 ? $b : $a));
			self::yaz($i, (string) ($q + 1), 34, $sol + 29, $y + 16, [255, 255, 255], true, 'orta');
			foreach ($yazi[$q] AS $z => $s)
			{
				self::yaz($i, $s, 34, $sol + 92, $y + 14 + $z * 54, $c);
			}
		}
		self::imza($i, intdiv($w, 2), $h - 100, $a, true);
		return self::kaydet($i, 1200, intdiv($h, 2));
	}

	/** Özet kartı: maddeler iki sütunda, her biri kendi kutusunda */
	public static function kart(string $baslik, array $m, string $simge, int $r): string
	{
		$m = array_slice(array_values($m), 0, 6);
		[$a, $b] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		$koyu = (bool) ($r % 2);
		$c = $koyu ? [255, 255, 255] : [17, 24, 48];
		$w = 2400;
		$satir = array_map(fn($x) => self::sar($x, self::f(false), 38, 830), $m);
		$sayi = (int) ceil(count($m) / 2);
		$boy = array_map(fn($n) => 90 + max(count($satir[$n * 2]), count($satir[$n * 2 + 1] ?? [])) * 58, range(0, $sayi - 1));
		$bl = self::sar($baslik, self::f(true), 70, 1800);
		$ust = 110 + count($bl) * 114;
		$h = $ust + 40 + array_sum($boy) + $sayi * 34 + 130;
		$i = self::zemin($w, $h, $koyu, $a, $b, $r);
		self::yuvarlak($i, 110, 80, 270, 240, 40, self::renk($i, $a));
		self::ikon($i, $simge, 146, 116, 88, [255, 255, 255]);
		self::baslik($i, $baslik, '', 320, count($bl) > 1 ? 70 : 100, 1900, count($bl) * 114 + 10, 70, $c, $a);
		$y = $ust + 50;
		foreach ($satir AS $n => $s)
		{
			$sr = intdiv($n, 2);
			$tek = $n === count($m) - 1 && $n % 2 === 0;
			$x = $n % 2 ? 1220 : 110;
			$x2 = $tek ? 2290 : $x + 1070;
			self::yuvarlak($i, $x, $y, $x2, $y + $boy[$sr], 34, self::renk($i, $koyu ? [30, 38, 60] : [255, 255, 255]));
			self::yuvarlak($i, $x, $y + 34, $x + 12, $y + $boy[$sr] - 34, 5, self::renk($i, $n % 2 ? $b : $a));
			$o = $y + intdiv($boy[$sr], 2);
			imagefilledellipse($i, $x + 100, $o, 92, 92, self::renk($i, $n % 2 ? $b : $a));
			self::yaz($i, (string) ($n + 1), 40, $x + 99, $o + 19, [255, 255, 255], true, 'orta');
			foreach ($s AS $q => $t)
			{
				self::yaz($i, $t, 38, $x + 185, (int) ($o + 18 + ($q - (count($s) - 1) / 2) * 58), $c);
			}
			$y += $n % 2 || $tek ? $boy[$sr] + 34 : 0;
		}
		self::imza($i, $w - 60, $h - 96, $a);
		return self::kaydet($i, 1200, intdiv($h, 2));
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
