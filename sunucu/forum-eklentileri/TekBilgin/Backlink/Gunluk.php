<?php

namespace TekBilgin\Backlink;

/** Erişim günlüğünün yeni satırlarından hangi sitelerin ziyaretçi yolladığını sayar. Kişi ya da IP saklanmaz. */
class Gunluk
{
	protected const EN_COK = 30 * 1024 * 1024;
	/** Arama motorları, kendi hizmetlerimiz ve bağlantı sayılmayacak yerler */
	protected const DISI = '~(?:^|\.)(?:google\.[a-z.]+|bing\.com|yandex\.[a-z.]+|yahoo\.[a-z.]+|yahoo\.co\.jp|duckduckgo\.com|baidu\.com|ecosia\.org|search\.brave\.com|coccoc\.com|naver\.com|binance\.com|wordpress\.org|blo\.gs|example\.com|localhost|googleusercontent\.com|doubleclick\.net|googlesyndication\.com|gstatic\.com|translate\.goog)$~';

	/** Site karşılaştırma ve sahte yönlendirme yerleri: ziyaretçi de bağlantı da sayılmaz */
	protected const SAHTE = '~(?:^|\.)(?:sitelike\.org|website\.informer\.com|linksdirectory\.net|semalt\.com|similarweb\.com|serpcraft\.online|hvyao\.com|dash\.samdesk\.io|onecdn\.static\.microsoft)$|\.(?:click|loan|work|xyz\.com)$~';
	protected const SAHTE_YOL = '~/similar/|/link-profile/|/blog/\d+/profile~';

	/** Ziyaretin geldiği yer: sayfadaki kısa özet için */
	public const KAYNAK = ['google' => 'Google', 'arama' => 'Diğer arama', 'sosyal' => 'Sosyal medya', 'yapay' => 'Yapay zekâ', 'site' => 'Başka siteler'];

	public static function kaynak(string $s): string
	{
		$p = explode('"', $s);
		if (count($p) < 6 || !preg_match('~^ 200 ~', $p[2]) || !preg_match('~^GET (/[^ ?]*)~', $p[1], $q) || !preg_match('~^(?:https?|android-app)://([^/:]+)~i', $p[3], $m))
		{
			return '';
		}
		if (preg_match('~\.\w{2,5}$|^/forum/(?:js|css|data|styles|proxy|connected_account|login|register)|^/wp-|admin~', $q[1]) || strncmp($p[5], 'Mozilla', 7) || preg_match('~bot|crawl|spider|headless|facebookext~i', $p[5]))
		{
			return '';
		}
		$h = strtolower($m[1]);
		$a = Denet::alan();
		if ($h === $a || str_ends_with($h, '.' . $a) || preg_match('~^accounts\.|doubleclick|googlesyndication|gstatic|localhost~', $h))
		{
			return '';
		}
		return self::sinif($h);
	}

	public static function sinif(string $h): string
	{
		return match (true)
		{
			(bool) preg_match('~(?:^|\.)google\.|googlequicksearchbox|^com\.google~', $h) => 'google',
			(bool) preg_match('~(?:^|\.)(?:bing|yandex|yahoo|duckduckgo|baidu|ecosia|naver|coccoc)\.|search\.brave~', $h) => 'arama',
			(bool) preg_match('~(?:^|\.)(?:facebook|instagram|youtube|t\.co$|x\.com$|twitter|pinterest|reddit|linkedin|lnkd|telegram|t\.me$|bsky|threads|tumblr|tiktok|whatsapp|mewe)~', $h) => 'sosyal',
			(bool) preg_match('~(?:^|\.)(?:chatgpt|openai|perplexity|gemini|claude|copilot|deepseek|grok)\.~', $h) => 'yapay',
			default => 'site',
		};
	}

	/** Son $gun günün ziyaretleri, kaynağa göre; $once kadar gün geriden */
	public static function ozet(int $gun = 7, int $once = 0): array
	{
		$t = array_fill_keys(array_keys(self::KAYNAK), 0);
		$son = \XF::$time + 10800 - $once * 86400;
		$en = gmdate('Ymd', $son - ($gun - 1) * 86400);
		$son = gmdate('Ymd', $son);
		foreach ((\XF::registry()->get('tbBlGun') ?: []) AS $g => $x)
		{
			if ((string) $g >= $en && (string) $g <= $son)
			{
				foreach ($x AS $k => $n)
				{
					$t[$k] = ($t[$k] ?? 0) + $n;
				}
			}
		}
		return $t;
	}

	public static function dosya(): string
	{
		return dirname(\XF::getRootDirectory(), 2) . '/access-logs/' . Denet::alan() . '-ssl_log';
	}

