<?php

namespace TekBilgin\Kalkan\Captcha;

use XF\Captcha\AbstractCaptcha;
use XF\Template\Templater;
use XF\Util\Ip;

/**
 * "Ben insanım" kutusu: kişi yalnız kutuya dokunur, tarayıcısı arkada küçük bir hesap yapar.
 * Dışarıdan bir hizmet ya da anahtar gerekmez. Ayarlar > Üyelik > doğrulama yöntemi olarak seçilir.
 */
class Insan extends AbstractCaptcha
{
	const ZORLUK = 14;    // özetin başındaki sıfır bit sayısı
	const OMUR = 7200;    // saniye
	const EN_AZ = 2;      // bundan hızlı dolduran insan değildir
	const KULLANIM = 6;   // yanlış doldurulan form yeniden yollanabilsin

	protected function ag(): string
	{
		$ip = (string) $this->app->request()->getIp();
		$p = explode('.', $ip);
		return count($p) === 4 ? "$p[0].$p[1].$p[2]" : substr(bin2hex((string) Ip::stringToBinary($ip, false)), 0, 12);
	}

	protected function imza(string $m): string
	{
		return substr(hash_hmac('sha256', 'tb-insan|' . $m . '|' . $this->ag(), $this->app->config('globalSalt')), 0, 32);
	}

	/** Aynı anahtarın kaç kez görüldüğü; bellek önbelleği yoksa 0 döner, denetim öbür kurallarla sürer. */
	protected function say(string $ad, int $sn): int
	{
		if (!function_exists('apcu_enabled') || !apcu_enabled())
		{
			return 0;
		}
		return (int) apcu_inc('tbk:in:' . $ad, 1, $ok, $sn);
	}

	public function renderInternal(Templater $templater)
	{
		$templater->includeJs(['src' => 'tekbilgin/insan.js']);
		$k = \XF::$time . '.' . bin2hex(random_bytes(8));
		$yenile = htmlspecialchars($this->app->router('public')->buildLink('misc/captcha'));

		return '<div data-xf-init="tb-insan" data-soru="' . $k . '.' . $this->imza($k) . '" data-zorluk="' . self::ZORLUK . '" data-url="' . $yenile . '" style="max-width:340px">'
			. '<label style="display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 14px;border:1px solid rgba(127,137,158,.5);border-radius:8px;cursor:pointer;user-select:none">'
			. '<input type="checkbox" style="width:24px;height:24px;margin:0;flex:none;accent-color:#2b8a3e" />'
			. '<span role="status"><b>Ben insanım</b><br /><small>Kutuya dokun</small></span></label>'
			. '<input type="hidden" name="tb_insan" value="" />'
			. '<noscript>Bu adım için tarayıcında JavaScript açık olmalı.</noscript></div>';
	}

	public function isValid()
	{
		$c = $this->app->request()->filter('tb_insan', 'str');
		if (!preg_match('~^((\d{10})\.[0-9a-f]{16})\.([0-9a-f]{32})\.(\d{1,9})$~D', $c, $m))
		{
			return false;
		}
		$yas = \XF::$time - (int) $m[2];
		if ($yas < self::EN_AZ || $yas > self::OMUR || !hash_equals($this->imza($m[1]), $m[3]))
		{
			return false;
		}
		$h = hash('sha256', "$m[1].$m[3].$m[4]", true);
		if ($h[0] !== "\0" || ord($h[1]) >= (1 << (16 - self::ZORLUK)))
		{
			return false;
		}
		// Bir kutu en çok altı kez, bir ağ saatte en çok otuz kez kullanılabilir.
		return $this->say(md5($m[1]), self::OMUR) <= self::KULLANIM && $this->say('a' . $this->ag(), 3600) <= 30;
	}
}
