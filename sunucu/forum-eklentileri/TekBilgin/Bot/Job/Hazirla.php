<?php

namespace TekBilgin\Bot\Job;

use TekBilgin\Bot\Cron;
use TekBilgin\Bot\Islem;
use XF\Job\AbstractJob;

/** Her çalışmada tek aşama yapar: konu seç, yaz, denetle, aç. */
class Hazirla extends AbstractJob
{
	protected $defaultData = ['is' => 0];

	public function run($maxRunTime)
	{
		$db = $this->app->db();
		$is = $db->fetchRow("SELECT * FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') AND sonraki <= ? ORDER BY asama = 'yayinla' DESC, is_id LIMIT 1", \XF::$time);
		if (!$is)
		{
			if (!Cron::gerek())
			{
				return $this->complete();
			}
			if (Islem::sec())
			{
				return $this->resume();
			}
			Cron::dinlen(Islem::$bakilamadi ? 600 : 1800);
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
