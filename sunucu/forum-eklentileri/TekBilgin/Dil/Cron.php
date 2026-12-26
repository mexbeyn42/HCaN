<?php

namespace TekBilgin\Dil;

class Cron
{
	/** Saatte bir: en çok okunan konulardan çevirisi olmayanı önceden hazırlar. Aramaya kapalı haber bölümleri yalnız istenince çevrilir. */
	public static function saat()
	{
		$n = min(5, (int) (\XF::options()->tbDlOnce ?? 1));
		if ($n < 1)
		{
			return;
		}
		$l = \XF::db()->fetchAllColumn("SELECT t.first_post_id FROM xf_thread t INNER JOIN xf_forum f ON f.node_id = t.node_id LEFT JOIN xf_tb_dil d ON d.post_id = t.first_post_id
			WHERE d.post_id IS NULL AND t.discussion_state = 'visible' AND t.discussion_type <> 'redirect' AND f.allow_index <> 'deny' ORDER BY t.view_count DESC LIMIT $n");
		foreach (\XF::em()->findByIds('XF:Post', $l, ['Thread', 'Thread.User', 'Thread.Forum']) AS $p)
		{
			if ($p->Thread)
			{
				Cevir::yap($p);
			}
		}
	}
}
