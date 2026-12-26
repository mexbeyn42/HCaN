<?php

namespace TekBilgin\Asistan\Job;

use TekBilgin\Asistan\Cevap;
use XF\Job\AbstractJob;

class Is extends AbstractJob
{
	protected $defaultData = ['id' => 0];

	public function run($maxRunTime)
	{
		$bekle = Cevap::isle((int) $this->data['id']);
		if ($bekle)
		{
			$sonuc = $this->resume();
			$sonuc->continueDate = time() + $bekle;
			return $sonuc;
		}
		return $this->complete();
	}

	public function getStatusMessage()
	{
		return 'Tek Asistan...';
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
