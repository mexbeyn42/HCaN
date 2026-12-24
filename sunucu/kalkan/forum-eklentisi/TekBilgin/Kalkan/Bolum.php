<?php

namespace TekBilgin\Kalkan;

class Bolum
{
	/** Bölümdeki konuların toplam görüntülenmesi. Saatte bir sayılır. */
	public static function getOkuma($icerik, array $params)
	{
		static $say = null;
		if ($say === null)
		{
			$say = apcu_fetch('tbk:okuma', $var);
			if (!$var)
			{
				$say = \XF::db()->fetchPairs("SELECT node_id, SUM(view_count) FROM xf_thread WHERE discussion_state = 'visible' GROUP BY node_id");
				apcu_store('tbk:okuma', $say, 3600);
			}
		}
		return \XF::language()->shortNumberFormat((int) ($say[$params[0] ?? 0] ?? 0), 1);
	}

	/** Konudaki ilk resim hemen, ötekiler ekrana yaklaşınca iner. */
	public static function getYukleme()
	{
		static $ilk = true;
		$x = $ilk ? 'fetchpriority="high"' : 'loading="lazy"';
		$ilk = false;
		return $x;
	}

	/** Son 15 dakikada sayfada olan üye ve ziyaretçi sayısı (botlar sayılmaz). Dakikada bir sayılır. */
	public static function getCevrimici()
	{
		$n = apcu_fetch('tbk:cevrimici', $var);
		if (!$var)
		{
			$n = (int) \XF::db()->fetchOne("SELECT COUNT(*) FROM xf_session_activity WHERE view_date > ? AND robot_key = ''", \XF::$time - 900);
			apcu_store('tbk:cevrimici', $n, 60);
		}
		return \XF::language()->numberFormat(max(1, $n));
	}
}
