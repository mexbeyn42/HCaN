<?php

namespace TekBilgin\Benzer;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		$templater->addFunction('tb_benzer', function ($t, &$escape, $konu)
		{
			try
			{
				return $konu instanceof \XF\Entity\Thread ? Liste::getir($konu) : [];
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Benzer konular: ');
				return [];
			}
		});
	}
}
