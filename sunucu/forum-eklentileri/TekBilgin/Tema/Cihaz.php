<?php

namespace TekBilgin\Tema;

/**
 * Çevrim içi olanların cihazı (yalnız sunucu belleğinde) ve üyenin son girişindeki tarayıcı, işletim sistemi, ülke (xf_tb_cihaz).
 * Tabloya yalnız üçünden biri değişince yazılır; IP saklanmaz. Ülke sunucudaki ulke4.bin'den bulunur, dışarıya sorulmaz.
 */
class Cihaz
{
	const AD = ['android' => 'Android', 'iphone' => 'iPhone', 'ipad' => 'iPad', 'windows' => 'Windows', 'mac' => 'Mac', 'linux' => 'Linux', 'chromeos' => 'Chromebook', 'tv' => 'Televizyon', 'web' => 'Web'];
	const TARAYICI = ['Uygulama' => 'uygulama', 'Edge' => 'edge', 'Opera' => 'opera', 'Samsung İnternet' => 'samsung', 'Yandex' => 'yandex', 'UC Browser' => 'uc', 'Brave' => 'brave', 'Vivaldi' => 'vivaldi', 'Firefox' => 'firefox', 'Chrome' => 'chrome', 'Safari' => 'safari'];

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
		foreach (['Uygulama' => '; wv\)|tekbilgin', 'Edge' => 'edga?/|edgios/', 'Opera' => 'opr/|opera', 'Samsung İnternet' => 'samsungbrowser', 'Yandex' => 'yabrowser', 'UC Browser' => 'ucbrowser|ucweb', 'Brave' => 'brave', 'Vivaldi' => 'vivaldi', 'Firefox' => 'firefox|fxios', 'Chrome' => 'chrome|crios', 'Safari' => 'safari'] AS $k => $r)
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

