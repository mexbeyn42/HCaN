<?php

namespace TekBilgin\Simge;

use XF\Entity\Node;

/** Bölüm simgesinin türünü ve adresini çözer. */
class Simge
{
	const KLASOR = 'data/assets/tb_bolum/';

	protected static $gri = [];

	/** ['tur' => 'resim'|'fa'|'yazi', 'd' => adres ya da sınıf ya da yazı, 'gri' => soldurulsun mu, 'renk' => , 'zemin' => ] ya da boş dizi */
	public static function coz($node, bool $yeni, string $renk = 'renkli'): array
	{
		if (!($node instanceof Node))
		{
			return [];
		}
		$d = (string) ($yeni && $node->tb_simge_yeni !== '' ? $node->tb_simge_yeni : $node->tb_simge);
		if ($d === '')
		{
			return [];
		}
		$r = ['tur' => self::tur($d), 'd' => $d, 'gri' => false, 'cizim' => false, 'renk' => (string) $node->tb_simge_renk, 'zemin' => (string) $node->tb_simge_zemin];
		if ($r['tur'] !== 'resim')
		{
			return $r;
		}
		if ($renk === 'gri' || ($renk === 'okunan' && !$yeni))
		{
			// Hazır gri çizimi varsa o, yoksa resmin kendisi soldurulur
			$g = self::KLASOR . 'gri/' . basename($d);
			$var = self::$gri[$d] ?? (self::$gri[$d] = strpos($d, self::KLASOR) === 0 && is_file(\XF::getRootDirectory() . '/' . $g));
			$r[$var ? 'cizim' : 'gri'] = true;
			$r['d'] = $var ? $g : $d;
		}
		$r['d'] = \XF::app()->templater()->func('base_url', [$r['d']], false);
		return $r;
	}

	public static function tur(string $d): string
	{
		if (preg_match('~^(?:fa[a-z]{0,2} |fa-(?:solid|regular|light|duotone|brands) )?fa-[a-z0-9-]+$~', $d))
		{
			return 'fa';
		}
		return preg_match('~^(?:https://|data/)[^\s"\'<>]+$~', $d) && strpos($d, '..') === false ? 'resim' : 'yazi';
	}

	/** Font Awesome simgesi seçildiyse forumun simge dosyası yenilenir; yoksa simge boş görünür. */
	public static function paketle(string ...$d): void
	{
		if (strpos(implode(' ', $d), 'fa-') !== false)
		{
			\XF::repository('XF:Icon')->enqueueUsageAnalyzer('tb_simge');
		}
	}

	/** Kutuya yazılan değer: Font Awesome adı, resim adresi ya da en çok 4 harflik yazı/emoji. Uygun değilse null. */
	public static function denetle(string $d): ?string
	{
		$d = trim($d);
		return $d === '' || self::tur($d) !== 'yazi' || (preg_match_all('~\X~u', $d) <= 4 && !preg_match('~[<>"\']~', $d)) ? $d : null;
	}

	public static function renk(string $r): string
	{
		$r = trim($r);
		return preg_match('~^(?:#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgb|hsl)a?\([0-9a-z.,%\s/]+\))$~i', $r) ? $r : '';
	}

	/** Klasördeki bütün simgeler: adres listesi */
	public static function galeri(): array
	{
		$kok = \XF::getRootDirectory() . '/';
		$l = array_map(fn($f) => self::KLASOR . basename($f), glob($kok . self::KLASOR . '*.{webp,png,jpg,jpeg,gif,svg,avif}', GLOB_BRACE) ?: []);
		// Adında boşluk olan dosya simge olarak seçilemez
		$l = array_filter($l, fn($f) => self::tur($f) === 'resim');
		sort($l, SORT_NATURAL);
		return $l;
	}
}
