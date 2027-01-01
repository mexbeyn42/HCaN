<?php

namespace TekBilgin\Vitrin;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		$templater->addFunction('tb_vitrin', function ($t, &$escape, $yer = '')
		{
			if (!Lisans::acik())
			{
				return [];
			}
			try
			{
				return Liste::vitrin((string) $yer);
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Vitrin: ');
				return [];
			}
		});
	}

	/** Sekme simgeleri forumun simge dosyasına girer; veri tabanında durdukları için kendiliğinden bulunmazlar. */
	public static function simge(array &$steps, \XF\Service\Icon\UsageAnalyzerService $s)
	{
		$steps['tb_vitrin'] = [function () use ($s)
		{
			$s->recordIconsFromClassPairs('tb_vitrin', \XF::db()->fetchPairs("SELECT sekme_id, simge FROM xf_tb_vitrin WHERE simge <> ''"));
			return null;
		}];
	}
}
