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
		// Aynı kilit: o sırada English'e basan kişi ikinci bir çeviri başlatmaz, bunu bekler
		if ($p && Listener::uygun($p) && Cevir::gunluk() < max(1, (int) (\XF::options()->tbDlGunluk ?? 200)) && apcu_add("tbdil:$id", 1, 90))
		{
			try
			{
				Cevir::$arka = true;
				Cevir::yap($p);
			}
			finally
			{
				Cevir::$arka = false;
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
