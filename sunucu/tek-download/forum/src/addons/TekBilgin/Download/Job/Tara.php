<?php

namespace TekBilgin\Download\Job;

use TekBilgin\Download\Tarayici;
use XF\Job\AbstractJob;

class Tara extends AbstractJob
{
	public function run($maxRunTime)
	{
		if (!Tarayici::adim())
		{
			return $this->complete();
		}
		// Ücretsiz sınır dakikada 4 istek: bir dosya en çok üç istek harcar.
		$r = $this->resume();
		// Parmak izi bekleyen dosya varken hakkın yenilenmesi beklenmez.
		$r->continueDate = \XF::$time + (Tarayici::izBekliyor() ? 45 : max(30, Tarayici::vt()->kalan()));
		return $r;
	}

	public function getStatusMessage()
	{
		return 'Tek Download: VirusTotal';
	}

	public function canCancel()
	{
		return false;
	}

	public function canTriggerByChoice()
	{
		return false;
	}
}
