<?php

namespace TekBilgin\Kalkan\Captcha;

use XF\Captcha\AbstractCaptcha;
use XF\Template\Templater;
use XF\Util\Ip;

/**
 * İnsan doğrulaması: "Ben insanım" kutusuna dokununca tarayıcı küçük bir hesap yapar, ayrıca kişi resimdeki beş rakamı yazar.
 * İkisi tema özelliklerinden ayrı ayrı kapatılır (tbUyeKutu, tbUyeKod); kod kapalıysa kutu her zaman çıkar.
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

	/** Ayar her zaman ana temadan okunur: form gönderilirken sayfanın teması henüz yüklü olmayabilir */
	protected function ayar(string $ad): bool
	{
		return (bool) ($this->app->style((int) $this->app->options()->defaultStyleId)->getProperty($ad, true) ?? true);
	}

	protected function kodVar(): bool
	{
		return function_exists('imagettftext') && $this->ayar('tbUyeKod');
	}

	/** Rakamlar sorudan gizli anahtarla türer; sayfaya yalnız resmi gider */
	protected function kod(string $soru): string
	{
		$h = hash_hmac('sha256', 'tb-kod|' . $soru . '|' . $this->ag(), $this->app->config('globalSalt'), true);
		$k = '';
		for ($i = 0; $i < 5; $i++)
		{
			$k .= '23456789'[ord($h[$i]) & 7];
		}
		return $k;
	}

	/** Eğik rakamlar, üstünden geçen çizgiler ve dalga: gözle kolay, programla zor */
	protected function resim(string $kod): string
	{
		$g = 280;
		$y = 96;
		$a = imagecreatetruecolor($g, $y);
		imagefill($a, 0, 0, imagecolorallocate($a, 238, 247, 251));
		for ($i = 0; $i < 90; $i++)
		{
			$b = random_int(2, 5);
			imagefilledellipse($a, random_int(0, $g), random_int(0, $y), $b, $b, imagecolorallocate($a, random_int(140, 200), random_int(180, 215), random_int(195, 225)));
		}
		$x = random_int(14, 26);
		foreach (str_split($kod) AS $r)
		{
			imagettftext($a, random_int(38, 47), random_int(-20, 20), $x, random_int(60, 74), imagecolorallocate($a, random_int(12, 45), random_int(30, 70), random_int(70, 110)), __DIR__ . '/yazi.ttf', $r);
			$x += random_int(44, 51);
		}
		imagesetthickness($a, 3);
		for ($c = 0; $c < 3; $c++)
		{
			$renk = imagecolorallocate($a, random_int(40, 90), random_int(110, 150), random_int(140, 170));
			$o = random_int(24, 72);
			$s = random_int(8, 18);
			$f = random_int(0, 60) / 10;
			for ($i = 0; $i < $g; $i += 4)
			{
				imageline($a, $i, (int) ($o + $s * sin($i / 38 + $f)), $i + 4, (int) ($o + $s * sin(($i + 4) / 38 + $f)), $renk);
			}
		}
		$z = imagecreatetruecolor($g, $y);
		imagefill($z, 0, 0, imagecolorallocate($z, 238, 247, 251));
		$f = random_int(0, 60) / 10;
		$b = random_int(30, 44);
		for ($i = 0; $i < $g; $i++)
		{
			imagecopy($z, $a, $i, (int) (5 * sin($i / $b + $f)), $i, 0, 1, $y);
		}
		ob_start();
		imagewebp($z, null, 70);
		return 'data:image/webp;base64,' . base64_encode((string) ob_get_clean());
	}

	public function renderInternal(Templater $templater)
	{
		$templater->includeJs(['src' => 'tekbilgin/tek-insan.js']);
		$k = \XF::$time . '.' . bin2hex(random_bytes(8));
		$yenile = htmlspecialchars($this->app->router('public')->buildLink('misc/captcha'));

		$templater->includeCss('public:tb_giris.less');
		$kod = $this->kodVar();
		$h = '<div class="tbi" data-xf-init="tb-insan" data-soru="' . $k . '.' . $this->imza($k) . '" data-zorluk="' . self::ZORLUK . '" data-url="' . $yenile . '">';
		if ($kod)
		{
			$h .= '<div class="tbi-k"><img src="' . $this->resim($this->kod($k)) . '" width="140" height="48" alt="Beş rakamlı güvenlik kodu" />'
				. '<button type="button" title="Başka kod göster" aria-label="Başka kod göster"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg></button>'
				. '<input type="text" class="input" name="tb_kod" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" placeholder="Güvenlik kodu" aria-label="Resimdeki beş rakam" /></div>'
				. '<small class="tbi-d" role="status">Resimdeki beş rakamı yazın.</small>';
		}
		if (!$kod || $this->ayar('tbUyeKutu'))
		{
			$h .= '<label class="tbi-i"><input type="checkbox" /><span class="tbi-t" aria-hidden="true"></span>'
				. '<span class="tbi-y" role="status"><b>Ben insanım</b><small>Kutuya dokunun</small></span>'
				. '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg></label>';
		}
		return $h . '<input type="hidden" name="tb_insan" value="" /><noscript>Bu adım için tarayıcıda JavaScript açık olmalı.</noscript></div>';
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
		if ($this->kodVar() && !hash_equals($this->kod($m[1]), preg_replace('~\D~', '', $this->app->request()->filter('tb_kod', 'str'))))
		{
			// Yanlış denemeler de sayılır; aynı resme en çok altı, bir ağa saatte otuz deneme hakkı var
			$this->say(md5($m[1]), self::OMUR);
			$this->say('a' . $this->ag(), 3600);
			return false;
		}
		// Bir kutu en çok altı kez, bir ağ saatte en çok otuz kez kullanılabilir.
		return $this->say(md5($m[1]), self::OMUR) <= self::KULLANIM && $this->say('a' . $this->ag(), 3600) <= 30;
	}
}
