<?php

namespace TekBilgin\Simge\Admin\Controller;

use TekBilgin\Simge\Simge as Cozucu;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/** Bütün bölümlerin simgeleri tek sayfada */
class Simge extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('node');
	}

	public function actionIndex()
	{
		$repo = $this->repository('XF:Node');
		return $this->view('TekBilgin\Simge:Liste', 'tb_simge_yonet', [
			'agac' => $repo->createNodeTree($repo->getFullNodeList()),
			'galeri' => Cozucu::galeri(),
			'tema' => $this->em()->find('XF:Style', $this->options()->defaultStyleId),
		]);
	}

	public function actionKaydet()
	{
		$this->assertPostOnly();
		$l = $this->filter('simge', 'array-str');
		$form = $this->formAction();
		foreach ($this->em()->findByIds('XF:Node', array_map('intval', array_keys($l))) AS $i => $node)
		{
			if (trim($l[$i]) === $node->tb_simge)
			{
				continue;
			}
			$d = Cozucu::denetle($l[$i]);
			if ($d === null)
			{
				return $this->error($node->title . ': resim adresi, "fa-star" gibi bir simge adı ya da en çok 4 harf yazılabilir.');
			}
			$form->basicEntitySave($node, ['tb_simge' => $d]);
		}
		$form->run();
		Cozucu::paketle(...array_values($l));
		return $this->redirect($this->buildLink('tb-simge'));
	}
}
