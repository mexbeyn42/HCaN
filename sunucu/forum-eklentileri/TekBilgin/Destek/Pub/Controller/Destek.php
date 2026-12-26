<?php

namespace TekBilgin\Destek\Pub\Controller;

use TekBilgin\Destek\Destek as D;
use XF\Entity\Thread;
use XF\Mvc\ParameterBag;
use XF\Pub\Controller\AbstractController;

/** Konudaki "Çözüldü" ve "Yeniden aç" düğmeleri: konuyu açan üye ve yetkililer */
class Destek extends AbstractController
{
	public function actionIndex()
	{
		return $this->redirect($this->buildLink('forums'));
	}

	public function actionCoz(ParameterBag $params)
	{
		$k = $this->konu($params);
		$m = $this->filter('mesaj', 'uint');
		if ($m && !$this->app->db()->fetchOne("SELECT 1 FROM xf_post WHERE post_id = ? AND thread_id = ? AND message_state = 'visible'", [$m, $k->thread_id]))
		{
			$m = 0;
		}
		D::coz($k, ...$this->kim($k, $m));
		return $this->redirect($this->buildLink('threads', $k));
	}

	public function actionAc(ParameterBag $params)
	{
		$k = $this->konu($params);
		D::ac($k, ...array_slice($this->kim($k), 0, 2));
		return $this->redirect($this->buildLink('threads', $k));
	}

	protected function kim(Thread $k, int $mesaj = 0): array
	{
		$v = \XF::visitor();
		return [$v->user_id === $k->user_id ? 'sahip' : 'yetkili', $v->user_id, $mesaj];
	}

	protected function konu(ParameterBag $params): Thread
	{
		$this->assertPostOnly();
		$k = $this->em()->find('XF:Thread', $params->thread_id, ['Forum', 'Forum.Node']);
		if (!$k || !$k->canView($hata))
		{
			throw $this->exception($this->notFound(\XF::phrase('requested_thread_not_found')));
		}
		if (!D::yetki($k))
		{
			throw $this->exception($this->noPermission());
		}
		return $k;
	}
}
