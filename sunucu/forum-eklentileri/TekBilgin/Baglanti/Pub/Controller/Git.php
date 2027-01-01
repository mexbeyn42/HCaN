<?php

namespace TekBilgin\Baglanti\Pub\Controller;

use TekBilgin\Baglanti\Baglanti;
use XF\Pub\Controller\AbstractController;

/** Çıkış sayfası. Eski /yonlendirme/?to=… adresleri de çalışır; imzasız adres kendiliğinden açılmaz, ziyaretçi düğmeye basar. */
class Git extends AbstractController
{
	public function actionIndex()
	{
		$url = base64_decode(strtr($this->filter('to', 'str'), ' ', '+'), true);
		$url = is_string($url) ? Baglanti::ac($url) : '';
		if (!Baglanti::gecerli($url))
		{
			return $this->error('Bağlantı geçerli değil.', 400);
		}
		if (Baglanti::ic($url))
		{
			return $this->redirect($url);
		}
		$o = $this->options();
		$imzali = hash_equals(Baglanti::imza($url), $this->filter('i', 'str'));
		$c = $this->app->response();
		$c->header('X-Robots-Tag', 'noindex, nofollow', true);
		$c->header('Referrer-Policy', 'strict-origin-when-cross-origin', true);
		$v = $this->view('TekBilgin\Baglanti:Git', 'tb_baglanti', [
			'url' => $url,
			'sunucu' => Baglanti::sunucu($url),
			'sifreli' => stripos($url, 'https://') === 0,
			'sure' => $imzali ? max(0, min(60, (int) ($o->tbBgSure ?? 6))) : 0,
			'imzali' => $imzali,
		]);
		$v->setPageParam('noIndex', true);
		return $v;
	}

	public function assertViewingPermissions($action)
	{
	}

	public static function getActivityDetails(array $activities)
	{
		return 'Dış bağlantıya bakıyor';
	}
}
