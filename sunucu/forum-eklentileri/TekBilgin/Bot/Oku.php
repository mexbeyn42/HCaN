<?php

namespace TekBilgin\Bot;

/** Kaynak siteyi okur: önce WordPress arayüzü, yoksa RSS. Yalnız yazıyı ve bağlantıları alır, resim almaz. */
class Oku
{
	/** Hesap kilidi aşma, kırık yazılım, indirim ve reklam yazıları alınmaz. */
	public const YASAK = '~\b(frp|imei|mdm|icloud (?:bypass|unlock)|crack(?:ed)?|keygen|mod(?:ded)? apk|pirated?|torrent|keybox|spoof\w*|coupons?|deals?|discount|giveaway|sponsored|casino|betting|vpn deal|spy(?:ing)?|hack someone)\b~i';

	/** Rehber türü başlık */
	public const REHBER = '~\b(how to|how you|fix(?:es)?|guide|tips?|tricks?|install|enable|disable|turn (?:on|off)|set ?up|hidden|settings?|solutions?|not working|root|custom rom|bootloader|best ways?|ways to|things to|customi[sz]e|reset)\b~i';

	/** Son isteğin yanıt kodu: 403 gibi bir yanıt, sitenin botları geri çevirdiğini gösterir */
	public static $kod = 0;

	public static function al(string $u, int $sinir = 6000000, string $tur = ''): ?string
	{
		$r = \XF::app()->http()->reader()->getUntrusted($u, ['time' => 20, 'bytes' => $sinir], null, ['headers' => ['User-Agent' => 'Mozilla/5.0 (compatible; TekBilginBot/1.0; +https://www.tkbilgin.com/forum/)'] + ($tur === '' ? [] : ['Accept' => $tur])], $h);
		self::$kod = $r ? $r->getStatusCode() : 0;
		return $r && $r->getStatusCode() === 200 ? (string) $r->getBody() : null;
	}

	/** @param int[] $kat yalnız bu kategoriler @return array<int,array{adres:string,baslik:string,wp:int}> en yeniden eskiye */
	public static function liste(string $adres, int $sayfa, int $gun, array $kat = []): array
	{
		if (Git::mi($adres))
		{
			return Git::liste($adres, $sayfa, $kat);
		}
		if (Rom::mi($adres))
		{
			return Rom::liste($adres, $sayfa, $kat);
		}
		$p = parse_url($adres);
		$kok = $p['scheme'] . '://' . $p['host'];
		$sonra = gmdate('Y-m-d\TH:i:s', \XF::$time - max(1, $gun) * 86400);
		$bol = array_values(array_filter(explode('/', trim($p['path'] ?? '', '/'))));
		$ek = '';
		if ($kat)
		{
			$ek = '&categories=' . implode(',', array_map('intval', $kat));
		}
		elseif ($bol)
		{
			$tur = $bol[0] === 'tag' ? 'tags' : 'categories';
			$k = json_decode((string) self::al("$kok/wp-json/wp/v2/$tur?_fields=id&slug=" . rawurlencode(end($bol))), true);
			$ek = !empty($k[0]['id']) ? "&$tur=" . (int) $k[0]['id'] : null;
		}
		if ($ek !== null)
		{
			$l = json_decode((string) self::al("$kok/wp-json/wp/v2/posts?_fields=id,link,title&per_page=50&page=$sayfa&after=$sonra$ek"), true);
			if (is_array($l) && isset($l[0]['link']))
			{
				return array_map(fn($x) => ['adres' => $x['link'], 'baslik' => self::duz($x['title']['rendered'] ?? ''), 'wp' => (int) $x['id']], $l);
			}
		}
		if ($kat)
		{
			return [];
		}
		foreach ($sayfa > 1 ? [rtrim($adres, '/') . '/feed/?paged=' . $sayfa] : [$adres, rtrim($adres, '/') . '/feed/'] AS $u)
		{
			$x = @simplexml_load_string((string) self::al($u), 'SimpleXMLElement', LIBXML_NONET | LIBXML_NOCDATA);
			$l = [];
			foreach ($x ? ($x->channel->item ?? $x->entry ?? []) : [] AS $i)
			{
				$a = trim((string) $i->link) ?: (string) ($i->link['href'] ?? '');
				$t = strtotime((string) ($i->pubDate ?: $i->updated)) ?: \XF::$time;
				if (parse_url($a, PHP_URL_HOST) && $t > \XF::$time - $gun * 86400)
				{
					$l[] = ['adres' => $a, 'baslik' => preg_replace('~\s*\((?:January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\)$~', '', self::duz((string) $i->title)), 'wp' => 0];
				}
			}
			if ($l)
			{
				return $l;
			}
		}
		return [];
	}