	protected static function yaz(string $k, ?array $c): bool
	{
		// Aynı kişi için dakikada bir yazılır
		if ($c && apcu_add("tbch:y:$k", 1, 60))
		{
			apcu_store("tbch:$k", $c, self::sure());
			return true;
		}
		return false;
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
			$i = \XF::app()->request();
			$c = self::tani((string) $i->getServer('HTTP_USER_AGENT'));
			if (self::yaz('u:' . $u->user_id, $c) && !empty(\XF::options()->tbCihazSon))
			{
				self::sonYaz($u->user_id, [$c[0], self::TARAYICI[$c[1]] ?? 'web', self::ulke((string) $i->getIp())]);
			}
		}
	}

	/** IPv4 adresinin ülkesi (TR gibi) ya da boş. Dosya: 4 bayt başlangıç adresi + 2 bayt ülke, sıralı; ikili arama 19 adım. */
	public static function ulke(string $ip): string
	{
		$n = ip2long($ip);
		$f = $n === false ? false : @fopen(__DIR__ . '/ulke4.bin', 'rb');
		if (!$f)
		{
			return '';
		}
		$a = 0;
		$z = intdiv(fstat($f)['size'], 6) - 1;
		$u = '';
		while ($a <= $z)
		{
			$o = ($a + $z) >> 1;
			fseek($f, $o * 6);
			$k = fread($f, 6);
			if (unpack('N', $k)[1] <= $n)
			{
				$u = substr($k, 4);
				$a = $o + 1;
			}
			else
			{
				$z = $o - 1;
			}
		}
		fclose($f);
		return preg_match('~^(?!AP|ZZ|XX)[A-Z]{2}$~', $u) ? $u : '';
	}

	protected static function sonYaz(int $uye, array $y): void
	{
		$e = self::sonOku($uye);
		$y[2] = $y[2] ?: ($e[2] ?? '');
		if ($y !== $e)
		{
			\XF::db()->insert('xf_tb_cihaz', ['user_id' => $uye, 'isletim' => $y[0], 'tarayici' => $y[1], 'ulke' => $y[2]], false, 'isletim = VALUES(isletim), tarayici = VALUES(tarayici), ulke = VALUES(ulke)');
			apcu_store("tbch-son:$uye", $y, 86400);
		}
	}

	public static function sil(int $uye): void
	{
		\XF::db()->delete('xf_tb_cihaz', 'user_id = ?', $uye);
		if (self::acik())
		{
			apcu_delete(["tbch-son:$uye", "tbch:u:$uye"]);
		}
	}

	/** [işletim, tarayıcı, ülke] ya da boş; bir gün sunucu belleğinde durur */
	protected static function sonOku(int $uye): array
	{
		static $l = [];
		if (!isset($l[$uye]))
		{
			$acik = self::acik();
			$c = $acik ? apcu_fetch("tbch-son:$uye") : false;
			if (!is_array($c))
			{
				$s = \XF::db()->fetchRow('SELECT isletim, tarayici, ulke FROM xf_tb_cihaz WHERE user_id = ?', $uye);
				$c = $s ? array_values($s) : [];
				$acik && apcu_store("tbch-son:$uye", $c, 86400);
			}
			$l[$uye] = $c;
		}
		return $l[$uye];
	}

	/** Son girişin simgeleri: [['dosya' => 't-chrome', 'ad' => 'Chrome'], ...]. Çevrim içi durumunu gizleyen üyeninki yalnız kendine ve yetkiliye görünür. */
	public static function son($u): array
	{
		$v = \XF::visitor();
		if (!($u instanceof \XF\Entity\User) || !$u->user_id || (!$u->visible && $v->user_id !== $u->user_id && !$v->canBypassUserPrivacy()) || !($c = self::sonOku($u->user_id)))
		{
			return [];
		}
		$r = [['dosya' => 't-' . $c[1], 'ad' => array_search($c[1], self::TARAYICI, true) ?: 'Web tarayıcısı'], ['dosya' => 's-' . $c[0], 'ad' => self::AD[$c[0]] ?? 'Web']];
		if ($c[2])
		{
			$r[] = ['dosya' => 'u-' . strtolower($c[2]), 'ad' => class_exists('Locale') ? \Locale::getDisplayRegion('-' . $c[2], 'tr') : $c[2]];
		}
		return $r;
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

	/** Arama motorları: XenForo robot adı => [simge, görünen ad, renk, koyu temada açılsın mı]. Reklam ve denetim robotları sayılmaz. */
	const ROBOT = [
		'google' => ['google', 'Google', '#4285f4'], 'google-inspectiontool' => ['google', 'Google', '#4285f4'], 'google-other' => ['google', 'Google', '#4285f4'],
		'bing' => ['bing', 'Bing', '#0c8484'], 'msnbot' => ['bing', 'Bing', '#0c8484'],
		'yandex' => ['yandex', 'Yandex', '#fc3f1d'], 'baidu' => ['baidu', 'Baidu', '#2932e1', 1], 'yahoo' => ['yahoo', 'Yahoo', '#6001d2', 1],
		'duckduckgo' => ['duckduckgo', 'DuckDuckGo', '#de5833'], 'duckduckgo-assist' => ['duckduckgo', 'DuckDuckGo', '#de5833'],
		'applebot' => ['apple', 'Apple', '#111111', 1], 'petalsearch' => ['huawei', 'Petal', '#e2001a'], 'sogou' => ['sogou', 'Sogou', '#fb6022'],
		'perplexity' => ['perplexity', 'Perplexity', '#1b8a9b'], 'perplexity-user' => ['perplexity', 'Perplexity', '#1b8a9b'],
		'openai-search' => ['openai', 'ChatGPT', '#0f7a5f'], 'openai-chatgpt' => ['openai', 'ChatGPT', '#0f7a5f'],
		'anthropic-search' => ['anthropic', 'Claude', '#c15f3c'], 'anthropic-user' => ['anthropic', 'Claude', '#c15f3c'],
	];

	/** Son bir saatte forumu gezen arama motorları, çoktan aza; iki dakikada bir hesaplanır */
	public static function robotlar(): array
	{
		$l = self::acik() ? apcu_fetch('tbch-robot') : false;
		if (!is_array($l))
		{
			$l = [];
			foreach (\XF::db()->fetchPairs("SELECT robot_key, COUNT(*) FROM xf_session_activity WHERE user_id = 0 AND robot_key <> '' AND view_date > ? GROUP BY robot_key", \XF::$time - 3600) AS $k => $n)
			{
				if ($r = self::ROBOT[$k] ?? null)
				{
					$l[$r[0]] = ['kod' => $r[0], 'ad' => $r[1], 'renk' => $r[2], 'sinif' => empty($r[3]) ? '' : 'k', 'sayi' => ($l[$r[0]]['sayi'] ?? 0) + $n];
				}
			}
			usort($l, fn($a, $b) => $b['sayi'] <=> $a['sayi']);
			self::acik() && apcu_store('tbch-robot', $l, 120);
		}
		return $l;
	}

	/** Çevrim içi sayısı cihaz sayılarının toplamıyla aynıdır: botlar girmez, önbellekten açılan sayfalar girer. Bellek boşsa XenForo'nun sayısı kalır. */
	public static function cevrim(array $s): array
	{
		$t = array_sum(array_column(self::toplam(), 'sayi'));
		$u = (int) ($s['members'] ?? 0);
		return $t > $u ? ['total' => $t, 'members' => $u, 'guests' => $t - $u] + $s : $s;
	}
}
