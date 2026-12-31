<?php

namespace TekBilgin\Urun;

/** Cihazın gerçek ürün resmi: yalnız üreticinin kendi ürün sayfasından. Bulunamazsa çizim (Cizim) kalır. */
class Foto
{
	const KLASOR = 'data/assets/tb_urun/';

	public static function anahtar(array $u): string
	{
		return trim(preg_replace('~[^a-z0-9]+~', '-', strtolower(\XF::app()->router('public')->prepareStringForUrl(preg_replace('~\s*\(.*$~', '', $u['model']), true))), '-');
	}

	public static function dosya(array $u, bool $kucuk = false): string
	{
		$f = \XF::getRootDirectory() . '/' . self::KLASOR . self::anahtar($u) . ($kucuk ? '-k' : '') . '.webp';
		return is_file($f) ? $f : '';
	}

	/** Sayfadaki küçük resim; yoksa çizim */
	public static function html(array $u, bool $cift = false): string
	{
		$f = self::dosya($u, true);
		if ($f === '')
		{
			return Cizim::svg($u, Urun::renk($u), $cift);
		}
		$a = \XF::app()->templater()->func('base_url', [self::KLASOR . basename($f) . '?' . filemtime($f)], false);
		$k = getimagesize($f) ?: [1, 1];
		return '<img class="tbu-foto" src="' . htmlspecialchars($a) . '" width="' . $k[0] . '" height="' . $k[1] . '" alt="' . htmlspecialchars(preg_replace('~\s*\(.*$~', '', $u['model'])) . '" decoding="async"' . ($cift ? ' fetchpriority="high"' : ' loading="lazy"') . ' />';
	}

	/** Yeni modelin resmini üreticinin sayfasında arar; adı birebir tutmayan resim alınmaz */
	public static function bul(array $u): bool
	{
		if (self::dosya($u) !== '')
		{
			return true;
		}
		$ad = trim(preg_replace(['~\s*\(.*$~', '~^(?:Samsung|Honor|Vivo|Oppo|Huawei|General Mobile|Asus|Apple)\s+~i'], '', $u['model']));
		$s = trim(preg_replace('~[^a-z0-9]+~', '-', strtolower(str_replace('+', ' plus', $ad))), '-');
		$q = preg_quote(preg_replace('~-5g$~', '', $s), '~');
		$al = function (string $a): string
		{
			[$k, $h] = Oku::al([$a])[$a];
			return $k === 200 ? html_entity_decode(str_replace(['\/', '\u002F'], '/', $h)) : '';
		};
		$r = [];
		switch ($u['marka'])
		{
			case 'Samsung':
				if (preg_match('~/tr/smartphones/[\w-]+/' . $q . '(?:-5g)?-(?!plus|ultra|fe\b)[\w-]*(sm-\w+)/~', $al('https://www.samsung.com/tr/smartphones/all-smartphones/'), $m)
					&& preg_match('~//images\.samsung\.com/is/image/samsung/p6pim/tr/[\w-]+/gallery/[\w-]*' . $m[1] . '[\w-]*~', $al('https://www.samsung.com' . $m[0]), $n))
				{
					$r = ['https:' . $n[0] . '?$1300_1038_PNG$'];
				}
				break;
			case 'Honor':
				$h = $al('https://www.honor.com/tr/phones/');
				if (preg_match('~https://www-file\.honor\.com/[\w./-]*/' . $q . '-id-(\w+)-back\.png~', $h, $m) || preg_match('~https://www-file\.honor\.com/[\w./-]*/honor-' . $q . '-id-(\w+)-back\.png~', $h, $m))
				{
					$r = [$m[0], str_replace('-back.png', '-front.png', $m[0])];
				}
				break;
			case 'Vivo':
				if (preg_match_all('~<a[^>]+href="[^"]*/products/' . $q . '(?:-5g)?["?].{0,1500}?(https?://[^"\s]+\.png)~s', $al('https://www.vivo.com/tr/products'), $m))
				{
					$r = [$m[1][1] ?? $m[1][0]];
				}
				break;
			case 'Oppo':
				if (preg_match('~/content/dam/oppo[\w./-]*/list-page/' . $q . '/4\d\d-600-[\w-]+\.png~', $al('https://www.oppo.com/tr/smartphones/'), $m))
				{
					$r = ['https://www.oppo.com' . $m[0]];
				}
				break;
			case 'Huawei':
				if (preg_match('~/dam/content/dam/[\w./-]*/(?:nav|series-nav|navigation)/(?:huawei-phones-)?' . str_replace('90s', '-?90s', $q) . '\.png~', $al('https://consumer.huawei.com/tr/phones/'), $m))
				{
					$r = ['https://consumer.huawei.com' . $m[0]];
				}
				break;
			case 'General Mobile':
				if (preg_match('~https://assets\.generalmobile\.com/images/menu/mobilephone/' . str_replace('-', '', $q) . '(?:5g)?-menu[\w-]*\.png(?:\.webp)?~', $al('https://www.generalmobile.com/tr'), $m))
				{
					$r = [$m[0]];
				}
				break;
			case 'Apple':
				if (preg_match('~/[\w./-]*/overview/select/' . str_replace('-', '_', $q) . '__\w+_large\.jpg~', $al('https://www.apple.com/tr/iphone/'), $m))
				{
					$r = ['https://www.apple.com' . str_replace('_large.jpg', '_large_2x.jpg', $m[0])];
				}
				break;
		}
		return $r && self::al($u, $r);
	}

