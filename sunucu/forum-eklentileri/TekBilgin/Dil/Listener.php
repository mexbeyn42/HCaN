<?php

namespace TekBilgin\Dil;

use XF\Mvc\Entity\Entity;

/** Yeni ya da düzenlenen konunun İngilizcesi, kimse beklemesin diye arkada önceden hazırlanır */
class Listener
{
	public static function mesaj(Entity $p)
	{
		if (!\TekBilgin\Dil\Lisans::acik()) { return; }
		$yeni = $p->isInsert() || $p->isStateChanged('message_state', 'visible') === 'enter';
		if (!$yeni && !$p->isChanged('message'))
		{
			return;
		}
		\XF::runOnce('tbDil' . $p->post_id, function () use ($p, $yeni)
		{
			try
			{
				$k = $p->Thread;
				if ($k && $k->first_post_id === $p->post_id && self::uygun($p))
				{
					\XF::app()->jobManager()->enqueueLater('tbDil' . $p->post_id, time() + ($yeni ? 5 : 90), 'TekBilgin\Dil:Hazirla', ['id' => $p->post_id]);
				}
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Dil: ');
			}
		});
	}

	/** Aramaya kapalı haber bölümleri yalnız istenince çevrilir (saatlik hazırlıkla aynı kural) */
	public static function uygun($p): bool
	{
		$k = $p->Thread;
		return (int) (\XF::options()->tbDlOnce ?? 1) > 0 && $k && $k->Forum && $p->message_state === 'visible' && $k->discussion_state === 'visible' && $k->discussion_type !== 'redirect' && $k->Forum->allow_index !== 'deny';
	}
}
