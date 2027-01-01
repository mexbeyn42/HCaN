<?php

namespace TekBilgin\Asistan;

use XF\Mvc\Entity\Entity;

class Listener
{
	/** Yeni mesaj: yalnız sıraya yazılır, yapay zekâya burada gidilmez. Mesaj gönderen kişi beklemez. */
	public static function mesaj(Entity $p)
	{
		if (!\TekBilgin\Asistan\Lisans::acik()) { return; }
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

	/** Asistanın cevabı beğenilirse o konuda kullandığı araştırmanın puanı artar, beğeni geri alınırsa düşer */
	public static function begeni(Entity $r)
	{
		if (!\TekBilgin\Asistan\Lisans::acik()) { return; }
		if ($r->isInsert())
		{
			self::ogren($r, 1);
		}
	}

	public static function begeniSil(Entity $r)
	{
		if (!\TekBilgin\Asistan\Lisans::acik()) { return; }
		self::ogren($r, -1);
	}

	protected static function ogren(Entity $r, int $yon): void
	{
		try
		{
			if ($r->content_type === 'post' && $r->content_user_id && $r->content_user_id === Sira::hesap()->user_id && $r->reaction_user_id !== $r->content_user_id
				&& ($p = (int) ($r->Reaction->reaction_score ?? 0)) && ($k = (int) \XF::db()->fetchOne('SELECT thread_id FROM xf_post WHERE post_id = ?', $r->content_id)))
			{
				\TekBilgin\Bot\Hafiza::puan($k, $yon * ($p <=> 0));
			}
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Asistan: ');
		}
	}

	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Asistan\Lisans::acik()) { return; }
		$templater->addFunction('tb_asistan_profil', fn($t, &$escape) => Gelisim::profil());
		$templater->addFunction('tb_asistan_gelisim', fn($t, &$escape) => Gelisim::durum());
		$templater->addFunction('tb_asistan_sor', fn($t, &$escape, $yer = '') => Sira::sorulur((string) $yer));
		$templater->addFunction('tb_asistan_mi', fn($t, &$escape, $uye, $ad) => Sira::kendisi((int) ($uye->user_id ?? 0), (string) ($uye->username ?? $ad)));
	}
}
