<?php

namespace TekBilgin\Baglanti;

/** Bir bağlantının nasıl davranacağına karar verir ve çıkış sayfasının adresini kurar. */
class Baglanti
{
	protected static $liste = [];

	/** Ziyaretçiye gizlenecek mi */
	public static function gizli(string $url, array $ayar = []): bool
	{
		$url = self::ac($url);
		$o = \XF::options();
		if (!($o->tbBgGizle ?? true) || \XF::visitor()->user_id)
		{
			return false;
		}
		$ic = self::ic($url);
		if ($ic && !($o->tbBgGizleIc ?? false))
		{
			return false;
		}
		$h = self::sunucu($url);
		if ($h !== '' && self::listede($h, 'tbBgGizleHaric'))
		{
			return false;
		}
		return !self::bolumHaric($ayar);
	}

	/** Dış bağlantının çıkış sayfası adresi; sayfa gerekmiyorsa null */
	public static function cikis(string $url): ?string
	{
		$o = \XF::options();
		$kim = $o->tbBgCikis ?? 'hepsi';
		$url = self::ac($url);
		if ($kim === 'kapali' || ($kim === 'misafir' && \XF::visitor()->user_id) || !self::gecerli($url) || self::ic($url))
		{
			return null;
		}
		$h = self::sunucu($url);
		if ($h === '' || self::listede($h, 'tbBgCikisHaric'))
		{
			return null;
		}
		return \XF::app()->router('public')->buildLink('canonical:yonlendirme', null, ['to' => base64_encode($url), 'i' => self::imza($url)]);
	}

	/** Çıkış sayfasında gösterilebilecek düzgün bir adres mi */
	public static function gecerli(string $url): bool
	{
		return strlen($url) <= 6000 && preg_match('~^https?://[^\s"<>\x00-\x1f]+$~iu', $url) && self::sunucu($url) !== '';
	}

	/** Mesaja kopyalanmış çıkış sayfası adresini asıl adrese çevirir; boşluk ve ters çizgiyi tarayıcının anladığı hâle getirir */
	public static function ac(string $url): string
	{
		$url = strtr(trim($url), ['\\' => '/', ' ' => '%20']);
		if (strpos($url, 'yonlendirme') !== false && preg_match('~/yonlendirme/?\?(.+)$~', $url, $m) && self::ic($url))
		{
			parse_str(html_entity_decode($m[1]), $g);
			$a = isset($g['to']) && is_string($g['to']) ? base64_decode(strtr($g['to'], ' ', '+'), true) : false;
			if (is_string($a) && self::gecerli($a))
			{
				return $a;
			}
		}
		return $url;
	}

	/** Forumun kendi ürettiği bağlantıyı dışarıdan uydurulandan ayırır */
	public static function imza(string $url): string
	{
		return substr(hash_hmac('sha256', 'tbBaglanti' . $url, \XF::config('globalSalt') . \XF::app()->options()->boardUrl), 0, 16);
	}

	/** Forumun ya da aynı alan adının (blog, alt alan adları) bağlantısı mı */
	public static function ic(string $url): bool
	{
		$h = self::sunucu($url);
		if ($h === '')
		{
			return !preg_match('~^[a-z][a-z0-9+.-]*:|^//~i', $url);
		}
		$k = self::sunucu((string) \XF::options()->boardUrl);
		return $k !== '' && ($h === $k || self::biter($h, $k));
	}

	/** Adresin sunucu adı, küçük harf ve baştaki www. olmadan */
	public static function sunucu(string $url): string
	{
		$h = (string) @parse_url(strtr($url, '\\', '/'), PHP_URL_HOST);
		return preg_replace('~^www\.~', '', strtolower(rtrim($h, '.')));
	}

	protected static function biter(string $h, string $alan): bool
	{
		return substr($h, -strlen($alan) - 1) === '.' . $alan;
	}

	/** Ayardaki satırlarda bu alan adı ya da üst alanı var mı */
	protected static function listede(string $h, string $ayar): bool
	{
		if (!isset(self::$liste[$ayar]))
		{
			$l = [];
			foreach (preg_split('~[\s,]+~', strtolower((string) (\XF::options()->$ayar ?? '')), -1, PREG_SPLIT_NO_EMPTY) AS $s)
			{
				$s = self::sunucu(strpos($s, '://') ? $s : 'http://' . $s);
				if ($s !== '')
				{
					$l[] = $s;
				}
			}
			self::$liste[$ayar] = $l;
		}
		foreach (self::$liste[$ayar] AS $s)
		{
			if ($h === $s || self::biter($h, $s))
			{
				return true;
			}
		}
		return false;
	}

	/** Bağlantı, ayarda hariç tutulan bir bölümdeki mesajda mı */
	protected static function bolumHaric(array $ayar): bool
	{
		$l = array_filter(array_map('intval', explode(',', (string) (\XF::options()->tbBgGizleBolum ?? ''))));
		if (!$l)
		{
			return false;
		}
		$e = $ayar['entity'] ?? null;
		$t = $e instanceof \XF\Entity\Post ? $e->Thread : ($e instanceof \XF\Entity\Thread ? $e : null);
		return $t && in_array((int) $t->node_id, $l, true);
	}
}
