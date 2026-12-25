<?php

namespace TekBilgin\Kalkan;

class Bolum
{
	/** Bölümün (ya da kategorinin) alt bölümleriyle birlikte toplam görüntülenmesi. Saatte bir sayılır; göremediği bölüm toplama girmez. */
	public static function getOkuma($icerik, array $params)
	{
		static $say = null;
		if ($say === null)
		{
			$say = apcu_fetch('tbk:okuma2', $var);
			if (!$var)
			{
				$say = \XF::db()->fetchAllKeyed("SELECT n.node_id, n.lft, n.rgt, COALESCE(SUM(t.view_count), 0) AS okuma FROM xf_node AS n LEFT JOIN xf_thread AS t ON t.node_id = n.node_id AND t.discussion_state = 'visible' GROUP BY n.node_id", 'node_id');
				apcu_store('tbk:okuma2', $say, 3600);
			}
		}
		$toplam = 0;
		if ($b = $say[$params[0] ?? 0] ?? null)
		{
			$uye = \XF::visitor();
			foreach ($say as $id => $n)
			{
				if ($n['okuma'] && $n['lft'] >= $b['lft'] && $n['rgt'] <= $b['rgt'] && $uye->hasNodePermission($id, 'view'))
				{
					$toplam += $n['okuma'];
				}
			}
		}
		return \XF::language()->shortNumberFormat($toplam, 1);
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
