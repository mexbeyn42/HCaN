<?php

namespace TekBilgin\Benzer;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Benzer\Lisans::acik()) { return; }
		foreach (['tb_benzer' => 'getir', 'tb_komsu' => 'komsu'] AS $ad => $is)
		{
			$templater->addFunction($ad, function ($t, &$escape, $konu) use ($is)
			{
				try
				{
					return $konu instanceof \XF\Entity\Thread ? Liste::$is($konu) : [];
				}
				catch (\Throwable $e)
				{
					\XF::logException($e, false, 'Benzer konular: ');
					return [];
				}
			});
		}
	}
}
