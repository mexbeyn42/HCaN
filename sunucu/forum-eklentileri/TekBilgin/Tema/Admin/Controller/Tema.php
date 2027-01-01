<?php

namespace TekBilgin\Tema\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/** Yönetim menüsündeki kısa yollar: varsayılan temanın "Tek Bilgin" ayar sayfalarını açar. */
class Tema extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('style');
	}

	public function actionIndex()
	{
		return $this->ac('tbTema');
	}

	public function actionOnek()
	{
		return $this->ac('tbOnek');
	}

	public function actionKutu()
	{
		return $this->ac('tbKutu');
	}

	protected function ac(string $grup)
	{
		$tema = $this->app->em()->find('XF:Style', $this->options()->defaultStyleId);
		return $this->redirect($this->buildLink('styles/style-properties/group', $tema, ['group' => $grup]), '');
	}
}
