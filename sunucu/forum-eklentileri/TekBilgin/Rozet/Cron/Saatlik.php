<?php

namespace TekBilgin\Rozet\Cron;

use TekBilgin\Rozet\Rozetler;

class Saatlik
{
	/** Saat başı son iki saatte gelen üyeler, gece 04'te bütün üyeler yeniden sayılır. */
	public static function calis()
	{
		if (gmdate('G', \XF::$time + 10800) === '4')
		{
			Rozetler::hesapla();
			return;
		}
		$id = \XF::db()->fetchAllColumn('SELECT user_id FROM xf_user WHERE last_activity > ? ORDER BY last_activity DESC LIMIT 500', \XF::$time - 7200);
		$id && Rozetler::hesapla($id);
	}
}
