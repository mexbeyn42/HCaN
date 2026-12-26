<?php

namespace TekBilgin\Vitrin\Pub\Controller;

use TekBilgin\Vitrin\Liste;
use XF\Mvc\ParameterBag;
use XF\Pub\Controller\AbstractController;

/** Tıklanan sekmenin satırlarını verir. */
class Sekme extends AbstractController
{
	/** Yalnız okunan bir liste; uzun süre açık kalan ya da ikinci sekmede açılan sayfada eskiyen güvenlik kodu listeyi engellemesin. */
	public function checkCsrfIfNeeded($action, ParameterBag $params)
	{
	}

	public function actionIndex(ParameterBag $params)
	{
		if (!$this->request->isXhr())
		{
			return $this->redirectPermanently($this->buildLink('forums'));
		}
		$s = Liste::acik() ? (Liste::sekmeler()[(int) $params->sekme_id] ?? null) : null;
		if (!$s)
		{
			return $this->notFound();
		}
		return $this->view('TekBilgin\Vitrin:Sekme', 'tb_vitrin_yanit', ['s' => $s, 'l' => Liste::satirlar($s)]);
	}
}
