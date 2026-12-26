<?php

namespace TekBilgin\Bot\Job;

use TekBilgin\Bot\Islem;
use XF\Job\AbstractJob;

/** Her çalışmada tek aşama yapar: konu seç, yaz, denetle, aç. */
class Hazirla extends AbstractJob
{
	protected $defaultData = ['dilim' => null, 'is' => 0];

	public function run($maxRunTime)
	{
		$db = $this->app->db();
		if ($this->data['dilim'] !== null && !$this->data['is'])
		{
			$this->data['is'] = Islem::sec((int) $this->data['dilim']);
			$this->data['dilim'] = null;
			return $this->data['is'] ? $this->resume() : $this->complete();
		}
		$is = $db->fetchRow("SELECT * FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') AND sonraki <= ? ORDER BY is_id LIMIT 1", \XF::$time);
		if (!$is)
		{
			return $this->complete();
		}
		// Bekleyen başka iş varsa sıradaki çalışmada o alınır; ertelenen işin saati ileri atıldığı için döngü olmaz
		Islem::ilerle($is);
		return $this->resume();
	}

	public function getStatusMessage()
	{
		return 'Konu hazırlanıyor...';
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
