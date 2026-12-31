<?php

namespace TekBilgin\Urun;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Urun\Lisans::acik()) { return; }
		// Buradaki bir hata sayfayı bozmaz, kutu görünmez
		$d = function (callable $is)
		{
			try
			{
				return $is();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Cihaz: ');
				return [];
			}
		};
		$templater->addFunction('tb_urun_kart', fn($t, &$escape, $k) => $k instanceof \XF\Entity\Thread ? $d(fn() => Urun::kart($k)) : []);
		$templater->addFunction('tb_urun_serit', fn($t, &$escape, $b) => $d(fn() => Urun::serit((int) $b)));
		$templater->addFunction('tb_urun_harf', fn($t, &$escape, $b) => $d(fn() => Harf::cubuk((int) $b)));
	}

	public static function konu(\XF\Mvc\Entity\Entity $k)
	{
		if (!\TekBilgin\Urun\Lisans::acik()) { return; }
		try
		{
			Alan::kaydedildi($k);
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Cihaz: ');
		}
	}

	public static function konuSil(\XF\Mvc\Entity\Entity $k)
	{
		if (!\TekBilgin\Urun\Lisans::acik()) { return; }
		if (isset(Urun::bolumler()[$k->node_id]))
		{
			\XF::db()->update('xf_tb_urun', ['durum' => 'atlandi', 'thread_id' => 0], 'thread_id = ?', $k->thread_id);
			Urun::liste('', true);
		}
	}
}
