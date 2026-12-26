<?php

namespace TekBilgin\Tema\XF\Pub\Controller;

use XF\Repository\PreRegActionRepository;

class RegisterController extends XFCP_RegisterController
{
	/** Üye olan kişi teşekkür sayfasında beklemez, doğrudan ana sayfaya gider. Üye olmadan yazdığı mesaj varsa XenForo'nun sayfası kalır. */
	public function actionComplete()
	{
		$v = \XF::visitor();
		if ($v->user_id && !$this->repository(PreRegActionRepository::class)->getActionByUser($v->user_id))
		{
			return $this->redirect($this->buildLink('forums'), '');
		}
		return parent::actionComplete();
	}
}