	/** @return array{0: string, 1: string, 2: string}|null alan, sayfa, bizim sayfa */
	public static function satir(string $s, string $alan, string $kod = '200|304'): ?array
	{
		$p = explode('"', $s);
		if (count($p) < 6 || strncmp($p[3], 'http', 4) || !preg_match('~^ (?:' . $kod . ') ~', $p[2]) || !preg_match('~^GET (/[^ ?]*)~', $p[1], $q))
		{
			return null;
		}
		$h = parse_url($p[3]);
		$e = preg_replace('~^(?:www|m|amp|l|lm)\.~', '', strtolower($h['host'] ?? ''));
		if ($e === $alan || str_ends_with($e, '.' . $alan) || isset($h['port']) || strlen($e) > 100 || preg_match(self::SAHTE, $e) || preg_match(self::SAHTE_YOL, $h['path'] ?? '') || !preg_match('~^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$~', $e) || preg_match(self::DISI, $e))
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
		$l = $kay = $gor = $kir = [];
		while (($s = fgets($k)) !== false)
		{
			if (!str_ends_with($s, "\n"))
			{
				break; // yarım satır sonraki sefere
			}
			$yer = ftell($k);
			if ($t = self::kaynak($s))
			{
				// Aynı kişi aynı okumada bir kez sayılır; adresi yalnız bellekte durur, kaydedilmez
				$kim = md5(strtok($s, ' ') . $t);
				if (!isset($gor[$kim]))
				{
					$gor[$kim] = 1;
					$kay[$t] = ($kay[$t] ?? 0) + 1;
				}
			}
			if (preg_match('~" 4(?:04|10) ~', $s) && !preg_match('~^[^"]*"\w+ /(?:\.|cdn-cgi|forum/(?:cesitli|misc|neler-yeni|whats-new))~', $s) && ($x = self::satir($s, $alan, '404|410')))
			{
				$kir[$x[2]] = [($kir[$x[2]][0] ?? 0) + 1, $x[1]];
				continue;
			}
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
		if ($kir)
		{
			// Başka sitelerdeki bağlantı bizde silinmiş sayfaya gidiyor: en yeni 40 tanesi saklanır
			$g = \XF::registry()->get('tbBlKirik') ?: [];
			foreach ($kir AS $h => [$n, $a])
			{
				$n += $g[$h]['n'] ?? 0;
				unset($g[$h]);
				$g[$h] = ['n' => $n, 'yer' => $a, 'son' => \XF::$time];
			}
			\XF::registry()->set('tbBlKirik', array_slice($g, -40, null, true));
		}
		if ($kay)
		{
			$g = \XF::registry()->get('tbBlGun') ?: [];
			$bu = gmdate('Ymd', \XF::$time + 10800);
			foreach ($kay AS $t => $n)
			{
				$g[$bu][$t] = ($g[$bu][$t] ?? 0) + $n;
			}
			ksort($g);
			\XF::registry()->set('tbBlGun', array_slice($g, -30, null, true));
		}
		return count($l);
	}

	/** Ziyaretçi yollayan yeni siteyi kendisi yoklar; bağlantı gerçekten oradaysa "Alınan" listesine ekler. */
	public static function tani(int $adet = 3): int
	{
		$db = \XF::db();
		$bak = \XF::registry()->get('tbBlBakilan') ?: [];
		$n = 0;
		foreach ($db->fetchAll('SELECT * FROM xf_tb_bl_gelen WHERE gizli = 0 ORDER BY son DESC LIMIT 200') AS $g)
		{
			$alan = $g['alan'];
			if ($adet <= 0)
			{
				break;
			}
			// Bir adres bir kez, daha uzun adres görülünce bir kez daha yoklanır
			$im = substr(md5($g['adres']), 0, 8);
			if (($bak[$alan] ?? '') === $im || preg_match('~^(?:t\.co|x\.com|(?:[a-z-]+\.)*(?:facebook|instagram|youtube|pinterest|linkedin|reddit|chatgpt|openai|perplexity|github)\.com)$~', $alan))
			{
				continue;
			}
			$bak[$alan] = $im;
			$bagli = $db->fetchOne("SELECT COUNT(*) FROM xf_tb_bl_site WHERE durum = 'alindi' AND baglanti LIKE ?", '%//%' . $db->escapeLike($alan) . '/%');
			if ($bagli)
			{
				continue;
			}
			$adet--;
			$html = '';
			try
			{
				$y = \XF::app()->http()->reader()->getUntrusted(Denet::okunur($g['adres']) ?: $g['adres'], ['time' => 8, 'bytes' => 3 * 1024 * 1024], null, ['headers' => ['User-Agent' => Denet::TARAYICI, 'Accept' => 'text/html'], 'http_errors' => false]);
				$html = $y && $y->getStatusCode() === 200 && $y->getBody() ? $y->getBody()->getContents() : '';
			}
			catch (\Throwable $e)
			{
			}
			[$rel, $bul] = $html === '' ? ['', ''] : Denet::ayikla($html, Denet::alan());
			if (!in_array($rel, ['dofollow', 'nofollow'], true))
			{
				continue;
			}
			$s = \XF::em()->findOne('TekBilgin\Backlink:Site', ['ad' => mb_substr($alan, 0, 80)]) ?: \XF::em()->create('TekBilgin\Backlink:Site');
			$s->bulkSet(['ad' => mb_substr($alan, 0, 80), 'adres' => $g['adres'], 'dil' => str_ends_with($alan, '.tr') ? 'tr' : 'en', 'tur' => 'gelen', 'durum' => 'alindi', 'baglanti' => $g['adres'], 'rel' => $rel, 'bulunan' => $bul, 'son_bakis' => \XF::$time, 'sonuc' => 'Kendiliğinden bulundu', 'nasil' => ''], ['forceConstraint' => true]);
			$n += (int) $s->save(false);
		}
		\XF::registry()->set('tbBlBakilan', array_slice($bak, -400, null, true));
		return $n;
	}
}
