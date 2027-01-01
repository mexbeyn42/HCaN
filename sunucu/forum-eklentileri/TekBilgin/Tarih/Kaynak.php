<?php

namespace TekBilgin\Tarih;

/** Türkçe Vikipedi'nin gün sayfası ("26 Aralık") ve ilgili maddelerin girişleri */
class Kaynak
{
	const BOLUM = ['olaylar' => 'olay', 'doğumlar' => 'dogum', 'ölümler' => 'olum', 'tatiller ve özel günler' => 'ozel', 'özel günler' => 'ozel', 'tatiller' => 'ozel'];

	protected static function cek(array $p): array
	{
		$r = \XF::app()->http()->client()->get('https://tr.wikipedia.org/w/api.php?' . http_build_query($p + ['action' => 'query', 'format' => 'json', 'formatversion' => 2, 'redirects' => 1]), ['timeout' => 12, 'connect_timeout' => 5, 'headers' => ['User-Agent' => 'forum-assistant/1.0']]);
		$j = json_decode((string) $r->getBody(), true);
		return $j['query']['pages'] ?? [];
	}

	/** @return array{adres:string,satir:array<string,array{tur:string,yil:string,metin:string}>} satır numarası kodda verilir, yıl hep buradan alınır */
	public static function gun(string $ad): array
	{
		$p = self::cek(['prop' => 'extracts|info', 'inprop' => 'url', 'explaintext' => 1, 'titles' => $ad])[0] ?? [];
		$tur = '';
		$l = [];
		$say = [];
		foreach (explode("\n", (string) ($p['extract'] ?? '')) AS $s)
		{
			$s = trim($s);
			if (preg_match('~^==\s*([^=]+?)\s*==$~u', $s, $m))
			{
				$tur = self::BOLUM[mb_strtolower(strtr($m[1], ['İ' => 'i', 'I' => 'ı']))] ?? '';
				continue;
			}
			if ($tur === '' || $s === '' || $s[0] === '=')
			{
				continue;
			}
			$yil = '';
			if ($tur !== 'ozel')
			{
				if (!preg_match('~^((?:MÖ\s*)?\d{1,4})\s*[-–—:]\s*(.{8,})$~u', $s, $m))
				{
					continue;
				}
				[, $yil, $s] = $m;
			}
			$say[$tur] = ($say[$tur] ?? 0) + 1;
			$l[['olay' => 'O', 'dogum' => 'D', 'olum' => 'L', 'ozel' => 'Z'][$tur] . $say[$tur]] = ['tur' => $tur, 'yil' => $yil, 'metin' => mb_substr($s, 0, 600)];
		}
		return ['adres' => (string) ($p['fullurl'] ?? ''), 'satir' => $l];
	}

	/** @return array<string,string> madde adı => giriş yazısı */
	public static function giris(array $ad): array
	{
		$ad = array_slice(array_values(array_unique(array_filter(array_map(fn($x) => trim(strtr((string) $x, ['|' => ' ', '#' => ' ', '_' => ' '])), $ad)))), 0, 16);
		$s = [];
		foreach ($ad ? self::cek(['prop' => 'extracts', 'exintro' => 1, 'explaintext' => 1, 'exlimit' => 'max', 'titles' => implode('|', $ad)]) : [] AS $p)
		{
			if (trim($p['extract'] ?? '') !== '')
			{
				$s[$p['title']] = mb_substr(trim(preg_replace('~\s+~u', ' ', $p['extract'])), 0, 900);
			}
		}
		return $s;
	}
}
