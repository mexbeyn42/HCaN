<?php

namespace TekBilgin\Bot;

use GuzzleHttp\Promise\Utils;

/**
 * Tek Asistan ile Konu Botu'nun ortak internet araması; yapay zekâ kullanmaz. Arama sözcüklerini konudan kendisi çıkarır,
 * iki anahtarsız arama motoruna (Exa, You.com) ve anahtar girildiyse Google sonuçlarına (Serper) sorar,
 * en uygun iki sayfayı açıp soruyla ilgili bölümlerini okur. Çağıranlar buraya Hafiza üzerinden gelir.
 */
class Ara
{
	const BOS = ['için', 'nasıl', 'neden', 'bana', 'merhaba', 'merhabalar', 'selam', 'arkadaşlar', 'arkadaslar', 'hocam', 'hocalarım', 'yardım', 'yardımcı', 'lütfen', 'teşekkür', 'teşekkürler', 'ederim', 'edermisiniz', 'eder', 'misiniz', 'olur', 'olun', 'olurmusunuz', 'bir', 'ama', 'çok', 'var', 'yok', 've', 'veya', 'ile', 'daha', 'gibi', 'sonra', 'olarak', 'şimdi', 'benim', 'beni', 'bu', 'şu', 'hakkında', 'hk', 'konusunda', 'acaba', 'biri', 'bilen', 'mi', 'mı', 'mu', 'mü', 'da', 'de', 'ne', 'ya'];

	const SORU = '~\?|nas[ıi]l|yard[ıi]m|sorun|problem|hata|neden|niye|olmuyor|çalışmıyor|calismiyor|açılmıyor|acilmiyor|yapam|yapılamıyor|çözüm|cozum|takıldı|bootloop|brick~iu';

	/** Üyenin yazısı olduğu gibi gitmez: e-posta, adres, telefon, IMEI ve hitaplar çıkar, en çok 14 sözcük kalır */
	public static function sorgu(string $baslik, string $mesaj): string
	{
		$al = function (string $t): array
		{
			$t = preg_replace(['~\S+@\S+~u', '~(?:https?://|www\.)\S+~iu', '~\+?\d[\d ()-]{8,}\d~u', '~@\S+~u'], ' ', $t);
			preg_match_all('~[\p{L}\p{N}][\p{L}\p{N}.+-]*~u', $t, $m);
			return array_filter(array_map(fn($x) => rtrim($x, '.-'), $m[0]), fn($x) => $x !== '' && !in_array(mb_strtolower(strtr($x, ['I' => 'ı', 'İ' => 'i'])), self::BOS, true));
		};
		$l = $al($baslik);
		// Sorunun kendisi: soru ya da sorun sözü geçen ilk cümle
		foreach (preg_split('~(?<=[.?!])\s+|\n+~u', $mesaj) AS $c)
		{
			if (count($l) < 14 && preg_match(self::SORU, $c))
			{
				$l = array_merge($l, $al($c));
				break;
			}
		}
		$g = [];
		foreach ($l AS $x)
		{
			$g[mb_strtolower($x)] ??= $x;
		}
		return implode(' ', array_slice($g, 0, 14));
	}

