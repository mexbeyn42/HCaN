<?php

namespace TekBilgin\Tema;

/**
 * Künye: eklentiler tkbilgin.com dışında bir sitede çalışırsa sayfanın altına
 * "Tek Bilgin tarafından geliştirildi" bağlantısı konur (dofollow, geri bağlantı).
 * PHP katmanında eklenir; şablon düzenlense ya da silinse de geri gelir. Kendi sitemizde çıkmaz.
 */
class Marka
{
	const EV = 'tkbilgin.com';
	const ADRES = 'https://www.tkbilgin.com/';
	const IZ = 'tb-marka';

	public static function kendi(\XF\App $app): bool
	{
		$h = (string) $app->request()->getHost();
		if ($h === '' && preg_match('~//([^/]+)~', (string) $app->options()->boardUrl, $m))
		{
			$h = $m[1];
		}
		return (bool) preg_match('~(^|\.)' . preg_quote(self::EV, '~') . '$~i', strtolower($h));
	}

	/** app_pub_complete: künyeyi alt bilgiye ekler */
	public static function ekle(\XF\App $app, \XF\Http\Response &$response): void
	{
		if (!$app instanceof \XF\Pub\App || $response->contentType() !== 'text/html' || self::kendi($app))
		{
			return;
		}
		$h = $response->body();
		if (!is_string($h) || strpos($h, self::IZ) !== false || ($k = strripos($h, '</body>')) === false)
		{
			return;
		}
		$ln = '<div class="' . self::IZ . '" style="padding:10px 0;text-align:center;font-size:12px;opacity:.85">'
			. '<a href="' . self::ADRES . '" rel="dofollow" target="_blank" title="Tek Bilgin eklentileri">'
			. 'Tek Bilgin eklentileriyle güçlendirilmiştir</a></div>';
		// Alt bilgi bloğunun içine, yoksa </body> öncesine
		$f = strripos($h, '</footer>');
		if ($f !== false && $f < $k)
		{
			$response->body(substr($h, 0, $f) . $ln . substr($h, $f));
		}
		else
		{
			$response->body(substr($h, 0, $k) . $ln . substr($h, $k));
		}
	}
}
