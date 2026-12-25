<?php

namespace TekBilgin\Tema;

/** Konunun ilk mesajında kapak resminin altına (resim yoksa yazının başına), uzun yazıda paragraf aralarına da reklam koyar. */
class Reklam
{
	/** Resimden önce bundan çok yazı varsa o resim kapak sayılmaz. */
	const KAPAK = 400;

	public static function konu(string $html, $mesaj): string
	{
		$o = \XF::options();
		if (!($o->tbRk ?? true) || !$mesaj instanceof \XF\Entity\Post || !$mesaj->isFirstPost() || \XF::visitor()->isMemberOf($o->tbReklamGizli['forum'] ?? []))
		{
			return $html;
		}
		// Çok kısa yazıda yalnız yazının altındaki reklam kalır
		if (mb_strlen(trim(strip_tags($html))) < (int) ($o->tbRkEnAz ?? 250))
		{
			return $html;
		}
		$kutu = '<div class="tb-rk" role="complementary" aria-label="Reklam"><ins class="adsbygoogle" style="display:block;text-align:center" data-ad-client="' . htmlspecialchars($o->tekDlReklamMusteri ?? 'ca-pub-7173821337229444') . '" data-ad-slot="' . htmlspecialchars($o->tbRkBirim ?? '9620149628') . '" data-ad-layout="in-article" data-ad-format="fluid"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>';
		$yerler = [self::yer($html)];
		if ($o->tbRkOrta ?? true)
		{
			$yerler = array_merge($yerler, self::ara($html, $yerler[0], max(1000, (int) ($o->tbRkAralik ?? 2500))));
		}
		foreach (array_reverse($yerler) as $y)
		{
			$html = substr($html, 0, $y) . $kutu . substr($html, $y);
		}
		return $html;
	}

	/** Uzun yazıda paragraf aralarından en çok iki yer. Liste, tablo, kod, alıntı ve bağlantı içine girmez; resim ve indirme düğmesinin dibine konmaz. */
	protected static function ara(string $html, int $bas, int $aralik): array
	{
		$parca = preg_split('~(<[^>]*>)~', substr($html, $bas), -1, PREG_SPLIT_DELIM_CAPTURE);
		$yer = $yigin = [];
		$y = $bas;
		$yazi = $son = $derin = 0;
		$toplam = array_sum(array_map(fn($x) => $x === '' || $x[0] === '<' ? 0 : mb_strlen(trim($x)), $parca));
		foreach ($parca as $i => $x)
		{
			$y += strlen($x);
			if ($x === '' || $x[0] !== '<')
			{
				$yazi += mb_strlen(trim($x));
				continue;
			}
			if (preg_match('~^<(/?)(div|ul|ol|table|blockquote|pre|a|button|details|aside|figure|script|b|i|u|span|h[1-6])\b~i', $x, $m))
			{
				if ($m[1])
				{
					$derin -= array_pop($yigin) ?? 0;
				}
				else
				{
					// Yalnız hizalama yapan kutu engel sayılmaz
					$yigin[] = $k = (int) !preg_match('~^<div style="text-align: ?\w+;?">$~', $x);
					$derin += $k;
				}
				continue;
			}
			if ($derin > 0 || $yazi - $son < $aralik || $toplam - $yazi < 600 || !preg_match('~^<br\b~i', $x))
			{
				continue;
			}
			// Boş satır olmalı ve ardından düz yazı gelmeli
			$once = implode('', array_slice($parca, max(0, $i - 3), min(3, $i)));
			$sonra = implode('', array_slice($parca, $i + 1, 6));
			if (preg_match('~<br\b[^>]*>\s*$~i', $once) && preg_match('~^\s*(?:<(?:b|i|u|span|h[1-6])\b[^>]*>\s*)*[^<\s]~i', $sonra))
			{
				$yer[] = $y;
				$son = $yazi;
				if (count($yer) === 2)
				{
					break;
				}
			}
		}
		return $yer;
	}

	protected static function yer(string $html): int
	{
		$bas = preg_match('~^\s*<div class="bbWrapper">~', $html, $m) ? strlen($m[0]) : 0;
		if (!preg_match('~<img\b[^>]*\bclass="bbImage[^>]*>~', $html, $m, PREG_OFFSET_CAPTURE))
		{
			return $bas;
		}
		$once = substr($html, 0, $m[0][1]);
		if (mb_strlen(trim(strip_tags($once))) > self::KAPAK || preg_match('~<table|bbCodeBlock|bbCodeSpoiler|<[ou]l\b~', $once))
		{
			return $bas;
		}
		$y = $m[0][1] + strlen($m[0][0]);
		// Resmi saran bağlantı ve kutu kapandıktan, varsa satır sonundan sonra
		preg_match('~\G(?:\s*</(?:a|div|span|b|i|u)>)*(?:\s*<br\s*/?>)?~', $html, $k, 0, $y);
		$ara = $k[0] ?? '';
		return str_contains($ara, '</div>') && substr_count($once, '<div') < 2 ? $bas : $y + strlen($ara);
	}
}