	/** @return array<int, array{ad:string,adres:string,metin:string}> */
	public static function bul(string $baslik, string $mesaj, int $en = 5, int $boy = 2200): array
	{
		$q = self::sorgu($baslik, $mesaj);
		if (mb_strlen($q) < 4)
		{
			return [];
		}
		$c = \XF::app()->http()->client();
		$ayar = ['timeout' => 9, 'connect_timeout' => 4];
		$sor = fn(string $u, string $arac, array $g) => $c->postAsync($u, $ayar + ['headers' => ['Accept' => 'application/json, text/event-stream', 'User-Agent' => 'forum-assistant/1.0'],
			'json' => ['jsonrpc' => '2.0', 'id' => 1, 'method' => 'tools/call', 'params' => ['name' => $arac, 'arguments' => $g]]]);
		$is = [
			'exa' => $sor('https://mcp.exa.ai/mcp', 'web_search_exa', ['query' => $q, 'objective' => 'Pages that explain how to solve this device or software problem; official pages and technical forums first.', 'numResults' => $boy > 3000 ? 10 : 5]),
			'you' => $sor('https://api.you.com/mcp/free', 'you-search', ['query' => $q, 'count' => $boy > 3000 ? 15 : 8]),
		];
		$a = trim((string) (\XF::options()->tbAsGoogle ?? ''));
		if ($a !== '')
		{
			$is['google'] = $c->postAsync('https://google.serper.dev/search', $ayar + ['headers' => ['X-API-KEY' => $a], 'json' => ['q' => $q, 'gl' => 'tr', 'hl' => 'tr', 'num' => 8]]);
		}
		$r = [];
		foreach (Utils::settle($is)->wait() AS $k => $x)
		{
			$r[$k] = $x['state'] === 'fulfilled' ? (json_decode(preg_replace('~^.*?(?=\{)~s', '', (string) $x['value']->getBody()), true) ?: []) : [];
		}
		$l = [];
		$soz = array_map('mb_strtolower', explode(' ', $q));
		$ekle = function (string $ad, string $adres, string $metin, string $gun, int $sira) use (&$l)
		{
			$ev = strtolower((string) parse_url($adres, PHP_URL_HOST));
			$k = preg_replace('~/page-?\d+/?$|[#?].*$~', '', $adres);
			if ($ev === '' || preg_match('~(^|\.)(tkbilgin\.com|youtube\.com|tiktok\.com|instagram\.com|facebook\.com|pinterest\.\w+)$~', $ev))
			{
				return;
			}
			$l[$k] = ['ad' => $ad, 'adres' => $adres, 'metin' => trim(($l[$k]['metin'] ?? '') . "\n" . $metin), 'gun' => $gun ?: ($l[$k]['gun'] ?? ''), 'puan' => ($l[$k]['puan'] ?? 0) + 1 / (3 + $sira)];
		};
		foreach ($r['google']['organic'] ?? [] AS $n => $x)
		{
			$ekle((string) ($x['title'] ?? ''), (string) ($x['link'] ?? ''), (string) ($x['snippet'] ?? ''), (string) ($x['date'] ?? ''), $n);
		}
		foreach (preg_split('~\n---\n+(?=Title: )~', (string) ($r['exa']['result']['content'][0]['text'] ?? '')) AS $n => $x)
		{
			if (preg_match('~^\s*Title: (.*)\nURL: (\S+)~u', $x, $m))
			{
				$ekle($m[1], $m[2], self::bolumler(nl2br(preg_replace('~^.*?\nHighlights:\s*~s', '', $x)), $soz, $boy), preg_match('~\nPublished: (\d{4}-\d\d-\d\d)~', $x, $g) ? $g[1] : '', $n);
			}
		}
		$y = $r['you']['result']['structuredContent'] ?? json_decode((string) ($r['you']['result']['content'][0]['text'] ?? ''), true) ?: [];
		foreach ($y['results']['web'] ?? [] AS $n => $x)
		{
			$ekle((string) ($x['title'] ?? ''), (string) ($x['url'] ?? ''), implode("\n", array_unique(array_merge([(string) ($x['description'] ?? '')], array_map('strval', $x['snippets'] ?? [])))), substr((string) ($x['page_age'] ?? ''), 0, 10), $n);
		}
		uasort($l, fn($x, $z) => $z['puan'] <=> $x['puan']);
		if ($boy > 3000)
		{
			// Uzun yazı tek siteye dayanmasın: her siteden en çok iki sayfa, açılmayanlara karşı birkaç yedek
			$ev = [];
			$l = array_filter($l, function ($x) use (&$ev)
			{
				$h = preg_replace('~^www\.~', '', strtolower((string) parse_url($x['adres'], PHP_URL_HOST)));
				return ($ev[$h] = ($ev[$h] ?? 0) + 1) <= 2;
			});
		}
		$l = array_slice(array_values($l), 0, $boy > 3000 ? $en + 3 : $en);
		// İçeriği az gelen ilk iki sayfa açılıp okunur; uzun yazı için üç sayfa
		$ac = array_slice(array_filter($l, fn($x) => mb_strlen($x['metin']) < ($boy > 3000 ? 2500 : 700)), 0, $boy > 3000 ? 6 : 2, true);
		foreach (self::oku(array_map(fn($x) => $x['adres'], $ac)) AS $n => $html)
		{
			$m = self::bolumler($html, $soz, $boy);
			$l[$n]['metin'] = mb_strlen($m) > mb_strlen($l[$n]['metin']) || ($m !== '' && $boy <= 3000) ? $m : $l[$n]['metin'];
		}
		if ($boy > 3000)
		{
			$l = array_slice(array_values(array_filter($l, fn($x) => mb_strlen($x['metin']) > 200)), 0, $en);
		}
		return array_map(fn($x) => ['ad' => html_entity_decode($x['ad'], ENT_QUOTES) . ' (' . parse_url($x['adres'], PHP_URL_HOST) . ($x['gun'] !== '' ? ', ' . $x['gun'] : '') . ')', 'adres' => $x['adres'], 'metin' => mb_substr(html_entity_decode(strip_tags($x['metin']), ENT_QUOTES), 0, $boy)], $l);
	}

