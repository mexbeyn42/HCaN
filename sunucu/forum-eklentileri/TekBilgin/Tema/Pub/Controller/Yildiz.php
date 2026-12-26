<?php

namespace TekBilgin\Tema\Pub\Controller;

use TekBilgin\Tema\Uye;
use XF\Mvc\ParameterBag;
use XF\Pub\Controller\AbstractController;

/** Üyeye yıldız verir ya da kaldırır. Yalnız yöneticiler. */
class Yildiz extends AbstractController
{
	public function actionIndex(ParameterBag $params)
	{
		$this->assertPostOnly();
		if (!\XF::visitor()->is_admin)
		{
			return $this->noPermission();
		}
		$u = $this->assertRecordExists('XF:User', (int) $params->user_id);
		Uye::yildizVer($u->user_id, $this->filter('sayi', 'uint'), \XF::visitor()->user_id);
		// Ziyaretçiye hazır saklanan sayfalarda da görünsün
		$c = $this->app()->cache('page', false);
		$c && $c->deleteAll();

		return $this->redirect($this->buildLink('members', $u));
	}
}
