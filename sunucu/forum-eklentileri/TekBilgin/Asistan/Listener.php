<?php

namespace TekBilgin\Asistan;

use XF\Mvc\Entity\Entity;

class Listener
{
	/** Yeni mesaj: yalnız sıraya yazılır, yapay zekâya burada gidilmez. Mesaj gönderen kişi beklemez. */
	public static function mesaj(Entity $p)
	{
		if ($p->isInsert() || $p->isStateChanged('message_state', 'visible') === 'enter')
		{
			\XF::runOnce('tbAsistan' . $p->post_id, function () use ($p)
			{
				try
				{
					Sira::al($p);
				}
				catch (\Throwable $e)
				{
					\XF::logException($e, false, 'Tek Asistan: ');
				}
			});
		}
	}

	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		$templater->addFunction('tb_asistan_gelisim', fn($t, &$escape) => Gelisim::durum());
		$templater->addFunction('tb_asistan_sor', fn($t, &$escape, $yer = '') => Sira::sorulur((string) $yer));
		$templater->addFunction('tb_asistan_mi', fn($t, &$escape, $uye, $ad) => Sira::kendisi((int) ($uye->user_id ?? 0), (string) ($uye->username ?? $ad)));
	}
}
