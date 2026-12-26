<?php

namespace TekBilgin\Backlink;

/** Erişim günlüğünün yeni satırlarından hangi sitelerin ziyaretçi yolladığını sayar. Kişi ya da IP saklanmaz. */
class Gunluk
{
	protected const EN_COK = 30 * 1024 * 1024;
	/** Arama motorları, kendi hizmetlerimiz ve bağlantı sayılmayacak yerler */
	protected const DISI = '~(?:^|\.)(?:google\.[a-z.]+|bing\.com|yandex\.[a-z.]+|yahoo\.[a-z.]+|yahoo\.co\.jp|duckduckgo\.com|baidu\.com|ecosia\.org|search\.brave\.com|coccoc\.com|naver\.com|binance\.com|wordpress\.org|blo\.gs|example\.com|localhost|googleusercontent\.com|doubleclick\.net|googlesyndication\.com|gstatic\.com|translate\.goog)$~';

	public static function dosya(): string
	{
		return dirname(\XF::getRootDirectory(), 2) . '/access-logs/' . Denet::alan() . '-ssl_log';
	}

	/** @return array{0: string, 1: string, 2: string}|null alan, sayfa, bizim sayfa */
	public static function satir(string $s, string $alan): ?array
	{
		$p = explode('"', $s);
		if (count($p) < 6 || strncmp($p[3], 'http', 4) || !preg_match('~^ (?:200|304) ~', $p[2]) || !preg_match('~^GET (/[^ ?]*)~', $p[1], $q))
		{
			return null;
		}
		$h = parse_url($p[3]);
		$e = preg_replace('~^(?:www|m|amp|l|lm)\.~', '', strtolower($h['host'] ?? ''));
		if ($e === $alan || str_ends_with($e, '.' . $alan) || isset($h['port']) || strlen($e) > 100 || !preg_match('~^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$~', $e) || preg_match(self::DISI, $e))
		{
			return null;
		}
		if (preg_match('~\.\w{2,5}$|^/forum/(?:js|css|data|styles|proxy|connected_account)|^/wp-~', $q[1]) || preg_match('~bot|crawl|spider|curl|python|wget|headless~i', $p[5]))
		{
			return null;
		}
		// Yalnız ana sayfaya, şifresiz adresten gelen "ziyaret" sahte yönlendirmedir
		if ($q[1] === '/' && ($h['scheme'] ?? '') === 'http')
		{
			return null;
		}
		return [$e, mb_substr($h['scheme'] . '://' . $h['host'] . (preg_match('~^/[^\s"<>]*$~', $h['path'] ?? '/') ? ($h['path'] ?? '/') : '/'), 0, 300), mb_substr($q[1], 0, 300)];
	}

	public static function oku(): int
	{
		$f = self::dosya();
		$boy = is_readable($f) ? (int) filesize($f) : 0;
		if (!$boy || !($k = fopen($f, 'r')))
		{
			return 0;
		}
		$yer = (int) ((\XF::registry()->get('tbBacklink') ?: [])['yer'] ?? 0);
		$yer = $yer > $boy ? 0 : $yer; // günlük yenilendi
		$atla = $boy - $yer > self::EN_COK;
		fseek($k, $atla ? $boy - self::EN_COK : $yer);
		if ($atla)
		{
			fgets($k);
		}
		$alan = Denet::alan();
		$l = [];
		while (($s = fgets($k)) !== false)
		{
			if (!str_ends_with($s, "\n"))
			{
				break; // yarım satır sonraki sefere
			}
			$yer = ftell($k);
			if ($x = self::satir($s, $alan))
			{
				$l[$x[0]] ??= [0, '', ''];
				$l[$x[0]][0]++;
				if (strlen($x[1]) > strlen($l[$x[0]][1]))
				{
					$l[$x[0]][1] = $x[1];
				}
				$l[$x[0]][2] = $x[2];
			}
		}
		fclose($k);
		$db = \XF::db();
		foreach ($l AS $e => [$n, $a, $h])
		{
			$db->query('INSERT INTO xf_tb_bl_gelen (alan, adres, hedef, sayi, ilk, son) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE sayi = sayi + VALUES(sayi), son = VALUES(son), hedef = VALUES(hedef), adres = IF(CHAR_LENGTH(VALUES(adres)) > CHAR_LENGTH(adres), VALUES(adres), adres)', [$e, $a, $h, $n, \XF::$time, \XF::$time]);
		}
		\XF::registry()->set('tbBacklink', ['yer' => $yer]);
		return count($l);
	}
}
