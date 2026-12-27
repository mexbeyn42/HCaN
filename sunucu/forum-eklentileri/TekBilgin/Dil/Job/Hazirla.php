<?php

namespace TekBilgin\Dil\Job;

use TekBilgin\Dil\Cevir;
use TekBilgin\Dil\Listener;
use XF\Job\AbstractJob;

class Hazirla extends AbstractJob
{
	protected $defaultData = ['id' => 0];

	public function run($maxRunTime)
	{
		$id = (int) $this->data['id'];
		$p = \XF::em()->find('XF:Post', $id, ['Thread', 'Thread.User', 'Thread.Forum']);
		$gun = (int) \XF::db()->fetchOne('SELECT COUNT(*) FROM xf_tb_dil WHERE tarih >= ?', time() - 86400);
		// Aynı kilit: o sırada English'e basan kişi ikinci bir çeviri başlatmaz, bunu bekler
		if ($p && Listener::uygun($p) && $gun < max(1, (int) (\XF::options()->tbDlGunluk ?? 200)) && apcu_add("tbdil:$id", 1, 60))
		{
			try
			{
				Cevir::yap($p);
			}
			finally
			{
				apcu_delete("tbdil:$id");
			}
		}
		return $this->complete();
	}

	public function getStatusMessage()
	{
		return 'Tek Dil...';
	}

	public function canCancel()
	{
		return true;
	}

	public function canTriggerByChoice()
	{
		return false;
	}
}
