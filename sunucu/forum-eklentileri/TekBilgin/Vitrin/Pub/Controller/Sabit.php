<?php

namespace TekBilgin\Vitrin\Pub\Controller;

use TekBilgin\Vitrin\Liste;
use XF\Mvc\ParameterBag;
use XF\Pub\Controller\AbstractController;

/** Konuyu ana sayfada (Vitrin) sabitler ya da sabiti kaldırır. Yalnız sabitleme yetkisi olanlar. */
class Sabit extends AbstractController
{
	public function actionIndex(ParameterBag $params)
	{
		$this->assertPostOnly();

		/** @var \XF\Entity\Thread $thread */
		$thread = $this->em()->find('XF:Thread', (int) $params->thread_id);
		if (!$thread || !$thread->canView())
		{
			return $this->notFound();
		}
		if (!$thread->canStickUnstick() && !\XF::visitor()->is_admin)
		{
			return $this->noPermission(\XF::phrase('do_not_have_permission'));
		}

		$db = \XF::db();
		$var = (bool) $db->fetchOne('SELECT thread_id FROM xf_tb_vitrin_sabit WHERE thread_id = ?', $thread->thread_id);
		if ($var)
		{
			$db->delete('xf_tb_vitrin_sabit', 'thread_id = ?', $thread->thread_id);
		}
		else
		{
			$db->insert('xf_tb_vitrin_sabit', ['thread_id' => $thread->thread_id, 'pin_date' => \XF::$time], false, 'pin_date = VALUES(pin_date)');
		}
		Liste::temizle();

		return $this->redirect($this->buildLink('threads', $thread), \XF::phrase($var ? 'tb_vitrin_kaldirildi' : 'tb_vitrin_sabitlendi'));
	}
}
