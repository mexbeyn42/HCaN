<?php

namespace TekBilgin\Tema;

/** Sayfa altındaki sosyal bağlantılar ve sütunlar: yönetimdeki metin kutularından okunur, sorgu yapmaz. */
class Alt
{
	const AG = ['x' => 'X', 'ig' => 'Instagram', 'fb' => 'Facebook', 'pn' => 'Pinterest', 'yt' => 'YouTube', 'tg' => 'Telegram', 'wa' => 'WhatsApp', 'dc' => 'Discord', 'tt' => 'TikTok'];

	public static function getir(): array
	{
		$o = \XF::options();
		$r = ['sosyal' => [], 'sutun' => []];
		foreach (preg_split('~\R~', (string) ($o->tbAltSosyal ?? '')) AS $s)
		{
			[$k, $u] = array_map('trim', explode('|', $s, 2)) + ['', ''];
			if (preg_match('~^https?://~i', $u))
			{
				$r['sosyal'][] = ['k' => $k, 'ad' => self::AG[$k] ?? $k, 'u' => $u];
			}
		}
		$n = -1;
		foreach (preg_split('~\R~', (string) ($o->tbAltListe ?? '')) AS $s)
		{
			$s = trim($s);
			if ($s !== '' && $s[0] === '#')
			{
				$r['sutun'][++$n] = ['ad' => trim($s, "# \t"), 'l' => []];
				continue;
			}
			[$ad, $u] = array_map('trim', explode('|', $s, 2)) + ['', ''];
			$u = self::adres($u);
			if ($n >= 0 && $ad !== '' && $u !== '')
			{
				$r['sutun'][$n]['l'][] = ['ad' => $ad, 'u' => $u];
			}
		}
		$r['sutun'] = array_filter($r['sutun'], fn($x) => $x['l']);
		return $r;
	}

	/** {kurallar} gibi kısa adlar forumun kendi adresine çevrilir */
	protected static function adres(string $u): string
	{
		$b = fn(string $l, $d = null) => \XF::app()->router('public')->buildLink($l, $d);
		switch ($u)
		{
			case '{kurallar}': return (string) \XF::app()->container('tosUrl');
			case '{gizlilik}': return (string) \XF::app()->container('privacyPolicyUrl');
			case '{cerezler}': return $b('help/cookies');
			case '{yardim}': return $b('help');
			case '{iletisim}': return $b('misc/contact');
			case '{rss}': return $b('forums/index.rss', '-');
		}
		return preg_match('~^(?:https?://|/(?!/))~i', $u) ? $u : '';
	}
}
