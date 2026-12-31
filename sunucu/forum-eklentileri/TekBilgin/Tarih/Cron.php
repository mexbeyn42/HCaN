<?php

namespace TekBilgin\Tarih;

class Cron
{
	/** Saat 23'ten sonra yarının konusu hazırlanır, gece yarısından sonra yayınlanır */
	public static function bak()
	{
		if (!\TekBilgin\Tarih\Lisans::acik()) { return; }
		if (empty(\XF::options()->tbTrAcik))
		{
			return;
		}
		foreach (Gun::bakilacak() AS $g)
		{
			if (Gun::hazirMi($g))
			{
				\XF::app()->jobManager()->enqueueUnique('tbTarih', Job\Is::class, ['gun' => $g->format('Y-m-d')], false);
				return;
			}
		}
	}
}
