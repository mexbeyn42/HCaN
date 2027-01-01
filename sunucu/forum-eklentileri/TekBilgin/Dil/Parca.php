<?php

namespace TekBilgin\Dil;

/**
 * Mesajın HTML'ini satırlara böler. Satır içindeki kalın yazı, bağlantı ve resimler <1>…</1>, <2/> diye numaralanır;
 * böylece cümle bütün hâlde çevrilir. sablon/tb_dil.html içindeki betik aynı bölmeyi sayfada yapar: ikisi birlikte değişmeli.
 */
class Parca
{
	protected const SATIR_ICI = ['b', 'i', 'u', 's', 'strong', 'em', 'span', 'a', 'font', 'sub', 'sup', 'small', 'mark', 'time', 'img', 'svg', 'del', 'ins'];
	protected const ATLA = ['script', 'style', 'pre', 'code', 'textarea', 'iframe', 'video', 'audio', 'noscript', 'template', 'button', 'svg', 'select'];

	/** @return string[] */
	public static function bol(string $html): array
	{
		$d = new \DOMDocument();
		$eski = libxml_use_internal_errors(true);
		$d->loadHTML('<?xml encoding="utf-8"?><html><body>' . $html . '</body></html>', LIBXML_NOERROR | LIBXML_NOWARNING);
		libxml_clear_errors();
		libxml_use_internal_errors($eski);
		$l = [];
		if ($g = $d->getElementsByTagName('body')->item(0))
		{
			self::gez($g, $l);
		}
		return array_values(array_unique($l));
	}

	protected static function gez(\DOMNode $n, array &$l): void
	{
		$s = [];
		$bitir = function () use (&$s, &$l)
		{
			$no = 0;
			$t = '';
			foreach ($s AS $c)
			{
				$t .= self::yaz($c, $no);
			}
			$t = self::duz($t);
			if (self::cevrilir($t))
			{
				$l[] = $t;
			}
			$s = [];
		};
		foreach (iterator_to_array($n->childNodes) AS $c)
		{
			if ($c instanceof \DOMText)
			{
				$s[] = $c;
			}
			else if ($c instanceof \DOMElement)
			{
				if (self::yok($c))
				{
					continue;
				}
				if (self::satirIci($c))
				{
					$s[] = $c;
					continue;
				}
				$bitir();
				if (!self::atla($c))
				{
					self::gez($c, $l);
				}
			}
		}
		$bitir();
	}

	protected static function sinif(\DOMElement $e, string $ad): bool
	{
		return str_contains(' ' . preg_replace('~\s+~', ' ', $e->getAttribute('class')) . ' ', " $ad ");
	}

	/** Sayfa açılınca betiğin eklediği düğme: hiç yokmuş gibi */
	protected static function yok(\DOMElement $e): bool
	{
		return self::sinif($e, 'lbContainer-zoomer');
	}

	protected static function atla(\DOMElement $e): bool
	{
		return in_array(strtolower($e->nodeName), self::ATLA, true) || self::sinif($e, 'tb-rk') || self::sinif($e, 'bbCodeBlock--code') || self::sinif($e, 'adsbygoogle');
	}

	protected static function satirIci(\DOMElement $e): bool
	{
		if (!in_array(strtolower($e->nodeName), self::SATIR_ICI, true) || self::sinif($e, 'adsbygoogle'))
		{
			return false;
		}
		foreach ($e->getElementsByTagName('*') AS $x)
		{
			if (!in_array(strtolower($x->nodeName), self::SATIR_ICI, true) && !($x->parentNode && self::svgde($x)) && !self::yok($x))
			{
				return false;
			}
		}
		return true;
	}

	protected static function svgde(\DOMNode $x): bool
	{
		while ($x = $x->parentNode)
		{
			if (strtolower($x->nodeName) === 'svg')
			{
				return true;
			}
		}
		return false;
	}

	protected static function yaz(\DOMNode $c, int &$no): string
	{
		if ($c instanceof \DOMText)
		{
			return strtr($c->nodeValue, ['<' => '‹', '>' => '›']);
		}
		if (!$c instanceof \DOMElement || self::yok($c))
		{
			return '';
		}
		$n = ++$no;
		if (in_array(strtolower($c->nodeName), ['img', 'svg'], true) || self::duz($c->textContent) === '')
		{
			return "<$n/>";
		}
		$t = '';
		foreach ($c->childNodes AS $x)
		{
			$t .= self::yaz($x, $no);
		}
		return "<$n>$t</$n>";
	}

	public static function duz(string $t): string
	{
		return trim(preg_replace('~[\s\x{00a0}\x{200b}\x{feff}]+~u', ' ', $t) ?? '');
	}

	public static function cevrilir(string $t): bool
	{
		$y = trim(preg_replace('~</?\d+/?>~', '', $t));
		return (bool) preg_match('~\p{L}{2}~u', $y) && !preg_match('~^\S*(?:://|www\.|[\w-]+\.[a-z0-9]{2,5}$)\S*$~iu', $y);
	}
}
