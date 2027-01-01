<?php

namespace TekBilgin\Panel\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Panel extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('viewLogs');
	}

	public function actionIndex()
	{
		return $this->view('TekBilgin\Panel:Index', 'tb_panel_index', []);
	}

	/** Paneldeki canlı kutunun 5 saniyede bir istediği küçük yanıt */
	public function actionCanli()
	{
		$this->setResponseType('json');
		$v = $this->view();
		$v->setJsonParams(\TekBilgin\Panel\Olcer::var() ? \TekBilgin\Panel\Olcer::canli() : []);
		return $v;
	}
}
