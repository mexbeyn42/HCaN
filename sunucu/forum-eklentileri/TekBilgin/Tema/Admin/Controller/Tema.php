<?php

namespace TekBilgin\Tema\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/** Yönetim menüsündeki kısa yol: varsayılan temanın "Tek Bilgin" ayar sayfasını açar. */
class Tema extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('style');
	}

	public function actionIndex()
	{
		$tema = $this->app->em()->find('XF:Style', $this->options()->defaultStyleId);
		return $this->redirect($this->buildLink('styles/style-properties/group', $tema, ['group' => 'tbTema']), '');
	}
}
