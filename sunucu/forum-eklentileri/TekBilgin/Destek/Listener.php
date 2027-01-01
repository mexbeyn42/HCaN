<?php

namespace TekBilgin\Destek;

use XF\Mvc\Entity\Entity;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Destek\Lisans::acik()) { return; }
		$dene = function (callable $is)
		{
			try
			{
				return $is();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Destek: ');
				return [];
			}
		};
		$templater->addFunction('tb_destek_ozet', fn($t, &$escape) => $dene(fn() => Destek::ozet()));
		$templater->addFunction('tb_destek_durum', fn($t, &$escape, $k) => $k instanceof \XF\Entity\Thread ? $dene(fn() => Destek::durum($k)) : []);
		$templater->addFunction('tb_destek_mesaj', fn($t, &$escape, $k, $p) => $k instanceof \XF\Entity\Thread && $p instanceof \XF\Entity\Post ? ($dene(fn() => Destek::mesaj($k, $p)) ?: '') : '');
		$templater->addFunction('tb_destek_mi', fn($t, &$escape, $bolum) => Destek::icinde((int) $bolum));
	}

	public static function konu(Entity $k)
	{
		if (!\TekBilgin\Destek\Lisans::acik()) { return; }
		Destek::kayit($k);
	}

	public static function konuSil(Entity $k)
	{
		if (!\TekBilgin\Destek\Lisans::acik()) { return; }
		if (Destek::icinde((int) $k->node_id))
		{
			Destek::sil((int) $k->thread_id);
		}
	}
}