	/**
	 * Alt bağlantının son 200 yazısı. Sitelerin arama sayfası kullanılmaz (çoğu robots.txt ile kapatır);
	 * aynı kategoriye bağlı telefonlar listeyi bir kez okur, telefon adı başlıklarda burada aranır.
	 */
	public static function altListe(string $adres, int $gun): array
	{
		static $l = [];
		$u = explode('#', $adres)[0];
		if (!isset($l[$u]))
		{
			$l[$u] = [];
			for ($s = 1; $s <= (strpos($adres, '#') !== false ? 4 : 1); $s++)
			{
				$y = self::liste($u, $s, $gun);
				$l[$u] = array_merge($l[$u], $y);
				if (count($y) < 50)
				{
					break;
				}
			}
		}
		return $l[$u];
	}

	/** Sitenin yazı kategorileri, çok yazısı olandan aza. @return array<int,array{id:int,ad:string,say:int}> */
	public static function kategoriler(string $adres): array
	{
		if (Git::mi($adres))
		{
			return array_map(fn($n, $k) => ['id' => $n, 'ad' => $k[0], 'say' => 0], array_keys(Git::KONU), Git::KONU);
		}
		if (Rom::mi($adres))
		{
			return array_map(fn($n, $k) => ['id' => $n, 'ad' => $k[0], 'say' => 0], array_keys(Rom::MARKA), Rom::MARKA);
		}
		$p = parse_url($adres);
		$l = [];
		for ($s = 1; $s <= 3; $s++)
		{
			$j = json_decode((string) self::al("{$p['scheme']}://{$p['host']}/wp-json/wp/v2/categories?per_page=100&page=$s&hide_empty=true&orderby=count&order=desc&_fields=id,name,count"), true);
			if (!is_array($j) || !isset($j[0]['id']))
			{
				break;
			}
			foreach ($j AS $x)
			{
				$l[] = ['id' => (int) $x['id'], 'ad' => self::duz((string) $x['name']), 'say' => (int) $x['count']];
			}
			if (count($j) < 100)
			{
				break;
			}
		}
		return $l;
	}

	/** Verilen tek sayfanın başlığı ve metni */
	public static function sayfa(string $adres): ?array
	{
		if ($d = Git::depo($adres))
		{
			$k = Git::yazi($d);
			return $k ? ['baslik' => explode('/', $d)[1], 'kaynak' => $k] : null;
		}
		if (Rom::sayfa($adres))
		{
			$k = Rom::yazi($adres);
			return $k ? ['baslik' => $k['baslik'], 'kaynak' => $k] : null;
		}
		$s = (string) self::al($adres);
		if ($s === '')
		{
			return null;
		}
		$b = preg_match('~<h1\b[^>]*>(.*?)</h1>~is', $s, $m) && self::duz($m[1]) !== '' ? $m[1] : (preg_match('~<title\b[^>]*>(.*?)</title>~is', $s, $m) ? $m[1] : '');
		$h = preg_match('~<article\b.*?</article>~is', $s, $m) || preg_match('~<main\b.*?</main>~is', $s, $m) ? $m[0] : $s;
		return ['baslik' => self::duz($b), 'kaynak' => self::coz($h, (string) parse_url($adres, PHP_URL_HOST))];
	}

	/** Elle yapıştırılan metin; içindeki adresler botun kullandığı {B1} biçimine çevrilir */
	public static function metin(string $t): array
	{
		$b = [];
		$t = preg_replace_callback('~https?://[^\s<>"\'\])]+~i', function ($m) use (&$b)
		{
			$u = rtrim($m[0], '.,;:!?');
			$k = array_search($u, array_column($b, 0), true);
			if ($k === false)
			{
				if (count($b) >= 40)
				{
					return '';
				}
				$b[] = [$u, (string) parse_url($u, PHP_URL_HOST)];
				$k = count($b) - 1;
			}
			return $b[$k][1] . ' {B' . ($k + 1) . '}';
		}, $t);
		return ['metin' => mb_substr(trim($t), 0, 26000), 'baglanti' => $b];
	}

