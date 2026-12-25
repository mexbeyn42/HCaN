<?php

namespace TekBilgin\Tema;

/** Çevrim içi olanların cihazı ve tarayıcısı. Yalnız sunucu belleğinde durur, veri tabanına ve sayfa hızına dokunmaz. */
class Cihaz
{
	const AD = ['android' => 'Android', 'iphone' => 'iPhone', 'ipad' => 'iPad', 'windows' => 'Windows', 'mac' => 'Mac', 'linux' => 'Linux', 'chromeos' => 'Chromebook', 'tv' => 'Televizyon', 'web' => 'Web'];

	public static function tani(string $ua): ?array
	{
		if ($ua === '' || preg_match('~bot|crawl|spider|slurp|preview|lighthouse|headless|curl|wget|python|java/|okhttp|monitor|scan|facebookexternalhit|mediapartners|google-~i', $ua))
		{
			return null;
		}
		$c = 'web';
		foreach (['tv' => 'smart-?tv|\btv\b|bravia|webos|tizen(?!.*mobile)|aft[a-z]{1,3}\b', 'ipad' => 'ipad', 'iphone' => 'iphone|ipod', 'android' => 'android', 'chromeos' => '\bcros\b', 'windows' => 'windows', 'mac' => 'macintosh|mac os x', 'linux' => 'linux|x11'] AS $k => $r)
		{
			if (preg_match("~$r~i", $ua))
			{
				$c = $k;
				break;
			}
		}
		$t = '';
		foreach (['Uygulama' => '; wv\)|tekbilgin', 'Edge' => 'edga?/|edgios/', 'Opera' => 'opr/|opera', 'Samsung İnternet' => 'samsungbrowser', 'Yandex' => 'yabrowser', 'Brave' => 'brave', 'Vivaldi' => 'vivaldi', 'Firefox' => 'firefox|fxios', 'Chrome' => 'chrome|crios', 'Safari' => 'safari'] AS $k => $r)
		{
			if (preg_match("~$r~i", $ua))
			{
				$t = $k;
				break;
			}
		}
		return [$c, $t];
	}

	protected static function acik(): bool
	{
		return PHP_SAPI !== 'cli' && function_exists('apcu_enabled') && apcu_enabled();
	}

	protected static function sure(): int
	{
		return max(5, (int) (\XF::options()->onlineStatusTimeout ?? 15)) * 60;
	}

	protected static function yaz(string $k, ?array $c): void
	{
		// Aynı kişi için dakikada bir yazılır
		if ($c && apcu_add("tbch:y:$k", 1, 60))
		{
			apcu_store("tbch:$k", $c, self::sure());
		}
	}

	/** Ziyaretçi: sayfa önbellekten verilse de sayılır */
	public static function ziyaretci(\XF\App $app): void
	{
		$i = $app->request();
		if (!self::acik() || !str_ends_with((string) $i->getServer('SCRIPT_NAME'), '/index.php') || $i->getCookie('user') || $i->isPost())
		{
			return;
		}
		$ua = (string) $i->getServer('HTTP_USER_AGENT');
		self::yaz('z:' . substr(md5($i->getServer('REMOTE_ADDR') . $ua), 0, 12), self::tani($ua));
	}

	public static function uye(\XF\Entity\User $u): void
	{
		if ($u->user_id && self::acik() && $u->user_id === \XF::visitor()->user_id)
		{
			self::yaz('u:' . $u->user_id, self::tani((string) \XF::app()->request()->getServer('HTTP_USER_AGENT')));
		}
	}

	/** ['kod' => 'android', 'ad' => 'Android · Chrome'] ya da boş */
	public static function bul(int $uye): array
	{
		$c = $uye && self::acik() ? apcu_fetch("tbch:u:$uye") : null;
		return is_array($c) ? ['kod' => $c[0], 'ad' => self::AD[$c[0]] . ($c[1] ? ' · ' . $c[1] : '')] : [];
	}

	/** Cihazlara göre çevrim içi sayısı: çoktan aza, dakikada bir hesaplanır */
	public static function toplam(): array
	{
		if (!self::acik())
		{
			return [];
		}
		$l = apcu_fetch('tbch-toplam', $var);
		if (!$var)
		{
			$l = [];
			foreach (new \APCUIterator('~^tbch:[uz]:~', APC_ITER_VALUE) AS $x)
			{
				$l[$x['value'][0]] = ($l[$x['value'][0]] ?? 0) + 1;
			}
			arsort($l);
			apcu_store('tbch-toplam', $l, 60);
		}
		$r = [];
		foreach ($l AS $k => $n)
		{
			$r[] = ['kod' => $k, 'ad' => self::AD[$k], 'sayi' => $n];
		}
		return $r;
	}
}
