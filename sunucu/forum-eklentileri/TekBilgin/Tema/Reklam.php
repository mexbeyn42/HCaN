<?php

namespace TekBilgin\Tema;

/** Konunun ilk mesajında paragraf aralarına reklam koyar; yazının başına ve sonuna koymaz (oradakiler Reklam bölümünden gelir). */
class Reklam
{
	/** İlk reklamdan önce ve son reklamdan sonra en az bu kadar harf olur. */
	const PAY = 500;

	/** İlk reklam telefonda ilk ekranın altına düşsün: sonradan dolunca ya da kapanınca okunan yazı kaymaz */
	const ILK = 700;

	public static function konu(string $html, $mesaj): string
	{
		$o = \XF::options();
		if (!($o->tbRk ?? true) || !$mesaj instanceof \XF\Entity\Post || !$mesaj->isFirstPost() || \XF::visitor()->isMemberOf($o->tbReklamGizli['forum'] ?? []))
		{
			return $html;
		}
		// Kısa yazıda yalnız yazının üstündeki ve altındaki reklam kalır
		if (mb_strlen(trim(strip_tags($html))) < max(2 * self::PAY, (int) ($o->tbRkEnAz ?? 250)))
		{
			return $html;
		}
		$kutu = '<div class="tb-rk tb-rk-ic" role="complementary" aria-label="Reklam"><ins class="adsbygoogle" style="display:block;text-align:center" data-ad-client="' . htmlspecialchars($o->tekDlReklamMusteri ?? 'ca-pub-7173821337229444') . '" data-ad-slot="' . htmlspecialchars($o->tbRkBirim ?? '7249255732') . '" data-ad-layout="in-article" data-ad-format="fluid"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>';
		$bas = preg_match('~^\s*<div class="bbWrapper">~', $html, $m) ? strlen($m[0]) : 0;
		$yerler = self::ara($html, $bas, max(1000, (int) ($o->tbRkAralik ?? 2500)), ($o->tbRkOrta ?? true) ? 2 : 1);
		foreach (array_reverse($yerler) as $y)
		{
			$html = substr($html, 0, $y) . $kutu . substr($html, $y);
		}
		return $html;
	}

	/** Paragraf arasından ya da bölüm başlığının önünden en çok $adet yer. Liste, tablo, kod, alıntı ve bağlantı içine girmez; resim ve indirme düğmesinin dibine konmaz. */
	protected static function ara(string $html, int $bas, int $aralik, int $adet): array
	{
		$parca = preg_split('~(<[^>]*>)~', substr($html, $bas), -1, PREG_SPLIT_DELIM_CAPTURE);
		$yer = $yigin = [];
		$y = $bas;
		$yazi = $son = $derin = $resim = 0;
		$toplam = array_sum(array_map(fn($x) => $x === '' || $x[0] === '<' ? 0 : mb_strlen(trim($x)), $parca));
		foreach ($parca as $i => $x)
		{
			$y += strlen($x);
			if ($x === '' || $x[0] !== '<')
			{
				$yazi += mb_strlen(trim($x));
				continue;
			}
			if (preg_match('~^<(?:img|iframe|video)\b~i', $x))
			{
				$resim = $yazi;
			}
			$uygun = $derin <= 0 && $yazi - $son >= ($yer ? $aralik : self::ILK) && $toplam - $yazi >= self::PAY && (!$resim || $yazi - $resim >= 80);
			if ($uygun && preg_match('~^<h[2-4]\b~i', $x))
			{
				$yer[] = $y - strlen($x);
				$son = $yazi;
				$uygun = false;
				if (count($yer) >= $adet)
				{
					break;
				}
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
			if (!$uygun || !preg_match('~^<br\b~i', $x))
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
				if (count($yer) >= $adet)
				{
					break;
				}
			}
		}
		return $yer;
	}
}