	/** @return ?array{metin:string,baglanti:array<int,array{0:string,1:string}>} */
	public static function yazi(string $adres, int $wp): ?array
	{
		if ($d = Git::depo($adres))
		{
			return Git::yazi($d);
		}
		if (Rom::sayfa($adres))
		{
			return Rom::yazi($adres);
		}
		$p = parse_url($adres);
		$h = null;
		if ($wp)
		{
			$j = json_decode((string) self::al("{$p['scheme']}://{$p['host']}/wp-json/wp/v2/posts/$wp?_fields=content"), true);
			$h = $j['content']['rendered'] ?? null;
		}
		if (!$h)
		{
			$s = (string) self::al($adres);
			$h = preg_match('~<article\b.*?</article>~is', $s, $m) || preg_match('~<main\b.*?</main>~is', $s, $m) ? $m[0] : $s;
		}
		return trim((string) $h) === '' ? null : self::coz($h, $p['host']);
	}

	public static function duz(string $h): string
	{
		return trim(preg_replace('~\s+~u', ' ', html_entity_decode(strip_tags($h), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
	}

	public static function coz(string $h, string $host): array
	{
		$d = new \DOMDocument();
		@$d->loadHTML('<?xml encoding="utf-8"?><div>' . $h . '</div>', LIBXML_NONET | LIBXML_NOERROR);
		$b = [];
		$kok = preg_replace('~^www\.~', '', $host);
		$gez = function (\DOMNode $n) use (&$gez, &$b, $kok): string
		{
			if ($n instanceof \DOMText)
			{
				return preg_replace('~\s+~u', ' ', $n->data);
			}
			$ad = strtolower($n->nodeName);
			if (in_array($ad, ['script', 'style', 'noscript', 'img', 'figure', 'iframe', 'form', 'nav', 'aside', 'svg', 'button', 'ins', 'footer'], true))
			{
				return '';
			}
			if ($ad === 'pre')
			{
				return "\n```\n" . trim($n->textContent) . "\n```\n";
			}
			$t = '';
			foreach ($n->childNodes AS $c)
			{
				$t .= $gez($c);
			}
			switch ($ad)
			{
				case 'h1': case 'h2': case 'h3': case 'h4': return "\n\n## " . trim($t) . "\n";
				case 'p': case 'div': case 'blockquote': case 'tr': case 'table': case 'ul': case 'ol': return "\n" . $t . "\n";
				case 'td': case 'th': return trim($t) . ' | ';
				case 'li': return "\n- " . trim($t);
				case 'br': return "\n";
				case 'code': return '`' . trim($t) . '`';
				case 'a':
					$u = trim($n->getAttribute('href'));
					$ev = preg_replace('~^www\.~', '', (string) parse_url($u, PHP_URL_HOST));
					if (preg_match('~^https?://~i', $u) && $ev !== $kok && !preg_match('~(^|\.)(facebook|twitter|x|instagram|pinterest|t|telegram|whatsapp|bit|amzn|amazon|linktr|tinyurl|adf|go\.\w+)\.(com|me|ly|to|ee|co|link)$~i', $ev) && !preg_match('~[?&](aff|ref|affiliate|utm_\w+|tag)=~i', $u) && count($b) < 40)
					{
						$k = array_search($u, array_column($b, 0), true);
						if ($k === false)
						{
							$b[] = [$u, trim($t)];
							$k = count($b) - 1;
						}
						return $t . ' {B' . ($k + 1) . '}';
					}
			}
			return $t;
		};
		$t = trim(preg_replace(['~[ \t]+~', '~ ?\n ?~', '~\n{3,}~'], [' ', "\n", "\n\n"], $gez($d->documentElement ?? $d)));
		// Yazının sonunda tek başına dizili bağlantılar yazar kutusunun hesaplarıdır, konuya girmez
		if (preg_match('~\n(?:\s*\{B\d+\})+\s*$~', $t, $m))
		{
			$t = rtrim(substr($t, 0, -strlen($m[0])));
			while ($b && strpos($t, '{B' . count($b) . '}') === false)
			{
				array_pop($b);
			}
		}
		return ['metin' => mb_substr($t, 0, 26000), 'baglanti' => $b];
	}
}