	/** @param array $r bir resim ya da arka + ön yüz; $kes: [sol, üst, sağ, alt] 0-1 */
	public static function al(array $u, array $r, array $kes = [0, 0, 1, 1]): bool
	{
		$l = [];
		foreach (Oku::al($r) AS [$k, $h])
		{
			$i = $k === 200 && strlen($h) < 12000000 ? @imagecreatefromstring($h) : false;
			if (!$i)
			{
				return false;
			}
			$l[] = self::kirp($i, $kes);
		}
		$i = $l[0];
		if (isset($l[1]))
		{
			// Arkası solda, önü sağda ve üstte
			[$w, $h] = [imagesx($i), imagesy($i)];
			$y = self::bos((int) ($w * 1.62), $h);
			imagecopy($y, $i, 0, 0, 0, 0, $w, $h);
			imagecopyresampled($y, $l[1], (int) ($w * .62), 0, 0, 0, $w, $h, imagesx($l[1]), imagesy($l[1]));
			$i = $y;
		}
		if (max(imagesx($i), imagesy($i)) < 130)
		{
			return false;
		}
		$d = \XF::getRootDirectory() . '/' . self::KLASOR;
		\XF\Util\File::createDirectory($d, false);
		foreach (['' => 1000, '-k' => 340] AS $ek => $en)
		{
			$o = min(1, $en / max(imagesx($i), imagesy($i)));
			[$w, $h] = [(int) round(imagesx($i) * $o), (int) round(imagesy($i) * $o)];
			$y = self::bos($w, $h);
			imagecopyresampled($y, $i, 0, 0, 0, 0, $w, $h, imagesx($i), imagesy($i));
			imagewebp($y, $d . self::anahtar($u) . $ek . '.webp', $ek ? 82 : 88);
		}
		return true;
	}

	protected static function bos(int $w, int $h): \GdImage
	{
		$y = imagecreatetruecolor($w, $h);
		imagealphablending($y, false);
		imagesavealpha($y, true);
		imagefill($y, 0, 0, imagecolorallocatealpha($y, 255, 255, 255, 127));
		imagealphablending($y, true);
		return $y;
	}

	/** Çevresindeki boşluğu (saydam ya da düz açık zemin) atar */
	protected static function kirp(\GdImage $i, array $kes): \GdImage
	{
		$gw = imagesx($i);
		$gh = imagesy($i);
		$w = (int) (($kes[2] - $kes[0]) * $gw);
		$h = (int) (($kes[3] - $kes[1]) * $gh);
		$o = min(1, 1600 / max($w, $h));
		$y = imagecreatetruecolor((int) ($w * $o), (int) ($h * $o));
		imagealphablending($y, false);
		imagesavealpha($y, true);
		imagecopyresampled($y, $i, 0, 0, (int) ($kes[0] * $gw), (int) ($kes[1] * $gh), (int) ($w * $o), (int) ($h * $o), $w, $h);
		[$w, $h] = [imagesx($y), imagesy($y)];
		$z = imagecolorsforindex($y, imagecolorat($y, 1, 1));
		$acik = $z['alpha'] < 100 && min($z['red'], $z['green'], $z['blue']) > 235;
		$say = imagecolorallocatealpha($y, 255, 255, 255, 127);
		[$x1, $y1, $x2, $y2] = [$w, $h, -1, -1];
		for ($b = 0; $b < $h; $b++)
		{
			for ($a = 0; $a < $w; $a++)
			{
				$c = imagecolorat($y, $a, $b);
				if (($c >> 24) > 115)
				{
					continue;
				}
				if ($acik && abs(($c >> 16 & 255) - $z['red']) < 7 && abs(($c >> 8 & 255) - $z['green']) < 7 && abs(($c & 255) - $z['blue']) < 7)
				{
					$z['red'] < 253 && imagesetpixel($y, $a, $b, $say);
					continue;
				}
				$a < $x1 && $x1 = $a;
				$a > $x2 && $x2 = $a;
				$b < $y1 && $y1 = $b;
				$y2 = $b;
			}
		}
		if ($x2 <= $x1 || $y2 <= $y1)
		{
			return $y;
		}
		$k = self::bos($x2 - $x1 + 1, $y2 - $y1 + 1);
		imagecopy($k, $y, 0, 0, $x1, $y1, $x2 - $x1 + 1, $y2 - $y1 + 1);
		return $k;
	}
}
