<?php

namespace TekBilgin\Tarih\Job;

use TekBilgin\Tarih\Gun;
use XF\Job\AbstractJob;

/** Her çalışmada tek adım: seç, yaz, yayınla. Durum tabloda tutulur; iş yarıda kesilse de kaldığı yerden sürer. */
class Is extends AbstractJob
{
	protected $defaultData = ['gun' => ''];

	public function run($maxRunTime)
	{
		return Gun::ilerle((string) $this->data['gun']) ? $this->resume() : $this->complete();
	}

	public function getStatusMessage()
	{
		return 'Tek Tarihte Bugün...';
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
