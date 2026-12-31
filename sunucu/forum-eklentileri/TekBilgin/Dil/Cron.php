<?php

namespace TekBilgin\Dil;

class Cron
{
	/** On dakikada bir: önce yarım kalan çeviriler tamamlanır, yoksa çok okunan ve çevirisi olmayan konu hazırlanır */
	public static function saat()
	{
		if (!\TekBilgin\Dil\Lisans::acik()) { return; }
		$n = min(5, (int) (\XF::options()->tbDlOnce ?? 1));
		if ($n < 1 || !apcu_add('tbdil:cron', 1, 300))
		{
			return;
		}
		Cevir::$arka = true;
		try
		{
			$db = \XF::db();
			$l = $db->fetchAllColumn("SELECT d.post_id FROM xf_tb_dil d INNER JOIN xf_post p ON p.post_id = d.post_id INNER JOIN xf_thread t ON t.first_post_id = d.post_id
				WHERE d.ozet = '' AND d.tarih < ? AND t.discussion_state = 'visible' ORDER BY d.tarih > ? DESC, d.post_id DESC LIMIT 60", [time() - 540, time() - 172800]);
			$is = [];
			foreach (\XF::em()->findByIds('XF:Post', $l, ['Thread', 'Thread.User', 'Thread.Forum'])->sortByList($l) AS $p)
			{
				if ($p->Thread && (Cevir::kayit($p)[0]['n'] ?? 0) < Cevir::DENEME)
				{
					$is[] = $p;
				}
			}
			if (!$is && (int) date('i') < 10 && Cevir::gunluk() < max(1, (int) (\XF::options()->tbDlGunluk ?? 200)))
			{
				$l = $db->fetchAllColumn("SELECT t.first_post_id FROM xf_thread t INNER JOIN xf_forum f ON f.node_id = t.node_id LEFT JOIN xf_tb_dil d ON d.post_id = t.first_post_id
					WHERE d.post_id IS NULL AND t.discussion_state = 'visible' AND t.discussion_type <> 'redirect' AND f.allow_index <> 'deny' ORDER BY t.view_count DESC LIMIT $n");
				$is = \XF::em()->findByIds('XF:Post', $l, ['Thread', 'Thread.User', 'Thread.Forum'])->toArray();
			}
			$bas = time();
			$bos = 0;
			foreach ($is AS $p)
			{
				if (time() - $bas > 25)
				{
					break;
				}
				if ($p->Thread && apcu_add("tbdil:{$p->post_id}", 1, 90))
				{
					try
					{
						[$v] = Cevir::yap($p);
					}
					finally
					{
						apcu_delete("tbdil:{$p->post_id}");
					}
					if (!$v && ++$bos > 1)
					{
						// Servisler dolu: öbür konuları da boşuna denemez
						break;
					}
				}
			}
		}
		finally
		{
			Cevir::$arka = false;
			apcu_delete('tbdil:cron');
		}
	}
}
