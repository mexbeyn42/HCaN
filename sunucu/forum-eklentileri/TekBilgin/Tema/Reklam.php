<?php

namespace TekBilgin\Tema;

/** Konunun ilk mesajında kapak resminin hemen altına, resim yoksa yazının başına bir reklam koyar. */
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
		$y = self::yer($html);
		return substr($html, 0, $y) . $kutu . substr($html, $y);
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