	/** Sayfaları açar; iç ağ adresleri XenForo'nun güvenli istemcisiyle engellenir */
	protected static function oku(array $adres): array
	{
		$s = [];
		foreach ($adres AS $n => $u)
		{
			try
			{
				$r = \XF::app()->http()->reader()->getUntrusted($u, ['time' => 6, 'bytes' => 900000], null, ['timeout' => 6, 'connect_timeout' => 3, 'headers' => ['User-Agent' => 'Mozilla/5.0 (compatible; forum-assistant/1.0)', 'Accept-Language' => 'tr,en;q=0.7']]);
				if ($r && $r->getStatusCode() === 200 && stripos($r->getHeaderLine('Content-Type'), 'html') !== false)
				{
					$s[$n] = (string) $r->getBody();
				}
			}
			catch (\Throwable $e)
			{
			}
		}
		return $s;
	}

	/** Sayfanın soruyla en ilgili paragrafları, sayfadaki sırasıyla */
	public static function bolumler(string $html, array $soz, int $boy = 2200): string
	{
		$html = mb_scrub($html, 'UTF-8');
		$html = preg_replace('~<(script|style|nav|footer|header|aside|form|svg|noscript|select)\b.*?</\1>~is', ' ', $html) ?? '';
		$html = preg_replace('~<(?:/?(?:p|div|li|h[1-6]|tr|blockquote|pre|article|section|ul|ol|table)|br)\b[^>]*>~i', "\n", $html) ?? '';
		$puan = $l = [];
		foreach (preg_split('~\n+~', html_entity_decode(strip_tags($html), ENT_QUOTES)) AS $x)
		{
			$x = trim(preg_replace('~\s+~u', ' ', $x) ?? '');
			if (mb_strlen($x) < 40 || in_array($x, $l, true))
			{
				continue;
			}
			$k = mb_strtolower($x);
			$p = 0;
			foreach ($soz AS $s)
			{
				$p += mb_strlen($s) > 1 && mb_strpos($k, mb_strlen($s) > 6 ? mb_substr($s, 0, 6) : $s) !== false ? 1 : 0;
			}
			if ($p)
			{
				$puan[count($l)] = $p + min(1, mb_strlen($x) / 400);
				$l[] = mb_substr($x, 0, 700);
			}
		}
		arsort($puan);
		$sec = [];
		foreach (array_keys($puan) AS $n)
		{
			if (($boy -= mb_strlen($l[$n])) < 0)
			{
				break;
			}
			$sec[] = $n;
		}
		sort($sec);
		return implode("\n", array_map(fn($n) => $l[$n], $sec));
	}
}
