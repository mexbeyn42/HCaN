<?php

namespace TekBilgin\Onek;

use XF\Entity\ThreadPrefix;
use XF\Entity\UserGroup;

/**
 * Ön ek ve afiş tasarımları. Başlangıç değerleri Temel.php'de, değiştirilen ve eklenenler
 * kayıt defterinde ("tbOnek"). Anahtar, css sınıfının sonundaki addır: ön ekte ":4" ya da ":p21", afişte "tbo--kurucu" ya da "tbo--g7".
 * Yalnız biçim dosyası üretilirken okunur; sayfa açılışına sorgu eklemez.
 */
class Tasarim
{
	public const HAREKET = ['' => 'Genel ayar', 'salla' => 'Sallanma', 'nabiz' => 'Büyüyüp küçülme', 'zipla' => 'Zıplama', 'don' => 'Dönme', 'yok' => 'Hareketsiz'];

	public static function temel(): array
	{
		static $t;
		return $t ??= require __DIR__ . '/Temel.php';
	}

	/** @return array{onek:array,afis:array} */
	public static function hepsi(): array
	{
		$t = self::temel();
		$k = \XF::registry()->get('tbOnek') ?: [];
		return ['onek' => ($k['onek'] ?? []) + $t['onek'], 'afis' => ($k['afis'] ?? []) + $t['afis']];
	}

	public static function stil(): array
	{
		$l = [];
		foreach (self::hepsi() AS $tur => $d)
		{
			foreach ($d AS $ad => $x)
			{
				if (!preg_match('~^\w+$~', (string) $ad))
				{
					continue;
				}
				$h = $x['h'] ?? '';
				$l[] = ['sec' => $tur === 'onek' ? ".xgt_onek_tasarim.\\:$ad" : ".tbo.tbo--$ad", 's' => $x['s'], 'z' => $x['z'], 'y' => $x['y'], 'k' => $x['k'] ?? '', 'h' => $h === 'yok' ? 'none' : ($h ? "tbo-$h" : '')];
			}
		}
		return $l;
	}

	public static function onekAd(ThreadPrefix $p): string
	{
		return preg_match('~xgt_onek_tasarim\s+:(\w+)~', $p->css_class, $m) ? $m[1] : '';
	}

	public static function afisAd(UserGroup $g): string
	{
		return preg_match('~\btbo--(\w+)~', $g->banner_css_class, $m) ? $m[1] : '';
	}

	/** Formdan gelen değerler; bozuk olan başlangıç değerine döner */
	public static function temizle(array $x): array
	{
		$renk = fn($r, $b) => preg_match('~^#[0-9a-f]{3}(?:[0-9a-f]{3})?$~i', (string) $r) ? strtolower($r) : $b;
		return [
			's' => isset(self::temel()['simge'][$x['s'] ?? '']) ? $x['s'] : 'star',
			'z' => $renk($x['z'] ?? '', '#1f73b7'),
			'y' => $renk($x['y'] ?? '', '#ffffff'),
			'k' => empty($x['gecis']) ? '' : $renk($x['k'] ?? '', ''),
			'h' => isset(self::HAREKET[$x['h'] ?? '']) ? $x['h'] : '',
		];
	}

	public static function yaz(string $tur, string $ad, array $x): void
	{
		$k = \XF::registry()->get('tbOnek') ?: [];
		$k[$tur][$ad] = $x;
		if ($tur === 'onek')
		{
			// Silinen ön eklerin tasarımı tutulmaz.
			$var = \XF::db()->fetchAllColumn('SELECT prefix_id FROM xf_thread_prefix');
			$k[$tur] = array_filter($k[$tur], fn($a) => !preg_match('~^p(\d+)$~', (string) $a, $m) || in_array((int) $m[1], $var), ARRAY_FILTER_USE_KEY);
		}
		\XF::registry()->set('tbOnek', $k);
		self::yenile();
	}

	public static function yenile(): void
	{
		\XF::repository('XF:Style')->updateAllStylesLastModifiedDate();
		$c = \XF::app()->cache('page', false);
		if ($c)
		{
			$c->deleteAll();
		}
	}
}
